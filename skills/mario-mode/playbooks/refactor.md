# Refactor UI

Preserve the visual and behavioral contract. Route intentional changes to [Polish](./polish.md) or [Modify](./modify.md) after verifying the refactor.

1. **Capture the contract.** Record the current interactions, states, and rendered output before moving code. For pixel-exact migrations use [`poteto-mode/playbooks/visual-parity.md`](../references/pstack-adapter.md). Freeze the baseline and compare screenshots under the same conditions. A missing baseline or nonzero diff rules out a parity claim.
2. **Plan the move.** Use [`poteto-mode/playbooks/refactoring.md`](../references/pstack-adapter.md) to choose the target structure and the order of changes. For cross-module work, use [`architect`](../references/pstack-adapter.md) to clarify interfaces and ownership.
3. **Migrate callers.** Remove redundant structure first. Move one component at a time, check its callers, and retire the old path once all consumers have moved.
4. **Replay the contract.** Check interaction and motion with the relevant UI specialists. Compare the same states, input sequences, and rendered output against the baseline.
5. **Check readability.** Apply [`principle-minimize-reader-load`](../references/pstack-adapter.md). Show which branches, files, or concepts a maintainer can now skip.

Report the preserved contract, the change in structure, the evidence for equivalence, and any intentional changes left for another playbook.
