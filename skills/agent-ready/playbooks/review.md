# Review mode

A deep review of an implementation, merged or open, against its plan. Read-only on product code. Assume structural moves hide behavior changes until a reviewer shows they don't.

**Inputs.** Handoff in: the plan and the commit range. Standalone: find the range yourself from the repo you are in, using `git log`, the PR list when `gh` exists, and `git worktree list`. Without a plan, review against the operator's goal and the rules in `SKILL.md`.

1. **Record the range.** Note the base SHA and HEAD. For local work, include staged, unstaged and relevant untracked files. Run checks against the same snapshot you reviewed.
2. **Check what the merges proved.** Report every gate that was skipped:
   - the CI result per PR, when the forge is reachable
   - whether any check is required
   - for each review-gated PR, whether the screenshots, video, live-lane, and perf evidence the plan required exist
   - whether the plan still lists questions as unproven
3. **Run the gates yourself, in the background.**
   - each applicable local check on the reviewed snapshot: typecheck, lint, the repo's check scripts, and the test suites
   - each failing check, rerun at the base SHA in a worktree, to tell old failures from new ones
4. **Review by track.** Use the reviewer brief in `references/briefs.md`, one reviewer per track. Pick the tracks the change touched:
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
7. **Write the fix list** once the operator agrees. Each item gets the file and line, why it happens, the scenario, the fix direction, and the test to add first. Keep it in scratch unless the operator asks for it in the repo.

**Re-review.** After fixes land, rerun steps 3 to 6 only on the tracks the fixes touched, plus the full local gates.

**Handoff out.** The fix list path, for implement mode.

**Reply.** The verdict in two sentences, the regressions table, the broken guardrails, the process gaps, the fix order, and the fix-list path.
