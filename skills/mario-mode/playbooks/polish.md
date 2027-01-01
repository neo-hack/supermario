# Polish UI

Keep feature scope and unrelated architecture intact.

1. **Capture the baseline.** For a single page, capture its rendered state. For a diff, list every affected page or top-level tab. For app-wide polish, list all top-level pages. Identify any exclusions up front and capture each included page.
2. **Review the affected details.** Use `break-ui` and `fix-layout-shift` where relevant. For motion, use `improve-animations` to inspect the component or prioritize an app-wide pass, depending on the requested scope.
3. **Keep motion changes in scope.** For a cleanup, remove unnecessary motion first and verify the result. For new motion opportunities, present proposals and wait for selection before building them. A request to tune one transition stays local.
4. **Fix the cause.** Use `emil-design-eng` and the relevant interaction specialists. When a shared component or row pattern causes the defect, use [`blast-radius`](../references/pstack-adapter.md) to find other affected pages. Check sibling usages and include affected pages in verification.
5. **Compare rendered states.** Replay the baseline and stress-test with `break-ui`. Check changed animations with `improve-animations` for performance. For lists and feeds, capture the empty state and multiple rows with mixed short, medium, and long content. Inspect leading and trailing control alignment. Check that larger hit areas preserve icon margins and first-line baselines.
6. **Record lessons.** Use `learn-taste` for approved recurring rules. If committing, separate the removal and polish changes.

Report any work deferred to another playbook.
