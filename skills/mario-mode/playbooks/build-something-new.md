# Playbook: Build Something New

Official `aiforui.dev/build-something-new` flow (Emil Kowalski, updated Dec 25, 2026) under `mario-mode` / `poteto-mode` verification and token rules.

Take one piece of UI from an idea to something shippable: explore genuinely different versions, animate the chosen one, stress-test with worst-case data, gate the motion, and capture your taste rules. Skip Step 1 if the design direction is already settled.

Copy these steps into the todo list before editing:

1. **Ground in tokens first.** Read `DESIGN.md`, `PRODUCT.md`, and existing token/primitive files so every variant looks native to this product.
2. **`/prototype` — Try a few versions** ([`../../prototype/SKILL.md`](../../prototype/SKILL.md)). Build 2–3 genuinely different working directions (different layout, interaction model, or density—not color tweaks) behind an instant visual picker. **Stop and wait for the user to pick a winner** before touching production code.
3. **`/emil-design-eng` — Build & animate the chosen version** ([`../../emil-design-eng/SKILL.md`](../../emil-design-eng/SKILL.md); use [`../../choreograph/SKILL.md`](../../choreograph/SKILL.md) for groups, [`../../gestures/SKILL.md`](../../gestures/SKILL.md) for drag/sheets, [`../../animate-expo/SKILL.md`](../../animate-expo/SKILL.md) for Expo, or [`../../apple-design/SKILL.md`](../../apple-design/SKILL.md) + [`../../write-swift/SKILL.md`](../../write-swift/SKILL.md) for SwiftUI/iOS). Promote the chosen variant into production code using project tokens and decide whether/how it should animate. Delete the throwaway prototype surface unless asked to keep it.
4. **`/break-ui` — Try to break it** ([`../../break-ui/SKILL.md`](../../break-ui/SKILL.md)). Feed realistic worst-case data (long names, unbreakable emails, count = 0/1, huge counts, missing fields, narrow width, dark mode) and fix what breaks before moving on.
5. **`/improve-animations review` — Gate the motion** ([`../../improve-animations/REVIEW.md`](../../improve-animations/REVIEW.md), rules in [`../../improve-animations/RULES.md`](../../improve-animations/RULES.md)). Review the actual branch/diff as `Before | After | Why` and finish with **Approve** or **Block**. If blocked, fix and re-run until approved.
6. **Prove on the real surface & slice commits.** Verify on the live browser/simulator/device ([`../../principle-prove-it-works/SKILL.md`](../../principle-prove-it-works/SKILL.md)) and commit in clean verifiable slices ([`../../principle-sequence-verifiable-units/SKILL.md`](../../principle-sequence-verifiable-units/SKILL.md)).
7. **`/learn-taste` — Keep what you corrected** ([`../../learn-taste/SKILL.md`](../../learn-taste/SKILL.md)). At the end of the session, pull every design correction into a rule with its why and save user-approved rules into `DESIGN.md` or lint.

**Reply:** follow `SKILL.md` Required Reply Format (`Location | Before | After | Why`, verification labels, and any rules proposed for `DESIGN.md`).
