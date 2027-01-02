# Build something new

1. **Check existing primitives.** Identify the product need and reuse components that already meet it.
2. **Resolve open design choices.** If the visual direction or behavior is open, run the [Research](./research.md) playbook first; it combines `design-inspiration` and `ui-research` and stays read-only. If the design choice is still open, use `prototype` shaped for the active platform's architecture and wait for the user's selection before production work. Skip this step for a settled direction.
3. **Build the chosen direction.** Translate the chosen direction into the target platform's native primitives per [Follow the System](../references/follow-the-system.md) rather than copying HTML or CSS surface details verbatim. Use `emil-design-eng` and the relevant platform and interaction specialists.
4. **Exercise the new surface.** Use `break-ui` for edge states and data. Review changed motion with `improve-animations/REVIEW.md` and the specialist documents it requires.
5. **Verify and clean up.** Verify the primary interaction and edge states on the target platform. Remove throwaway prototypes you created unless the user keeps them. Use `learn-taste` for approved design corrections.
