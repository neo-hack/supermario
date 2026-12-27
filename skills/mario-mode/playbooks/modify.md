# Playbook: Modify / Reference-Adapt UI

**You own both the design translation and the craft bar.** Use this when changing layout, interaction models, component states, or adapting an existing UI to a visual/interaction reference (`ref` — screenshot, Figma/spec, competitor pattern, or written brief).

Copy these steps into the todo list before editing:

1. **Lock the brief and reference contract.**
   - Restate the exact change and target surface in one sentence.
   - Read the project's design sources (`DESIGN.md`, `PRODUCT.md`, token files, existing sibling components) so the change feels native to this product rather than pasted from the reference.
   - If working from a visual reference (`ref`), write a compact **Reference Delta** separating:
     - *Adopt:* layout hierarchy, density, interaction rhythm, micro-interaction mechanics.
     - *Translate:* map reference colors, typography, radii, and elevation onto *this* project's tokens.
     - *Reject:* elements that clash with this product's constraints, frequency of use, or platform conventions.
2. **Decide: research, direct build, or throwaway prototype?**
   - If the pattern itself is unfamiliar ("how do the best apps handle this?"), run [`../../ui-research/SKILL.md`](../../ui-research/SKILL.md) first to lock concrete values.
   - If the direction is clear and bounded, proceed to Step 3.
   - If the design fork is genuinely open (competing layouts, interaction models, or motion stories with no clear winner), stop touching production code and run [`../../prototype/SKILL.md`](../../prototype/SKILL.md) ([`../../principle-exhaust-the-design-space/SKILL.md`](../../principle-exhaust-the-design-space/SKILL.md)): build 2–3 distinct directions behind an instant switcher, verify each, present the tradeoff table, and promote only the chosen direction.
3. **Subtract obsolete UI first.** Remove elements, states, props, or styles replaced by the new design before adding the new structure ([`../../principle-subtract-before-you-add/SKILL.md`](../../principle-subtract-before-you-add/SKILL.md)).
4. **Model states and implement to Emil's craft bar.**
   - Name the UI state model first (enum/statechart over scattered booleans per [`../../principle-model-the-domain/SKILL.md`](../../principle-model-the-domain/SKILL.md)).
   - For multi-file or shared-primitive edits, follow the throughput checkpoint in [`../../poteto-mode/playbooks/feature.md`](../../poteto-mode/playbooks/feature.md) and update all affected consumers in the same wave.
   - Bake craft in during implementation rather than as an afterthought:
     - Read [`../../emil-design-eng/SKILL.md`](../../emil-design-eng/SKILL.md) for single interactions/motion, [`../../choreograph/SKILL.md`](../../choreograph/SKILL.md) for multi-element sequences, [`../../gestures/SKILL.md`](../../gestures/SKILL.md) for finger-tracked drag/sheets, [`../../animate-expo/SKILL.md`](../../animate-expo/SKILL.md) (Expo), or [`../../apple-design/SKILL.md`](../../apple-design/SKILL.md) (SwiftUI/iOS & gesture physics).
     - Read [`../../write-swift/SKILL.md`](../../write-swift/SKILL.md) when modifying SwiftUI views.
5. **Gate motion, layout shift, and break-test edge cases.**
   - Run [`../../improve-animations/REVIEW.md`](../../improve-animations/REVIEW.md) (and [`../../improve-animations/INTERRUPT.md`](../../improve-animations/INTERRUPT.md) for open/close UI) on every new or edited transition.
   - Check load/interaction layout stability per [`../../fix-layout-shift/SKILL.md`](../../fix-layout-shift/SKILL.md) and realistic worst-case data per [`../../break-ui/SKILL.md`](../../break-ui/SKILL.md) (empty, single item, long text/unbreakable strings, large counts, narrow viewport, dark mode, reduced motion).
6. **Prove on the real surface.** Build, lint, test, and inspect the live rendered result ([`../../principle-prove-it-works/SKILL.md`](../../principle-prove-it-works/SKILL.md)). When adapting a reference (`ref`), compare side-by-side against the Reference Delta and verify every adopted interaction actually works end-to-end (no dead controls, no clipped layers, no focus traps).
7. **Slice commits cleanly.** Commit structural/subtraction prep, core UI modification, and polish/edge-case fixes in verifiable green slices ([`../../principle-sequence-verifiable-units/SKILL.md`](../../principle-sequence-verifiable-units/SKILL.md)). Delete any throwaway prototype files unless asked to keep them.

**Reply:** include the Reference Delta (when adapting a ref), the `Location | Before | After | Why` table, verification labels (`verified` / `measured` / `inferred`), and any open taste decisions.
