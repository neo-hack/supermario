#!/usr/bin/env python3
"""Inspect one GitHub PR chain, root first. Never writes or approves a merge."""
import argparse
import json
import re
import subprocess
import sys
from urllib.parse import quote


FIELDS = ("number,state,baseRefName,headRefName,headRefOid,mergedAt,mergeCommit,"
          "isDraft,isCrossRepository,autoMergeRequest")


def gh(*args):
    return subprocess.check_output(["gh", *args], text=True, timeout=30).strip()


def oid(value):
    if not isinstance(value, str) or not re.fullmatch(r"[0-9a-f]{40}", value):
        raise ValueError("missing or invalid commit ID")
    return value


def merge_base(repo, left, right):
    path = f"repos/{repo}/compare/{left}...{right}?per_page=1"
    return oid(gh("api", path, "--jq", ".merge_base_commit.sha"))


def check(repo, target, numbers):
    ref = f"repos/{repo}/git/ref/heads/{quote(target)}"
    tip = oid(gh("api", ref, "--jq", ".object.sha"))
    print(f"Target {repo} {target} @ {tip}", flush=True)
    problems = []
    expected = target
    candidate = None
    parent_result = parent_head = None
    for number in numbers:
        pr = json.loads(gh("pr", "view", str(number), "--repo", repo, "--json", FIELDS))
        if pr["number"] != number or not pr["headRefName"] or not pr["baseRefName"]:
            raise ValueError(f"missing branch or unexpected identity for #{number}")
        state, base, head = pr["state"], pr["baseRefName"], oid(pr["headRefOid"])
        print(f"#{number} {state} {pr['headRefName']} @ {head} -> {base}", flush=True)
        if pr["isCrossRepository"]:
            problems.append(f"#{number} crosses repositories, verify ownership manually")
        if state == "MERGED":
            if candidate:
                problems.append(f"#{number} merged before #{candidate}")
            if base != target:
                problems.append(f"#{number} merged into {base}, expected {target}")
                continue
            if not pr["mergedAt"] or not pr["mergeCommit"]:
                problems.append(f"#{number} missing merge evidence")
                continue
            result = oid(pr["mergeCommit"]["oid"])
            if merge_base(repo, result, tip) != result:
                problems.append(f"#{number} merge {result} unreachable from {target}")
            parent_result, parent_head = result, head
        elif state == "OPEN":
            if base != expected:
                problems.append(f"#{number} targets {base}, expected {expected}")
            expected = pr["headRefName"]
            if pr["autoMergeRequest"] is not None:
                problems.append(f"#{number} has auto-merge enabled")
            if not candidate:
                candidate = number
                if pr["isDraft"]:
                    problems.append(f"#{number} is a draft")
                if parent_result and base == target:
                    # A normal merge preserves the old parent tip. A squash rewrites it.
                    if merge_base(repo, parent_result, head) not in (parent_result, parent_head):
                        problems.append(f"inspect and restack #{number} on {target}")
        else:
            problems.append(f"#{number} is {state} without a confirmed merge")

    if problems:
        for problem in problems:
            print(f"HOLD {problem}", file=sys.stderr)
        return 1
    if candidate:
        print(f"VERIFY #{candidate} diff, evidence, reviews and CI before operator merge")
    else:
        print(f"CHECK CONTENT on {target} against the verified changes")
    return 0


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--repo", required=True, help="OWNER/REPO")
    parser.add_argument("--target", required=True, help="planned destination branch")
    parser.add_argument("prs", nargs="+", type=int, help="PR numbers, root to leaf")
    args = parser.parse_args()
    if not re.fullmatch(r"[\w-]+/[\w.-]+", args.repo) or not args.target or ".." in args.target:
        parser.error("invalid repository or target")
    if min(args.prs) < 1 or len(set(args.prs)) != len(args.prs):
        parser.error("supply distinct positive PR numbers")
    try:
        return check(args.repo, args.target, args.prs)
    except (OSError, subprocess.SubprocessError, ValueError, KeyError, TypeError) as error:
        print(f"UNVERIFIED {error}", file=sys.stderr)
        return 2


if __name__ == "__main__":
    sys.exit(main())
