# Redesign

1. **Preserve product constraints.** Read `PRODUCT.md`, `FEATURES.md` when present, domain contracts, and tests. Use [`principle-redesign-from-first-principles`](../references/pstack-adapter.md) to explore new layouts without inheriting old tokens. Set aside the old visual system only during exploration.
2. **Research open patterns.** Run the [Research](./research.md) playbook when visual direction or interaction behavior is open; skip a lens when the user supplied an exact direction for it. Return here with its one recommendation.
3. **Compare directions.** Use `prototype` and [`principle-exhaust-the-design-space`](../references/pstack-adapter.md) to demonstrate distinct alternatives shaped for the target platform's architecture. Present them and wait for the user's selection before production work.
4. **Build the selected direction.** Retire superseded UI, translate the chosen direction into the target platform's native primitives per [Follow the System](../references/follow-the-system.md) rather than copying HTML or CSS surface details verbatim, establish the new tokens in the project's source of truth, and use the relevant UI specialists.
5. **Verify and document.** Check edge states, layout stability, and motion with `break-ui`, `fix-layout-shift`, and `improve-animations`. Verify the rendered result before updating `DESIGN.md`. Use `learn-taste` for approved lessons.

Summarize what changed in the design system.
