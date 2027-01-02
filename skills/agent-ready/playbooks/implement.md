# Implement mode

Build the approved scope. Hand verified changes to the operator for merge. Report incomplete evidence as unverified.

**Inputs.** Read the approved plan and its referenced design from the implementing checkout before starting. Resolve any missing material from the handoff or a shared copy. If the plan is unavailable, report the missing input and offer plan mode. Require explicit authorization for the requested scope. Keep work local by default.

## Before the first PR

1. Quote the authorization at the top of the implementation log in scratch. Build only the PRs it names. For a directory plan, change outside files only when explicitly authorized and listed in the PR boundary. Keep uncommitted planning files out of the implementation commits unless explicitly included.
2. Run `scripts/repo-facts.sh <trunk>` with the plan's integration branch. Confirm the push state and the red checks on trunk. Record each existing failure, its owner and which PRs depend on the fix.
3. Confirm no other agent writes to the tree. Give each PR its own worktree.

## Coordinate the PRs

Use the approved execution route. If unspecified, use the plan's verification needs to choose as in [Plan mode](plan.md#part-b-pr-plan). Honor a request for local execution. Keep each PR with a single owner. Run independent work in parallel where the host supports it, otherwise work in dependency order.

- **Broken starting point.** Reproduce the failure on the recorded base. Fix it only if that specific repair is included in an explicitly authorized PR. Otherwise record the blocker and affected PRs for the operator. Do not open a repair PR or add the fix to another PR. Continue unaffected work. Before resuming a dependent PR, verify the check passes at its actual branch point and record that SHA.
- **autopilot-stack**. Follow `<pstack>/skills/poteto-mode/playbooks/autopilot-stack.md`, including its inherited steps from `autopilot-full.md`. The stack's no-merge rule always wins. Never invoke full as a standalone route. Assign one owner per PR and separate reviewers. Track each head, CI, independent verification and stalled owners until handoff. Use remote workers, publish branches or open draft PRs only within the operator's authorization and host capabilities.
- **Local**. When pstack is absent, the stack is incomplete or hosted work is unavailable or unauthorized, run the same dependency graph in local worktrees. Record which remote steps could not run. Use local reviewers when available. Identify any missing independent verification or CI. Do not claim remote readiness from local checks.
- **Dependencies**. Base independent branches on trunk. Stack only a dependent branch on its parent. Save the exact parent tip for each child. When an open parent changes, restack its descendants and verify the resulting heads. A verdict can carry over only for an unchanged patch. Each published head needs fresh green CI. Keep all changes local unless authorized to publish.

## Build one PR

1. **Pin behavior.** Before a move, run the existing test for the behavior. If missing, capture it before the move. Keep it green. If the edit affects generated output, [exercise the old artifact](../references/principles.md#verify-what-ships) before regenerating.
2. **Subtract.** When the approved PR includes dead-code removal, [verify suspected dead code](../references/principles.md#verify-suspected-dead-code) before deleting it. Preserve live wrappers and stubs unless the plan explicitly changes their behavior or structure.
3. **Move in small steps.** Each step preserves behavior and keeps the pin green. When you replace an internal API, migrate every caller and delete the old one in the same PR, with no shim.
4. **Move tests carefully.** Follow the migration checks in `references/test-discovery.md`. Keep behavior changes separate from moves, and account for every changed test ID with `scripts/check-test-inventory.py`.
5. **Prove it.** Replay the representative edit in scratch using only the updated guidance and nearest example. Run the [applicable checks](../references/principles.md#scope-verification-before-choosing-a-template) and show which mistake is now prevented or caught. Keep reasons for inapplicable checks. Review-gated PRs need their screenshots and video.
6. **Verify the final head.** Commit on the PR branch and attach evidence to its SHA. Never merge or push to trunk. When a box has no evidence, say why and mark it unverified.

For refactors on the `autopilot-stack` route, use the `poteto-mode` refactoring playbook alongside these checks.

## Guide the operator through merges

Follow [Guided shipping](../references/guided-shipping.md) for both execution routes. Hand off one action at a time. A child verified against its parent waits until that parent lands, the child targets trunk and the new diff and checks pass. Stop at handoff. Resume from current forge state when the operator returns. Never run pstack's merge commands.

## Fix a review finding

Use this for items from a review fix list the operator agreed to.

1. Fix user-facing regressions first, one per PR. Reproduce the failure first, then fix it. On the `autopilot-stack` route, use the bug-fix playbook.
2. Then fix the guardrail gaps under Build one PR.
3. Hand the touched tracks back to review mode.

## Lock in the rules

Run this after a clean review, inside the authorized scope.

1. [Decide what stays](../references/principles.md#decide-what-stays). Address recurring failures in the design first. Keep the smallest reliable check for remaining risk and prove it catches the named mistake.
2. From the documented working directory, rerun each example command in the contributor guidance. Update the guidance and the verification maps with the proven test locations and commands.
3. Update the rule table in the agent instructions so every row names its check. Drop prose rules whose mistake can no longer happen.

## Close

1. List the operator's corrections from the session, quoted.
2. With the operator's approval, route each lesson into this skill (`references/repo-preflight.md`, `references/briefs.md`) or into the repo's rules. Use `reflect` when available.

**Handoff out.** The target, each PR's actual base, branch, head SHA, evidence, unverified boxes and the implementation log path. Name the next action and why the other PRs wait.

**Reply.** The authorization, each PR's state, the evidence, what is unverified and why, and what the operator should land or review next.
