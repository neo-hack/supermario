# Modify UI or adapt a reference

1. **Define the change.** Identify what must stay the same. For a bug, reproduce the failure and identify the expected behavior. For a screenshot, design file, HTML prototype, or brief, record which details to adopt, translate to the target platform's native conventions per [Follow the System](../references/follow-the-system.md), or reject.
2. **Choose the approach.** Implement a bounded change directly when the direction is clear. For an unfamiliar interaction pattern or a visual reference, run the [Research](./research.md) playbook and return with one recommendation. If a design choice remains open, show alternatives shaped for the target platform and wait for the user's selection before production edits. Use `prototype` when available.
3. **Update the UI.** Remove obsolete elements before adding their replacements. Preserve existing contracts outside the agreed change and use the relevant UI specialists.
4. **Check the result.** Use `improve-animations`, `fix-layout-shift`, and `break-ui` where the change affects motion, layout, or edge states. Replay the failing interaction and adjacent states for a fix. Compare the rendered result with any adopted reference details.
5. **Clean up.** Remove throwaway prototypes you created unless the user keeps them.

Include the reference decisions in the reply when applicable.
