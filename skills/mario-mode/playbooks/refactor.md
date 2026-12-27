# Playbook: Refactor UI

**You own the visual and behavioral contract.** The code structure, tokens, or primitive boundaries improve; what the user sees and feels does not regress. Distinct from `polish` (which intentionally elevates visuals/motion) and `modify` (which changes layout or behavior).

If refactoring uncovers a visual defect or motion bug worth fixing, finish and commit the behavior-preserving refactor first, then route the polish pass to [polish.md](./polish.md).

Copy these steps into the todo list before editing:

1. **Pin the visual and behavioral contract.** Before moving a line of UI code, capture the baseline:
   - Screenshot or inspect every state of the target component/screen (default, hover/press/focus, open/closed, empty/error, dark/light, mobile/desktop). For pixel-exact migrations across frameworks or primitives, follow [`../../poteto-mode/playbooks/visual-parity.md`](../../poteto-mode/playbooks/visual-parity.md).
   - Run existing tests/previews/storybook/build. Typecheck and lint alone are not a visual pin.
2. **Name the target shape.** Apply [`../../principle-model-the-domain/SKILL.md`](../../principle-model-the-domain/SKILL.md) and [`../../poteto-mode/playbooks/refactoring.md`](../../poteto-mode/playbooks/refactoring.md):
   - Replace scattered boolean UI flags with an explicit state enum/state machine.
   - Consolidate raw style values into existing design tokens (`DESIGN.md` / CSS vars / SwiftUI palette).
   - Delete one-caller wrapper components and dead style overrides; never introduce indirection that raises reader load ([`../../principle-minimize-reader-load/SKILL.md`](../../principle-minimize-reader-load/SKILL.md)).
   - If the target crosses module boundaries, read [`../../architect/SKILL.md`](../../architect/SKILL.md) first.
3. **Subtract before reshaping.** Remove dead branches, unused CSS/modifiers, orphan tokens, and legacy variants first ([`../../principle-subtract-before-you-add/SKILL.md`](../../principle-subtract-before-you-add/SKILL.md)).
4. **Reshape in small green waves.** Move one component or shared primitive at a time. Migrate every caller and delete the legacy API/style in the same wave — no compatibility shims or dual styling paths. When delegating mechanical caller updates to a subagent, start its prompt with `Read <abs-path-to-poteto-mode>/worker.md before anything else.` and pin the exact files and invariants.
5. **Guard craft invariants during reshape.** Refactoring must not silently break Emil's craft bar:
   - Preserve exact easing curves, durations, spring parameters, `transform-origin`, and interruptibility (do not collapse CSS transitions into keyframes or introduce `transition: all`).
   - Preserve `prefers-reduced-motion`, hover media gating, pointer capture, keyboard focus management, and flex/grid overflow guards (`min-width: 0`, `flex-shrink: 0`).
   - Check [`../../improve-animations/PERFORMANCE.md`](../../improve-animations/PERFORMANCE.md) if moving state higher in the tree could trigger per-frame re-renders or inherited CSS variable recalcs.
6. **Prove equivalence on the real surface.** Re-run tests/build/lint and compare the rendered output against the Step 1 baseline across all pinned states ([`../../principle-prove-it-works/SKILL.md`](../../principle-prove-it-works/SKILL.md)). Any unintended visual delta is a bug; fix before finishing.
7. **Check reader-load delta and slice commits.** Confirm the new code is simpler to read and maintain than before; revert speculative refactors that do not reduce reader load. Commit subtraction, structural reshape, and caller cleanup in ordered green slices ([`../../principle-sequence-verifiable-units/SKILL.md`](../../principle-sequence-verifiable-units/SKILL.md)).

**Reply:** state the contract pinned, the structural change (with `Location | Before | After | Why`), equivalence proof (`verified` / `measured` / `inferred`), reader-load delta, and any follow-up polish items intentionally deferred.
