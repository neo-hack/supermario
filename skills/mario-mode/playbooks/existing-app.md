# Playbook: Fix an Existing App (Motion Sweep)

Official `aiforui.dev/existing-app` flow (Emil Kowalski, updated Dec 25, 2026) under `mario-mode` / `poteto-mode` verification and commit rules.

Use when an app works but its motion feels off—some things are slow or over-animated, some are janky, and some feel too static. Works across a whole app or a single area.

Copy these steps into the todo list before editing:

1. **`/improve-animations remove` — Remove what doesn't belong** ([`../../improve-animations/REMOVE.md`](../../improve-animations/REMOVE.md), [`../../principle-subtract-before-you-add/SKILL.md`](../../principle-subtract-before-you-add/SKILL.md)). Make the problem smaller first: delete unnecessary motion on keyboard actions, 100+/day surfaces, and purposeless decoration. Report what was removed and what was kept (with why). Apply and verify before Step 2.
2. **`/improve-animations audit` — Plan fixes for what stays** ([`../../improve-animations/AUDIT.md`](../../improve-animations/AUDIT.md)). Audit all remaining animations against [`../../improve-animations/RULES.md`](../../improve-animations/RULES.md) and rank findings into concrete fix plans. Apply approved fixes before Step 3.
3. **`/improve-animations find` — Find what's missing** ([`../../improve-animations/FIND.md`](../../improve-animations/FIND.md)). Read-only survey for static UI that genuinely needs purposeful motion, rejecting everything that shouldn't move. Output numbered proposals with exact values and **ask the user which proposals to build before Step 4**.
4. **`/emil-design-eng` — Build accepted proposals** ([`../../emil-design-eng/SKILL.md`](../../emil-design-eng/SKILL.md); use [`../../choreograph/SKILL.md`](../../choreograph/SKILL.md) for sequences, [`../../gestures/SKILL.md`](../../gestures/SKILL.md) for gestures, [`../../animate-expo/SKILL.md`](../../animate-expo/SKILL.md) for Expo, or [`../../apple-design/SKILL.md`](../../apple-design/SKILL.md) for SwiftUI/iOS). Build only the user-approved proposals to the same craft bar.
5. **`/improve-animations performance` — Verify frame budget** ([`../../improve-animations/PERFORMANCE.md`](../../improve-animations/PERFORMANCE.md)). Check every changed animation for layout/paint/main-thread bottlenecks and dropped frames on mid-range hardware. Distinguish code-verified fixes from items requiring real-device testing.
6. **Prove on the real surface & slice commits.** Build, lint, and verify on the matching surface ([`../../principle-prove-it-works/SKILL.md`](../../principle-prove-it-works/SKILL.md)), separating subtraction, fixes, and new motion into green commits ([`../../principle-sequence-verifiable-units/SKILL.md`](../../principle-sequence-verifiable-units/SKILL.md)).

**Reply:** follow `SKILL.md` Required Reply Format (`Location | Before | After | Why`, verification labels, and items requiring real-device verification).
