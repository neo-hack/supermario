# Audit mode

Answers "is the layering reasonable" and "is this repo agent-friendly". Read-only by default. Never stage, commit or push.

**Inputs.** The repo you are in. Optional: a focus area, known incidents, and a user action to sample for test discovery. Handoff in: none.

For `--scope <directory>`, choose an edit owned by that directory. For example, add an editor command, follow the nearest command through registration, then find and run its focused test. Score all nine questions from that agent's perspective. Read applicable ancestor instructions, workspace settings, CI filters and sibling examples. Trace incoming dependencies and downstream consumers across the repo even on the first full directory audit. Record outside findings and integration points separately.

1. **Restate the goal.** Pick a representative edit in scope, such as adding a command beside an existing one. Replay it in scratch following the nearest instructions and example. Prefer an affected task on repeat runs. Even with no code changes, retrace one example and run its focused check in this environment.
2. **Read the diff and repo facts.** Follow [Audit baseline](../references/audit-baseline.md). Run `scripts/audit-baseline.py` from the Git root with the selected mode and `--scope` when supplied. Keep those flags on every call. Treat the initial scope as provisional when `needsImpact` is true. Always run `scripts/repo-facts.sh [trunk]` and work through `references/repo-preflight.md`.
   - Find the branch that holds the code. It may not be the default branch.
   - Note whether it is pushed, the CI trigger filters, whether any check is required, and which checks already fail on trunk.
   - Note which source folders the linter ignores.

   Flag a wrong trunk, pre-existing failure or ignored folder where it affects the evidence. Record the base SHA. Keep unrelated CI issues separate from the verdict. Leave repairs to implement mode.
3. **Read the agent instructions.** Read `AGENTS.md`, `CLAUDE.md`, or the equivalent, plus design notes. Check their claims during the audit, not before.

   If `needsImpact` is true, [trace indirect effects](../references/audit-baseline.md#trace-indirect-effects) with pstack `blast-radius` when preflight selects it, otherwise use the native steps. Rerun the helper with `--impact` before deciding what to skip. State the final mode, direct and indirect checks, reused scores and any reason for full coverage.

4. **Explore the affected areas.** On a full audit, explore 2 to 4 angles in parallel where permitted. On repeat runs, investigate the selected checks and their dependencies. Skip unchanged areas with a reason and the last verified SHA. Use the explorer brief in `references/briefs.md`. Pick angles from the stack:
   - An app with a frontend and a backend: backend layering, frontend layering, and contract plus guardrails.
   - A library or service: public interface, internals and data access, tests plus tooling.

   When the edit leads to a potentially obsolete path, [verify suspected dead code](../references/principles.md#verify-suspected-dead-code) read-only. Show how the example misleads the agent and which entry points you checked. Separate confirmed findings from uncertain candidates.

   Give test discovery to the guardrails angle, per `references/test-discovery.md`. Reassess the [three environment-dependent checks](../references/audit-baseline.md#current-evidence) every run. Promote any reused row contradicted by the replay to a fresh check. For a reused result, cite the previous evidence and SHA. Relay each explorer as it lands.
5. **Mine the history.** For repeat audits start with changes since each affected check's SHA and its prior findings. Look further back when confirming a recurring mistake. Search commit messages, reverts, PR bodies, review notes, and open design notes for repeated mistakes, with terms such as fix, stale, revert, mock, drift, and invalidate.
   - A recurring mistake class needs two occurrences. List each by commit, PR, or note path. Report a serious regression or proven bypass on its first occurrence too.
   - For each class, write the smallest probe that fails on HEAD (a test, a grep, a lint run). Keep it in scratch, and copy its assertions into the report so nothing depends on a scratch file.
   - [Decide what stays](../references/principles.md#decide-what-stays). Prefer preventing the mistake in the design or types, then consider lint, a behavior test or guidance. Identify coverage that already exists.
   - List structural problems with no history separately. They still count, and plan mode covers them.
6. **Score and screen.** Fill in `references/scorecard.md` and screen the shape against its red flags. Recheck the key numbers behind new verdicts. Compare with the last scorecard. Mark each row verified now, reused or blocked. Distinguish new, unresolved and demonstrably fixed findings. Prepare the candidate baseline per [Audit baseline](../references/audit-baseline.md).
7. **Write the report** in scratch, in this order:
   - the verdict in one sentence, and the scorecard
   - problems ranked by how badly they mislead an agent. For each, show the edit, the misleading example or hidden step at file and line, and evidence of what the agent would miss
   - mistake classes with their probes and chosen fix level
   - test-discovery rows
   - what holds up
   - two target shapes and a recommendation, plus a cheapest-first order

   Write `architecture-review-<date>.html` by default using `references/html-report.md`. Return the local path and rendering status. Save into the repo only when asked.

**Gate.** Stop after the verdict. In the full workflow, continue to planning when the operator agrees.

**Handoff out.** The report path, audited HEAD, directory or whole repo, and any external integration points for plan mode.

**Reply.** The verdict, the scope and score changes, the top problems with evidence, the report path, whether a baseline was prepared or saved, and the offer of plan mode.
