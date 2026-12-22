#!/usr/bin/env python3
"""Select audit checks or prepare a portable scorecard from verified results."""
import argparse
import json
import os
from pathlib import Path
import re
import subprocess
import sys
import tempfile


BASELINE = Path("docs/agent-ready/baseline.json")
VERSION = 1
# Keep this order aligned with references/scorecard.md.
CHECKS = (
    "instructions", "examples", "fail-fast", "change-locality", "single-path",
    "placement", "enforcement", "module-depth", "test-discovery",
)
# Branch rules, CI and local test selection can change without a Git diff.
LIVE_CHECKS = {"fail-fast", "enforcement", "test-discovery"}


def git(*args):
    return subprocess.check_output(["git", *args], stderr=subprocess.PIPE)


def paths(*args):
    return {os.fsdecode(p) for p in git(*args).split(b"\0") if p}


def local_changes():
    return (paths("diff", "--no-renames", "--name-only", "-z")
            | paths("diff", "--cached", "--no-renames", "--name-only", "-z")
            | paths("ls-files", "--others", "--exclude-standard", "-z"))


def text(value):
    return isinstance(value, str) and bool(value.strip())


def valid_path(path):
    return (text(path) and not re.search(r"[\\*?]|^[A-Za-z]:", path)
            and not {"", "..", ".", ".git"}.intersection(path.rstrip("/").split("/")))


def validate(row, stored=False):
    fields = {"status", "paths", "findings", "evidence"}
    if stored:
        fields.add("sha")
        if isinstance(row, dict) and row.get("blocked") is True:
            fields.add("blocked")
    if not isinstance(row, dict) or set(row) != fields:
        raise ValueError(f"expected {sorted(fields)}")
    if row["status"] not in ("pass", "partial", "fail") or not text(row["evidence"]):
        raise ValueError("invalid score or missing evidence")
    if not isinstance(row["paths"], list) or not row["paths"] or not all(map(valid_path, row["paths"])):
        raise ValueError("expected nonempty repository-relative coverage paths")
    if not isinstance(row["findings"], list) or not all(map(text, row["findings"])):
        raise ValueError("expected a list of findings")
    if stored and not re.fullmatch(r"[0-9a-f]{40}|[0-9a-f]{64}", row["sha"]):
        raise ValueError("expected a full commit ID")


def load(head):
    data = json.loads(git("show", f"{head}:{BASELINE.as_posix()}"))
    if (data["version"] != VERSION or not isinstance(data["checks"], dict)
            or set(data["checks"]) != set(CHECKS)):
        raise ValueError("incompatible baseline")
    for row in data["checks"].values():
        validate(row, stored=True)
    return data["checks"]


def global_change(path):
    name = path.rsplit("/", 1)[-1]
    return (path.startswith((".github/workflows/", ".agents/", ".claude/", ".circleci/"))
            or name in {"AGENTS.md", "CLAUDE.md", "ARCHITECTURE.md", ".gitignore",
                        ".gitlab-ci.yml", "package.json", "pyproject.toml", "Cargo.toml",
                        "go.mod", "go.sum", "pnpm-lock.yaml", "package-lock.json", "Makefile"}
            or name.endswith(".lock") or ".config." in name or name.startswith("tsconfig"))


def touches(path, coverage):
    return any(path == item.rstrip("/") or path.startswith(item.rstrip("/") + "/") for item in coverage)


def plan(head, local, full, diff):
    dirty = local - {BASELINE.as_posix()}
    result = dict(mode="full", head=head, recheck=list(CHECKS), reuse=[], previous={},
                  changed=sorted(dirty), dirty=sorted(local))
    if not head:
        return dict(result, reason="no commit yet")
    try:
        rows = load(head)
    except (subprocess.CalledProcessError, ValueError, KeyError, TypeError):
        return dict(result, reason="missing, invalid or incompatible baseline")
    result["previous"] = rows
    if full:
        return dict(result, reason="requested full audit")

    changes = {}
    try:
        for sha in {row["sha"] for row in rows.values()}:
            git("merge-base", "--is-ancestor", sha, head)
            files = paths("diff", "--name-only", "--no-renames", "-z", sha, head, "--")
            changes[sha] = (files - {BASELINE.as_posix()}) | dirty
    except subprocess.CalledProcessError:
        return dict(result, reason="missing or divergent history")

    all_paths = sorted(set.union(*changes.values()))
    for path in all_paths:
        if global_change(path) or not any(touches(path, row["paths"]) for row in rows.values()):
            return dict(result, changed=all_paths, reason=f"shared or uncovered input: {path}")

    result.update(mode="diff" if diff else "incremental", recheck=[], affected={})
    pending = set()
    for key in CHECKS:
        row = rows[key]
        affected = [p for p in changes[row["sha"]] if touches(p, row["paths"])]
        if affected:
            result["affected"][key] = sorted(affected)
            pending.update(affected)
        unresolved = row.get("blocked") or row["status"] != "pass" or row["findings"]
        required = affected or key in LIVE_CHECKS or (not diff and unresolved)
        result["recheck" if required else "reuse"].append(key)
    result["changed"] = sorted(pending)
    return result


def apply_impact(scope, path):
    """Expand the direct Git diff with consumers traced by the audit agent."""
    if scope["mode"] == "full" or not scope["changed"]:
        return scope
    if not path:
        return dict(scope, needsImpact=True, pending=scope["reuse"], reuse=[])

    report = json.loads(path.read_text(encoding="utf-8"))
    changes = report["changes"]
    if (report["head"] != scope["head"] or not isinstance(changes, dict)
            or set(changes) != set(scope["changed"])):
        raise ValueError("impact report must cover this HEAD and every changed path")

    def full(reason):
        return dict(scope, mode="full", reason=reason, recheck=list(CHECKS), reuse=[])

    consumers, dependencies = {}, {}
    for source, finding in changes.items():
        if finding is None:
            return full(f"unbounded impact: {source}")
        if (not isinstance(finding, dict) or not text(finding.get("evidence"))
                or not isinstance(finding.get("consumers"), list)):
            raise ValueError(f"impact for {source} needs consumers and evidence")
        for consumer in finding["consumers"]:
            if not valid_path(consumer):
                raise ValueError(f"invalid consumer path for {source}")
            matches = [key for key, row in scope["previous"].items()
                       if touches(consumer, row["paths"])]
            if not matches:
                return full(f"uncovered consumer: {consumer}")
            for key in matches:
                consumers.setdefault(key, set()).add(consumer)
                dependencies.setdefault(key, set()).add(source)

    required = set(scope["recheck"]) | consumers.keys()
    return dict(scope, indirect={k: sorted(v) for k, v in consumers.items()},
                dependencies={k: sorted(v) for k, v in dependencies.items()},
                recheck=[k for k in CHECKS if k in required],
                reuse=[k for k in CHECKS if k not in required])


def candidate(scope, data):
    if not scope["head"] or data["head"] != scope["head"]:
        raise ValueError("audit results must match the current HEAD")
    if scope["dirty"]:
        raise ValueError("uncommitted changes cannot be recorded against HEAD")
    if scope.get("needsImpact"):
        raise ValueError("review indirect consumers with --impact or run --full")
    updates = data["checks"]
    if not isinstance(updates, dict):
        raise ValueError("checks must be an object")
    missing = set(scope["recheck"]) - updates.keys()
    if missing or updates.keys() - set(CHECKS):
        raise ValueError(f"invalid check set, missing {sorted(missing)}")
    rows = scope["previous"].copy()
    for key, change in updates.items():
        old = rows.get(key)
        blocked = change == {"status": "blocked"}
        if blocked:
            if key not in rows:
                raise ValueError(f"{key} blocked without a prior baseline")
            row = dict(old, blocked=True)
        else:
            validate(change)
            row = dict(change, sha=scope["head"])
        # Retain the producer even when its consumer is blocked, so --diff retries it.
        sources = scope.get("dependencies", {}).get(key, [])
        row["paths"] = row["paths"] + [p for p in sources if not touches(p, row["paths"])]
        # Avoid advancing unchanged findings on every baseline-only commit.
        if (not blocked and scope["mode"] != "full" and key not in scope["affected"] and not sources
                and old == dict(change, sha=old["sha"])):
            continue
        rows[key] = row
    return {"version": VERSION, "checks": {key: rows[key] for key in CHECKS}}


def sharing_problem(trunk, head, rows):
    """A feature SHA can disappear on squash, even when the file survives."""
    if not trunk:
        return "supply --trunk with the confirmed integration branch to save a baseline"
    try:
        ref = git("rev-parse", "--verify", "--symbolic-full-name", "--end-of-options", trunk).decode().strip()
        if (not ref.startswith(("refs/heads/", "refs/remotes/"))
                or trunk not in (ref, ref.split("/", 2)[2])):
            return f"expected a named integration branch for --trunk, got {trunk}"
        tip = git("show-ref", "--verify", "--hash", ref).decode().strip()
    except subprocess.CalledProcessError:
        return f"cannot verify integration branch {trunk}"
    if tip != head:
        return f"HEAD differs from {trunk}. Reaudit its tip after integration to avoid stale squash or rebase SHAs"
    for sha in {row["sha"] for row in rows.values() if row.get("blocked")}:
        try:
            git("merge-base", "--is-ancestor", sha, head)
        except subprocess.CalledProcessError:
            return f"blocked evidence at {sha} is missing or outside {trunk}. Recheck it before saving"
    return None


def save(content, head):
    if BASELINE.resolve() != BASELINE.absolute():
        raise ValueError("refusing to write through a symlink")
    if git("rev-parse", "HEAD").decode().strip() != head or local_changes():
        raise ValueError("HEAD or working tree changed, inspect again")
    if BASELINE.exists():
        git("ls-files", "--error-unmatch", "--", BASELINE.as_posix())
        if BASELINE.read_bytes() == content:
            return
    BASELINE.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.NamedTemporaryFile(dir=BASELINE.parent, delete=False) as tmp:
        tmp.write(content)
    try:
        os.replace(tmp.name, BASELINE)
    finally:
        Path(tmp.name).unlink(missing_ok=True)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    mode = parser.add_mutually_exclusive_group()
    mode.add_argument("--full", action="store_true", help="recheck the entire scorecard")
    mode.add_argument("--diff", action="store_true", help="recheck affected and environment-dependent checks")
    parser.add_argument("--impact", type=Path, help="scratch report of indirect consumers by changed path")
    parser.add_argument("--results", type=Path, help="preview a baseline from scratch results")
    parser.add_argument("--trunk", help="confirmed integration branch or remote-tracking ref for preview and save")
    parser.add_argument("--write", action="store_true", help="save the preview in the repository")
    args = parser.parse_args()
    if args.write and not args.results:
        parser.error("--write requires --results")
    try:
        if git("rev-parse", "--show-prefix").strip():
            raise ValueError("run from the repository root")
        try:
            head = git("rev-parse", "--verify", "HEAD").decode().strip()
        except subprocess.CalledProcessError:
            head = None
        scope = plan(head, local_changes(), args.full, args.diff)
        output = apply_impact(scope, args.impact)
        if args.results:
            output = candidate(output, json.loads(args.results.read_text(encoding="utf-8")))
            problem = sharing_problem(args.trunk, head, output["checks"])
            if problem:
                if args.write:
                    raise ValueError(problem)
                print(f"Preview only: {problem}", file=sys.stderr)
        content = json.dumps(output, ensure_ascii=False, indent=2) + "\n"
        if args.write:
            save(content.encode(), head)
        print(content, end="")
    except (OSError, ValueError, KeyError, TypeError, subprocess.CalledProcessError) as error:
        parser.error(str(error))


if __name__ == "__main__":
    main()
