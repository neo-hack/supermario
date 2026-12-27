# Playbook: Redesign (Forget `DESIGN.md` / Clean Slate)

Use for a first-principles visual and interaction reset. Preserve product intent, domain contracts, data boundaries, and tests while suspending the old visual system during exploration.

Copy these steps into the todo list before editing:

1. **Separate product truth from legacy visuals.** Read `PRODUCT.md`, `FEATURES.md` when present, and domain contracts. Apply `principle-redesign-from-first-principles` without copying the old layout or tokens.
2. **Research open patterns.** Use `ui-research` when the user has not already supplied an exact direction.
3. **Explore before production.** Follow `prototype` and `principle-exhaust-the-design-space`. Present the alternatives and wait for the user's selection.
4. **Promote the chosen direction.** Apply `principle-subtract-before-you-add`, establish the new tokens in the project's single source, and route implementation to `emil-design-eng` and the relevant platform specialists.
5. **Run the gates.** Use `break-ui`, `fix-layout-shift`, and the relevant `improve-animations` documents.
6. **Verify and codify.** Apply `principle-prove-it-works`, rewrite `DESIGN.md` from the accepted result, and use `learn-taste` for approved lessons. Commit in verifiable slices.

This playbook suspends Non-Negotiable #2 only during exploration. The new `DESIGN.md` becomes the design source after promotion.

**Reply:** follow the parent `SKILL.md` Required Reply Format and summarize the old versus new design system.
