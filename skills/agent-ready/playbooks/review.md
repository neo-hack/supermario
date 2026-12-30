# Review mode

A deep review of an implementation, merged or open, against its plan. Read-only on product code. Assume structural moves hide behavior changes until a reviewer shows they don't.

**Inputs.** Handoff in: the plan and the commit range. Standalone: find the range yourself from the repo you are in, using `git log`, the PR list when `gh` exists, and `git worktree list`. Without a plan, review against the operator's goal and the rules in `SKILL.md`.

1. **Replay the edit.** Record the base SHA and HEAD. Include staged, unstaged and relevant untracked files for local work. Trace the original task on both snapshots using the nearest example and documented command. Show which hidden step disappeared, which mistake is caught earlier or what still misleads an agent. Run checks on the snapshot reviewed.
2. **Check what the merges proved.** Report every gate that was skipped:
   - for published PRs in the agent-ready plan or implementation log, use the read-only checks in [Guided shipping](../references/guided-shipping.md). Compare each actual base and merge result with the planned target. Verify delivered changes on that target, including any recovery PR. Distinguish waiting, misdirected and verified changes. Never change a PR in review mode.
   - the CI result per PR, when the forge is reachable
   - whether any check is required
   - for each PR, whether its actual base includes prerequisite fixes and the required checks cover the final head
   - [reassess live and perf applicability](../references/principles.md#scope-verification-before-choosing-a-template) against the actual diff. Separate justified skips from failed and unverified checks. Flag missing consumer evidence or required screenshots and video
   - whether the plan still lists questions as unproven
3. **Run the gates yourself, in the background.**
   - each applicable local check on the reviewed snapshot: typecheck, lint, the repo's check scripts, and the test suites
   - each failing check, rerun at the base SHA in a worktree, to tell old failures from new ones
4. **Review by track.** Use the reviewer brief in `references/briefs.md`, one reviewer per track. Pick the tracks the change touched:
   - for [dead-code removals](../references/principles.md#verify-suspected-dead-code), check reachability on the base revision, inspect the deletion against the approved files and rerun the affected consumer checks on HEAD in scratch
   - tooling and guardrails, with the test-discovery and migration checks for affected features
   - the contract and codegen
   - the backend domain and data layer
   - data ownership moves
   - frontend layering
   - external clients (LLM, HTTP, security)

   With pstack, `interrogate` is an alternative when the operator wants different models to try to break the change.
5. **Relay each reviewer** in one line as it lands. When the operator says another agent is still fixing an area, leave it out of the verdict and keep reviewing HEAD.
6. **Merge the findings** into five groups, and mark which findings have a repro:
   - user-facing regressions
   - guardrails that do not hold
   - process gaps
   - stale docs and leftovers
   - bugs that existed before and were moved unchanged

   Rank the fixes and name the two to do first.
7. **Write the fix list** once the operator agrees. Give each item's location, cause, scenario, fix direction and way to reproduce it. [Decide what stays](../references/principles.md#decide-what-stays) before proposing a permanent check. Keep the list in scratch unless the operator asks for it in the repo.

**Re-review.** After fixes land, rerun steps 3 to 6 only on the tracks the fixes touched, plus the full local gates.

**Handoff out.** The fix list path, for implement mode.

**Reply.** The verdict in two sentences, the regressions table, the broken guardrails, the process gaps, the fix order, and the fix-list path.
