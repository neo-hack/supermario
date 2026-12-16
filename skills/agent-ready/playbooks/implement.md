# Implement mode

Build the approved scope. Hand verified changes to the operator for merge. Report incomplete evidence as unverified.

**Inputs.** Handoff in: the plan and explicit authorization for the requested scope. Keep work local by default. Standalone without a plan: stop and offer plan mode. For a small change, offer a one-PR plan; it still needs authorization.

## Before the first PR

1. Quote the authorization at the top of the implementation log in scratch. Build only the PRs it names.
2. Run `scripts/repo-facts.sh` and confirm the trunk, the push state, and the red checks on trunk. Give every check that was already red a named owner in the log.
3. Confirm no other agent writes to the tree. Give each PR its own worktree.

## Coordinate the PRs

Use the approved execution route. If none was specified, prefer the preflight result. Honor a request for local execution. Keep each PR with a single owner. Run independent work in parallel where the host supports it, otherwise work in dependency order.

- **autopilot-stack**. Follow `<pstack>/skills/poteto-mode/playbooks/autopilot-stack.md`, including its inherited steps from `autopilot-full.md`. The stack's no-merge rule always wins. Never invoke full as a standalone route. Assign one owner per PR and separate reviewers. Track each head, CI, independent verification and stalled owners until handoff. Use remote workers, publish branches or open draft PRs only within the operator's authorization and host capabilities.
- **Local**. When pstack is absent, the stack is incomplete or hosted work is unavailable or unauthorized, run the same dependency graph in local worktrees. Record which remote steps could not run. Use local reviewers when available. Identify any missing independent verification or CI. Do not claim remote readiness from local checks.
- **Dependencies**. Base independent branches on trunk. Stack only a dependent branch on its parent. When a parent changes, restack its descendants and verify the resulting heads. A verdict can carry over only for an unchanged patch. Each published head needs fresh green CI. Keep all changes local unless authorized to publish. Stop after handoff.

## Build one PR

1. **Pin behavior.** The first commit adds a test that captures current behavior for the code the PR moves. It stays green on every later commit.
2. **Subtract.** Delete dead code, stubs, and one-caller wrappers in scope before adding structure.
3. **Move in small steps.** Each step preserves behavior and keeps the pin green. When you replace an internal API, migrate every caller and delete the old one in the same PR, with no shim.
4. **Move tests carefully.** Follow the migration checks in `references/test-discovery.md`. Keep behavior changes separate from moves, and account for every changed test ID with `scripts/check-test-inventory.py`.
5. **Prove it.** Produce every unit, live, and perf box the plan lists. Show each new check failing on its named past mistake. Review-gated PRs need their screenshots and video.
6. **Verify the final head.** Commit on the PR branch and attach evidence to its SHA. Never merge or push to trunk. When a box has no evidence, say why and mark it unverified.

When present, use the `poteto-mode` refactoring playbook for each PR alongside these checks.

## Fix a review finding

Use this for items from a review fix list the operator agreed to.

1. Fix user-facing regressions first, one per PR. Write the failing test first, then the fix. With pstack, use the bug-fix playbook.
2. Then fix the guardrail gaps under Build one PR.
3. Hand the touched tracks back to review mode.

## Lock in the rules

Run this after a clean review, inside the authorized scope.

1. Turn every mistake class that is still open into a failing check.
2. From the documented working directory, rerun each example command in the contributor guidance. Update the guidance and the verification maps with the proven test locations and commands.
3. Update the rule table in the agent instructions so every row names its check. Drop prose rules whose mistake can no longer happen.

## Close

1. List the operator's corrections from the session, quoted.
2. With the operator's approval, route each lesson into this skill (`references/repo-preflight.md`, `references/briefs.md`) or into the repo's rules. Use `reflect` when available.

**Handoff out.** Each PR's branch, head SHA, evidence, unverified boxes, and the implementation log path, for review mode.

**Reply.** The authorization, each PR's state, the evidence, what is unverified and why, and what the operator should land or review next.
