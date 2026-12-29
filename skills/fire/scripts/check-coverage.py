#!/usr/bin/env python3
"""Check Fire's read-only investigation coverage from JSON on stdin."""
import json
import sys


def text(value):
    return isinstance(value, str) and bool(value.strip())


def index(rows, label):
    if not isinstance(rows, list):
        raise ValueError(f"expected a list of {label}")
    result = {}
    for row in rows:
        if not isinstance(row, dict) or not text(row.get("id")):
            raise ValueError(f"missing slice ID in {label}")
        key = row["id"]
        if key in result:
            raise ValueError(f"duplicate slice {key} in {label}")
        result[key] = row
    return result


def problem(report, snapshot, method):
    if report is None:
        return "missing report"
    if report.get("snapshot") != snapshot:
        return "snapshot mismatch"
    if report.get("method") != method:
        return "method mismatch"
    if report.get("status") not in ("PASS", "ISSUES", "BLOCKED"):
        return "invalid status"
    if not text(report.get("evidence")):
        return "missing evidence"
    return None


def coverage(data):
    if not isinstance(data, dict) or not text(data.get("snapshot")):
        raise ValueError("expected a snapshot")
    slices = index(data.get("slices"), "slices")
    if not slices or not all(text(row.get("method")) for row in slices.values()):
        raise ValueError("each required slice needs a verification method")
    reports = index(data.get("reports"), "reports")
    retries = index(data.get("retries", []), "retries")
    unknown = (reports.keys() | retries.keys()) - slices.keys()
    if unknown:
        raise ValueError(f"unassigned slices {sorted(unknown)}")

    result = {"pass": [], "issues": [], "retry": {}, "gaps": {}}
    for key, task in slices.items():
        report = reports.get(key)
        error = problem(report, data["snapshot"], task["method"])
        if key in retries:
            if not error:
                raise ValueError(f"cannot replace a completed result for {key}")
            report = retries[key]
            error = problem(report, data["snapshot"], task["method"])
        if error:
            # A submitted retry round is final, including workers that dropped out.
            result["gaps" if "retries" in data else "retry"][key] = error
        elif report["status"] == "BLOCKED":
            result["gaps"][key] = report["evidence"]
        else:
            result[report["status"].lower()].append(key)
    return result


if __name__ == "__main__":
    try:
        summary = coverage(json.load(sys.stdin))
    except ValueError as error:
        print(f"Invalid coverage input: {error}", file=sys.stderr)
        sys.exit(2)
    print(json.dumps(summary, ensure_ascii=False))
    sys.exit(1 if summary["retry"] or summary["gaps"] else 0)
