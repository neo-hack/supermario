# Parallel analysis

Use one coordinator for the entire investigation. Only the coordinator can approve evidence for a candidate or perform an authorized removal. Workers return findings in chat, even when Fire was called with `--fix`.

When delegation is permitted, use the [pstack adapter](pstack-adapter.md) to read `swarm` and apply its four phases below in partition mode. If the guide is unavailable, use the host's workers directly. When delegation is unavailable or disallowed, perform the checks locally in sequence.

## Frame

1. List the required slices before dispatch. Give each a unique ID, a scope, one question, a verification method and the candidates it covers. Success means every required question has supporting evidence. A race or majority vote cannot establish that code is unused.
2. For a repository sweep, divide by the relevant roles in `SKILL.md`. For a monorepo, assign independent packages and give shared exports, registrations and cross-package callers a single owner. Avoid repeating a repository-wide scan for every package.
3. Pin the full commit SHA for each revision under review. Include staged, unstaged and relevant untracked files in the snapshot. For local edits, append an identifier for an identical frozen copy or a content fingerprint covering those edits. Use local checks when a worker cannot access the same inputs. Recheck inputs before acting and invalidate affected reports if they change.

## Fan out

Send one self-contained brief per slice, in parallel within host limits. Replace the placeholders below. Keep the scope of changes fixed while following consumers across package boundaries.

```text
Investigate <question> for <scope and candidates> as read-only worker <id>.
Confirm <snapshot> against the checkout. Apply <method> using <entry points
and evidence already available>. Report all findings, including live callers.
Do not edit files, run fixes, invoke another workflow or delegate.
Return id, observed snapshot, method, status and evidence. Include paths,
line numbers, commands, observed results, confidence and remaining risks.
```

Use `PASS` for a completed check with no issues, `ISSUES` for findings and `BLOCKED` with a reason when the check cannot run. Workers may use the relevant investigation steps from `how` or `why` directly. The coordinator handles any remaining [consumer probes](dead-code-risk.md#probe-a-risky-removal).

## Aggregate

Wait for every required slice to finish or drop out. Check the observed snapshot, method and evidence against the brief. Retry only missing, mismatched or incomplete reports once. Preserve valid findings. A second miss, a dropout after retry or an explicit `BLOCKED` leaves a gap. Retain every candidate whose safety depends on that gap. If its reach is unclear, defer the whole affected batch.

For a mechanical check, the coordinator can keep one JSON record in scratch outside the checkout. Define `snapshot` and `slices` before dispatch, then append workers' reports as data. This example shows a static check that missed a live caller.

```json
{
  "snapshot": "<full SHA and local edit identifier>",
  "slices": [
    {"id": "imports", "method": "inspect static imports"},
    {"id": "surface", "method": "trace plugin registration"}
  ],
  "reports": [
    {"id": "imports", "snapshot": "<full SHA and local edit identifier>", "method": "inspect static imports", "status": "PASS", "evidence": "No imports in the package graph."},
    {"id": "surface", "snapshot": "<full SHA and local edit identifier>", "method": "trace plugin registration", "status": "ISSUES", "evidence": "registry.ts:18 loads the plugin by name."}
  ]
}
```

Set `fire` to this skill's directory. Run `python3 "$fire/scripts/check-coverage.py" < "$scratch/coverage.json"` when available. Omit `retries` initially. After one retry round add `retries` as a list of replacement reports only for IDs in `retry`. Use an empty list if none returned. Run the checker again.

Exit 0 means all slices reported, including any `ISSUES`. Exit 1 lists retries or unresolved gaps. Exit 2 indicates malformed or conflicting records. Correct the record before relying on it. The checker compares declared fields only. The coordinator must inspect the actual evidence, even on exit 0. A confirmed caller overrides a clean static scan. Keep the plugin in the example above.

## Report

Return one consolidated report with each slice's status, decisive evidence, any retries or gaps and the affected candidates. Count repeated evidence once. Separate duplicates from dead-code findings. A `PASS` grants no deletion authority. Return to Fire's evidence classification and apply its scope and authorization rules before any edits.
