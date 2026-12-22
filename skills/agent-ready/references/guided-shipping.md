# Hand off PRs from an agent-ready plan

Use this guide only for PRs tied to the agent-ready plan or its implementation log. Match the repo, intended target and PR identities before checking the chain. Leave unrelated PRs outside this handoff.

The operator merges. Never merge, enqueue, enable auto-merge, delete branches or change repository settings. A status request is read-only. Only implement may change a base, rewrite a branch, push or mark a draft ready, and only for actions and PRs explicitly authorized. Honor any post-handoff stop in the execution playbook. When permission is missing, give the exact pending action and stop.

## Hand off one decision

1. Use the integration branch named in the plan, even when the default branch differs. Record the repo, target and verified final snapshot. For each PR save its URL, head branch and SHA, actual base, parent tip used to build it, and verification evidence in the implementation log. Save the old tips before branches move or disappear.
2. Keep dependent PRs on their direct parent for review. Mark them waiting in the handoff and in any authorized PR descriptions. Keep draft children as drafts. Independent PRs can proceed separately.
3. Read the current state below. Only the first unmerged PR of a chain can advance. Name one next action, the exact target and what blocks the rest. For local-only work give the planned transitions and mark remote status unverified.
4. Stop at the operator's decision. On a follow-up, reload the log and current forge state before doing anything. A previous recommendation expires when the base, head or checks change.

Example handoff after verification:

> Merge #41 into `release/v2` only. #42 still targets `cleanup` and #43 targets `tests`. Leave both waiting. After #41 lands, I’ll check #42 against `release/v2` before recommending it.

## Read the current state

For GitHub, run this from the skill directory with the full chain from root to leaf. Check independent PRs separately. Replace the example values with those from the plan.

```sh
python3 scripts/check-pr-stack.py --repo owner/repo --target release/v2 41 42 43
```

| Result | Next action |
|---|---|
| `HOLD` (1) | Resolve the reported mismatch or draft before suggesting a merge. A child still on a merged parent needs the transition below. |
| `UNVERIFIED` (2) | Report missing evidence. Use the forge's read APIs or a fresh local copy to verify it. |
| `VERIFY` (0) | Check the named PR's diff, approval, CI and evidence. This result alone never authorizes a merge. |
| `CHECK CONTENT` (0) | All listed merge results are reachable on the target. Verify the expected changes below. |

Without the helper, inspect the same fields on the forge. Check head identity against the log. Confirm each merged PR's actual base, merge time and resulting commit on the current target. A queued request is still pending. Stop on an unexpected head, a closed PR, an active queue or auto-merge, or missing evidence. For a fork, check both repository identities.

## Advance after a parent lands

1. Confirm the parent landed on the intended target. Check the **merge result** against the fresh target with `git merge-base --is-ancestor <merge-result> <target-tip>` or the forge equivalent. Squash and rebase can replace the original head SHA.
2. Read the direct child's base again. If already on target, skip retargeting. If still on the parent, retarget it under the authorization above, for example `gh pr edit <number> --repo <owner/repo> --base <target>`. Read the result back. Stop on any other base. Never rely on automatic branch deletion.
3. Inspect the child diff against the new target. If it includes the parent again, replay only the child's commits in its isolated clean worktree. Confirm the recorded parent tip is the correct split point first. For a linear branch use `git rebase --onto <target-tip> <saved-parent-tip> <child-branch>`. Compare old and new patches with `git range-diff`. If a rewrite is authorized, use a push lease pinned to the observed remote head. Never overwrite unexpected work. Restack affected descendants on their immediate parents using the saved tips.
4. Re-read the head and base. Check the actual diff against the planned files and behavior. Rerun affected verification, require fresh CI for the current base and head, and recheck reviews and conflicts. If the base changed without a new head, verify that checks cover the new pairing. Report a draft as waiting for readiness. Recommend only this PR when all gates pass.

## Confirm delivery

After each merge check the expected change on the target. At the end compare the target with the verified final snapshot. For an isolated stack, matching Git tree IDs prove identical tracked content. With concurrent work, inspect the scoped diff and rerun the relevant behavior checks on the target. Report any gaps.

If a PR already merged into an intermediate branch, stop advancing. It cannot be retargeted after merge. Locate the verified changes, check whether a later PR already delivered them, and report only the remaining delta. Propose a recovery PR against the intended target if needed. Never publish a recovery on a status request.
