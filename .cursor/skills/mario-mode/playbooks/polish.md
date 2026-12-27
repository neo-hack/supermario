# Playbook: Polish UI

Use for targeted improvements to an existing interface. Keep feature scope and unrelated architecture intact.

Copy these steps into the todo list before editing:

1. **Ground and capture the baseline.** Read the target surface and project design sources, then inspect the current rendered UI.
2. **Run the relevant reviews.** Follow `break-ui`, `fix-layout-shift`, `mobile-native`, and `improve-animations/REVIEW.md` as applicable. Use `apple-design` for Apple platforms.
3. **Subtract first.** Apply `principle-subtract-before-you-add` and `improve-animations/REMOVE.md` to confirmed noise and defects.
4. **Apply the specialist polish pass.** Follow `emil-design-eng` for the accepted fixes. Route group motion, gestures, interruption, and performance to the matching specialists.
5. **Stress-test and verify.** Use `break-ui` for edge cases and `principle-prove-it-works` on the real surface. Run the project's relevant checks.
6. **Slice and capture lessons.** Separate subtraction from polish when committing. Use `learn-taste` for approved recurring rules.

**Reply:** use the parent `SKILL.md` Required Reply Format and note any work deferred because it requires another playbook.
