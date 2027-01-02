# Redesign

1. **Preserve product constraints.** Read `PRODUCT.md`, `FEATURES.md` when present, domain contracts, and tests. Use [`principle-redesign-from-first-principles`](../references/pstack-adapter.md) to explore new layouts without inheriting old tokens. Set aside the old visual system only during exploration.
2. **Research open patterns.** Use `ui-research` for unfamiliar interaction patterns and `design-inspiration` for visual direction. Skip either when the user supplied an exact direction for it.
3. **Compare directions.** Use `prototype` and [`principle-exhaust-the-design-space`](../references/pstack-adapter.md) to demonstrate distinct alternatives. Present them and wait for the user's selection before production work.
4. **Build the selected direction.** Retire superseded UI, establish the new tokens in the project's source of truth, and use the relevant UI specialists.
5. **Verify and document.** Check edge states, layout stability, and motion with `break-ui`, `fix-layout-shift`, and `improve-animations`. Verify the rendered result before updating `DESIGN.md`. Use `learn-taste` for approved lessons.

Summarize what changed in the design system.
