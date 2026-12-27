# Playbook: Polish UI

Use for targeted improvements to an existing interface. Keep feature scope and unrelated architecture intact.

Copy these steps into the todo list before editing:

1. **Define scope and capture baselines.** Read the project design sources. When no single page is specified, enumerate every page or top-level tab touched by the current diff; for app-wide polish, enumerate all top-level pages. List intentionally skipped pages upfront. Capture a real rendered baseline for every included page.
2. **Run the relevant reviews.** Follow `break-ui`, `fix-layout-shift`, `mobile-native`, and `improve-animations/REVIEW.md` as applicable. Use `apple-design` for Apple platforms.
3. **Subtract first.** Apply `principle-subtract-before-you-add` and `improve-animations/REMOVE.md` to confirmed noise and defects.
4. **Apply the specialist polish pass.** Follow `emil-design-eng` for the accepted fixes. Route group motion, gestures, interruption, and performance to the matching specialists. When a defect comes from a shared component or repeated row layout, scan sibling pages for the same pattern before verification and include affected pages in the verification inventory.
5. **Stress-test and verify.** Use `break-ui` for edge cases and `principle-prove-it-works` on the real surface. For list and feed pages, capture real rendered screenshots of the empty state and a populated state with multiple rows of mixed short, medium, and long content. Visually check that repeated leading and trailing controls share one vertical alignment, and that expanded hit-area wrappers do not displace visual icon margins or first-line baselines. Run the project's relevant checks.
6. **Slice and capture lessons.** Separate subtraction from polish when committing. Use `learn-taste` for approved recurring rules.

**Reply:** use the parent `SKILL.md` Required Reply Format and note any work deferred because it requires another playbook.
