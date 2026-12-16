# Audit mode

Answers "is the layering reasonable" and "is this repo agent-friendly". Read-only: no tracked file changes, no commits, no pushes.

**Inputs.** The repo you are in. Optional: a focus area, known incidents, and a user action to sample for test discovery. Handoff in: none.

1. **Restate the goal.** Name the judge: an agent that sees only the files it opened, copies the nearest example, and takes the shortest path that compiles.
2. **Read the repo facts.** Run `scripts/repo-facts.sh [trunk]` from the repo root and work through `references/repo-preflight.md`.
   - Find the branch that holds the code. It may not be the default branch.
   - Note whether it is pushed, the CI trigger filters, whether any check is required, and which checks already fail on trunk.
   - Note which source folders the linter ignores.

   Report a wrong trunk, a red baseline, or an ignored folder first, because each changes every later step.
3. **Read the agent instructions.** Read `AGENTS.md`, `CLAUDE.md`, or the equivalent, plus design notes. Check their claims during the audit, not before.
4. **Explore 2 to 4 angles in parallel.** Use the explorer brief in `references/briefs.md`. Pick angles from the stack:
   - An app with a frontend and a backend: backend layering, frontend layering, and contract plus guardrails.
   - A library or service: public interface, internals and data access, tests plus tooling.

   Give test discovery to the guardrails angle, per `references/test-discovery.md`. Report its rows even when the suite is green. Relay each explorer as it lands.
5. **Mine the history.** Search commit messages, reverts, PR bodies, review notes, and open design notes for repeated mistakes, with terms such as fix, stale, revert, mock, drift, and invalidate.
   - A mistake class counts once it has two occurrences. List each occurrence by commit, PR, or note path.
   - For each class, write the smallest probe that fails on HEAD (a test, a grep, a lint run). Keep it in scratch, and copy its assertions into the report so nothing depends on a scratch file.
   - Pick the highest fix level that works: architecture, then types, then a lint whose message names the fix, then a test, then docs. Say why the higher levels fail.
   - List structural problems with no history separately. They still count, and plan mode covers them.
6. **Score and screen.** Fill in `references/scorecard.md` and screen the shape against its red flags. Recheck by hand the 3 to 5 numbers the verdict rests on.
7. **Write the report** in scratch, in this order:
   - the verdict in one sentence, and the scorecard
   - problems ranked by how badly they mislead an agent, each with file and line, evidence, and scenario
   - mistake classes with their probes and chosen fix level
   - test-discovery rows
   - what holds up
   - two target shapes and a recommendation, plus a cheapest-first order

   Write `architecture-review-<date>.html` by default using `references/html-report.md`. Return the local path and rendering status. Save into the repo only when asked.

**Gate.** Stop after the verdict. In the full workflow, continue to planning when the operator agrees.

**Handoff out.** The report path, for plan mode.

**Reply.** The verdict, the scorecard, the top problems with evidence, the report path, and the offer of plan mode.
