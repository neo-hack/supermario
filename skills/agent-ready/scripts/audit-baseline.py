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
VERSION = 2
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
            and not {"", "..", ".", ".git"}.intersection(path.rstrip("/").lower().split("/")))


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


def within(path, directory):
    return path == directory or path.startswith(directory + "/")


def touches(path, coverage):
    return any(within(path, item.rstrip("/")) for item in coverage)


def directory_exists(directory):
    path = Path(directory)
    return path.is_dir() and path.resolve() == path.absolute()


def check_overlap(directories):
    for directory in directories:
        for parent in Path(directory).parents:
            if parent.as_posix() in directories:
                raise ValueError(f"overlapping scopes: {parent} and {directory}")


def validate_scoped(directory, row, stored=False):
    validate(row, stored)
    if not any(within(p.rstrip("/"), directory) for p in row["paths"]):
        raise ValueError(f"expected coverage inside {directory}")


def load(head):
    data = json.loads(git("show", f"{head}:{BASELINE.as_posix()}"))
    if (type(data["version"]) is not int or data["version"] not in (1, VERSION)
            or not isinstance(data["checks"], dict)
            or set(data["checks"]) != set(CHECKS)):
        raise ValueError("incompatible baseline")
    directories = set()
    for row in data["checks"].values():
        if not isinstance(row, dict):
            raise ValueError("invalid check")
        root = row.copy()
        scoped = root.pop("scoped", {}) if data["version"] == VERSION else {}
        if not isinstance(scoped, dict):
            raise ValueError("expected scoped checks by directory")
        if root or not scoped:
            validate(root, stored=True)
        for directory, entry in scoped.items():
            if not valid_path(directory) or directory.endswith("/"):
                raise ValueError("invalid stored scope")
            if not (isinstance(entry, dict) and len(entry) == 1 and entry.get("blocked") is True):
                validate_scoped(directory, entry, stored=True)
            directories.add(directory)
    check_overlap(directories)
    return data["checks"]


MANIFESTS = {"package.json", "pyproject.toml", "Cargo.toml", "go.mod"}


def config(name):
    return (name in MANIFESTS or name in {
        "AGENTS.md", "CLAUDE.md", "ARCHITECTURE.md", ".gitignore", ".gitlab-ci.yml",
        "go.sum", "pnpm-lock.yaml", "package-lock.json", "pnpm-workspace.yaml", "Makefile",
    } or name.endswith(".lock") or ".config." in name or name.startswith("tsconfig"))


def global_change(path):
    return (path.startswith((".github/workflows/", ".agents/", ".claude/", ".circleci/"))
            or ("/" not in path and config(path)))


def covers(path, row):
    if "paths" not in row:
        return False
    if touches(path, row["paths"]):
        return True
    # Instructions or build rules above a recorded file also govern that file.
    parent, _, name = path.rpartition("/")
    return bool(parent and config(name) and any(within(p, parent) for p in row["paths"]))


def entries(row):
    if "sha" in row:
        yield row
    yield from (entry for entry in row.get("scoped", {}).values() if "sha" in entry)


def changes_since(previous, head, dirty):
    changes = {}
    for row in previous.values():
        for entry in entries(row):
            sha = entry["sha"]
            if sha not in changes:
                git("merge-base", "--is-ancestor", sha, head)
                files = paths("diff", "--name-only", "--no-renames", "-z", sha, head, "--")
                changes[sha] = (files - {BASELINE.as_posix()}) | dirty
    return changes


def new_packages(changes, registered):
    suggestions = set()
    for sha, files in changes.items():
        manifests = set()
        for path in files:
            parent, _, name = path.rpartition("/")
            if (parent and name in MANIFESTS and Path(path).is_file()
                    and not any(within(parent, d) or within(d, parent) for d in registered)):
                manifests.add(path)
        if manifests:
            # Check all candidate manifests in one Git process per snapshot.
            previous = paths("--literal-pathspecs", "ls-tree", "--name-only", "-z", sha, "--", *manifests)
            suggestions.update(p.rsplit("/", 1)[0] for p in manifests - previous)
    return sorted(suggestions)


def needs_retry(row, diff):
    return row.get("blocked") or (not diff and (row["status"] != "pass" or row["findings"]))


def select_checks(result, changes, diff):
    affected, review, pending, required = {}, {}, set(), set(LIVE_CHECKS)
    # A producer outside the selected directory can still alter its behavior.
    if result.get("scope"):
        pending = set().union(*changes.values())
    for key in CHECKS:
        row = result["previous"].get(key)
        if not row or "sha" not in row:
            required.add(key)
            continue
        scoped = row.get("scoped", {})
        files = changes[row["sha"]]
        root_changes = {p for p in files if covers(p, row)}
        # A local score can replace the direct review, never the caller trace.
        pending.update(root_changes)
        verified = {d for d, entry in scoped.items() if "sha" in entry}
        direct = {p for p in root_changes if not touches(p, verified)}
        for directory, entry in scoped.items():
            # New packages can be absent from every earlier root coverage path.
            pending.update(p for p in files if within(p, directory))
            if "sha" not in entry:
                review.setdefault(key, []).append(directory)
                continue
            local = {p for p in changes[entry["sha"]]
                     if covers(p, entry) or (within(p, directory) and covers(p, row))}
            direct.update(local)
            if (local or key in LIVE_CHECKS or needs_retry(entry, diff)
                    or not directory_exists(directory)):
                review.setdefault(key, []).append(directory)
        if direct:
            affected[key] = sorted(direct)
            pending.update(direct)
        if direct or key in review or needs_retry(row, diff):
            required.add(key)
    return dict(result, mode="diff" if diff else "incremental", changed=sorted(pending),
                affected=affected, reviewScopes={k: sorted(v) for k, v in review.items()},
                recheck=[k for k in CHECKS if k in required],
                reuse=[k for k in CHECKS if k not in required])


def plan(head, local, rows, directory, full, diff):
    dirty = local - {BASELINE.as_posix()}
    registered = {d for row in rows.values() for d in row.get("scoped", {})}
    result = dict(mode="full", head=head, recheck=list(CHECKS), reuse=[],
                  changed=sorted(dirty), dirty=sorted(local))
    if directory:
        check_overlap(registered | {directory})
        result["scope"] = directory
        rows = {k: row["scoped"][directory] for k, row in rows.items()
                if directory in row.get("scoped", {})}
    result["previous"] = rows
    result["effectiveStatus"] = {
        k: max((e["status"] for e in entries(row)), default="unverified",
               key=("pass", "partial", "fail").index)
        for k, row in rows.items()
    }
    if not head:
        return dict(result, reason="no commit yet")
    if full:
        return dict(result, reason="requested full audit")
    if not any("sha" in row for row in rows.values()) or (
            not directory and any("sha" not in row for row in rows.values())):
        return dict(result, reason="no complete baseline for this audit area")
    try:
        changes = changes_since(rows, head, dirty)
    except subprocess.CalledProcessError:
        return dict(result, reason="missing or divergent history")

    all_paths = sorted(set().union(*changes.values()))
    if not directory:
        result["suggestedScopes"] = new_packages(changes, registered)
    for path in all_paths:
        if global_change(path) or (
                (not directory or within(path, directory))
                and not any(covers(path, e) for row in rows.values() for e in entries(row))):
            return dict(result, changed=all_paths, reason=f"shared or uncovered input: {path}")
    return select_checks(result, changes, diff)


def apply_impact(scope, path):
    """Expand the direct Git diff with consumers traced by the audit agent."""
    if scope["mode"] == "full" or not scope["changed"]:
        return scope
    if not path:
        return dict(scope, needsImpact=True, pending=scope["reuse"], reuse=[])

    report = json.loads(path.read_text(encoding="utf-8"))
    changes = report["changes"]
    directory = scope.get("scope")
    if (report.get("scope") != directory or report["head"] != scope["head"]
            or not isinstance(changes, dict) or set(changes) != set(scope["changed"])):
        raise ValueError("impact report must cover this scope, HEAD and every changed path")

    def full(reason):
        return dict(scope, mode="full", reason=reason, recheck=list(CHECKS), reuse=[])

    consumers, dependencies, external = {}, {}, set()
    review = {k: set(v) for k, v in scope["reviewScopes"].items()}
    for source, finding in changes.items():
        if finding is None:
            return full(f"unbounded impact: {source}")
        if (not isinstance(finding, dict) or not text(finding.get("evidence"))
                or not isinstance(finding.get("consumers"), list)):
            raise ValueError(f"impact for {source} needs consumers and evidence")
        for consumer in finding["consumers"]:
            if not valid_path(consumer):
                raise ValueError(f"invalid consumer path for {source}")
            if directory and not within(consumer, directory):
                external.add(consumer)
                continue
            matched = False
            for key, row in scope["previous"].items():
                areas = {d for d, entry in row.get("scoped", {}).items() if covers(consumer, entry)}
                if not areas and not covers(consumer, row):
                    continue
                matched = True
                if areas:
                    review.setdefault(key, set()).update(areas)
                consumers.setdefault(key, set()).add(consumer)
                dependencies.setdefault(key, set()).add(source)
            if not matched:
                return full(f"uncovered consumer: {consumer}")

    required = set(scope["recheck"]) | consumers.keys()
    return dict(scope, indirect={k: sorted(v) for k, v in consumers.items()},
                dependencies={k: sorted(v) for k, v in dependencies.items()},
                externalConsumers=sorted(external), reviewScopes={k: sorted(v) for k, v in review.items()},
                recheck=[k for k in CHECKS if k in required],
                reuse=[k for k in CHECKS if k not in required])


def updated_entry(scope, key, change, old):
    directory = scope.get("scope")
    blocked = change == {"status": "blocked"}
    if blocked:
        if not old or "sha" not in old:
            if directory:
                return {"blocked": True}
            raise ValueError(f"{key} blocked without a prior baseline")
        row = dict(old, blocked=True)
    else:
        if directory:
            validate_scoped(directory, change)
        else:
            validate(change)
        row = dict(change, sha=scope["head"])
    # Retain the producer even when its consumer is blocked, so --diff retries it.
    sources = scope.get("dependencies", {}).get(key, [])
    row["paths"] = row["paths"] + [p for p in sources if not touches(p, row["paths"])]
    # Avoid advancing unchanged findings on every baseline-only commit.
    if (not blocked and scope["mode"] != "full" and key not in scope["affected"] and not sources
            and old and "sha" in old and old == dict(change, sha=old["sha"])):
        return old
    return row


def absorb_scopes(scope, key, root, scoped, verified):
    """Only a completed whole-repo check can retire its directory evidence."""
    if root.get("blocked"):
        return
    done = sorted(scoped) if scope["mode"] == "full" else verified.get(key, [])
    required = scope.get("reviewScopes", {}).get(key, [])
    if (not isinstance(done, list) or len(set(done)) != len(done) or set(done) - scoped.keys()
            or not set(required).issubset(done)):
        raise ValueError(f"{key} needs verifiedScopes for {required}")
    for area in done:
        entry = scoped.pop(area)
        if directory_exists(area):
            for path in entry.get("paths", []):
                if not touches(path, root["paths"]):
                    root["paths"].append(path)
        root["sha"] = scope["head"]


def candidate(scope, data, rows):
    if not scope["head"] or data["head"] != scope["head"]:
        raise ValueError("audit results must match the current HEAD")
    directory = scope.get("scope")
    if data.get("scope") != directory:
        raise ValueError("audit results must match the selected scope")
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
    verified = data.get("verifiedScopes", {})
    if not isinstance(verified, dict) or (directory and verified) or verified.keys() - updates.keys():
        raise ValueError("invalid verifiedScopes")
    rows = rows.copy()
    for key, change in updates.items():
        root = rows.get(key, {}).copy()
        scoped = root.pop("scoped", {}).copy()
        if directory:
            scoped[directory] = updated_entry(scope, key, change, scoped.get(directory))
        else:
            root = updated_entry(scope, key, change, root)
            absorb_scopes(scope, key, root, scoped, verified)
        if scoped:
            root["scoped"] = scoped
        rows[key] = root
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
    for sha in {e["sha"] for row in rows.values() for e in entries(row) if e.get("blocked")}:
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
    parser.add_argument("--scope", action="append", help="score one repository-relative directory")
    parser.add_argument("--impact", type=Path, help="scratch report of indirect consumers by changed path")
    parser.add_argument("--results", type=Path, help="preview a baseline from scratch results")
    parser.add_argument("--trunk", help="confirmed integration branch or remote-tracking ref for preview and save")
    parser.add_argument("--write", action="store_true", help="save the preview in the repository")
    args = parser.parse_args()
    if args.write and not args.results:
        parser.error("--write requires --results")
    if args.scope and len(args.scope) != 1:
        parser.error("select exactly one --scope per run")
    try:
        if git("rev-parse", "--show-prefix").strip():
            raise ValueError("run from the repository root")
        try:
            head = git("rev-parse", "--verify", "HEAD").decode().strip()
        except subprocess.CalledProcessError:
            head = None
        directory = args.scope[0] if args.scope else None
        if directory is not None:
            if not valid_path(directory) or not directory_exists(directory):
                raise ValueError("--scope must name a real repository-relative directory without symlinks")
            directory = directory.rstrip("/")
        rows = {}
        if head and git("ls-tree", "-z", head, "--", BASELINE.as_posix()):
            try:
                rows = load(head)
            except (subprocess.CalledProcessError, ValueError, KeyError, TypeError) as error:
                if directory and args.results:
                    raise ValueError("cannot update a scope in an invalid baseline") from error
        scope = plan(head, local_changes(), rows, directory, args.full, args.diff)
        output = apply_impact(scope, args.impact)
        if args.results:
            output = candidate(output, json.loads(args.results.read_text(encoding="utf-8")), rows)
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
