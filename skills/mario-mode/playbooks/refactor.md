# Playbook: Refactor UI

Use for structural changes that must preserve the visual and behavioral contract. Route intentional visual or interaction changes to [polish.md](./polish.md) or [modify.md](./modify.md) after the refactor is verified.

Copy these steps into the todo list before editing:

1. **Pin the contract.** Capture the rendered and behavioral baseline with existing tests and previews. Use the `poteto-mode` visual-parity playbook for pixel-exact migrations.
2. **Name the target shape.** Follow `principle-model-the-domain` and the `poteto-mode` refactoring playbook. Use `architect` when the change crosses module boundaries.
3. **Subtract first.** Apply `principle-subtract-before-you-add` before introducing the new structure.
4. **Reshape in verified slices.** Migrate callers and retire legacy paths according to the refactoring playbook. Follow `poteto-mode` worker instructions when delegating.
5. **Check affected craft behavior.** Use `emil-design-eng` and `improve-animations` for motion or interaction behavior touched by the reshape.
6. **Prove equivalence.** Compare the rendered result and behavior against the baseline with `principle-prove-it-works`.
7. **Evaluate and slice.** Apply `principle-minimize-reader-load` and `principle-sequence-verifiable-units` before finishing.

**Reply:** state the contract, structural change, equivalence proof, reader-load delta, and follow-up work routed to another playbook.
