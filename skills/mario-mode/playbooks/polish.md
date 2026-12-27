# Playbook: Polish UI

**You own how the interface feels.** Absorbs the official `aiforui.dev/polish` 5-step sweep (`break-ui` → `fix-layout-shift` → `mobile-native` → `improve-animations review` → `emil-design-eng`) plus `poteto-mode` subtraction-first discipline and SwiftUI/iOS parity. Do not redesign the feature or rewrite unrelated architecture.

Copy these steps into the todo list before editing:

1. **Ground in surface and tokens.** Read the target component/screen, its immediate parent context, and the project's design sources (`DESIGN.md`, token files, theme variables). Note the product's personality (crisp daily tool vs. expressive consumer app) and action frequencies (100+/day, tens/day, occasional, rare).
2. **Capture the baseline.** Inspect the current rendered UI (browser, simulator, or preview) before changing code. Record concrete defects across four lenses:
   - *Visual hierarchy & optical alignment* (spacing rhythm, alignment against icons/baselines, borders vs. shadows, contrast, typography/tabular numerals).
   - *Interactive states* (hover, focus-visible, active/press scale, disabled, loading, empty, error).
   - *Motion & feel* (run [`../../improve-animations/REVIEW.md`](../../improve-animations/REVIEW.md) against [`../../improve-animations/RULES.md`](../../improve-animations/RULES.md)).
   - *Layout stability* (check load/state jumps with [`../../fix-layout-shift/SKILL.md`](../../fix-layout-shift/SKILL.md)).
   - *Platform ergonomics* (on web mobile read [`../../mobile-native/SKILL.md`](../../mobile-native/SKILL.md); on iOS/SwiftUI or gesture UI read [`../../apple-design/SKILL.md`](../../apple-design/SKILL.md)).
3. **Subtract first.** Apply [`../../principle-subtract-before-you-add/SKILL.md`](../../principle-subtract-before-you-add/SKILL.md) and [`../../improve-animations/REMOVE.md`](../../improve-animations/REMOVE.md): delete animation on keyboard/high-frequency actions, strip redundant borders/cards/wrappers, remove unused styles and speculative props.
4. **Apply Emil craft pass (remedial order).** Fix issues in priority order without adding new abstractions:
   - Fix broken states and missing feedback (press `scale(0.97)`, focus ring, disabled/loading clarity).
   - Fix spacing, optical alignment, typography (`tabular-nums`, line-height, truncation rules), and token fidelity.
   - Fix motion per the remedial hierarchy: reduce duration (<300ms UI) → replace `ease-in`/weak curves with strong `ease-out` or springs → fix `transform-origin` & kill `scale(0)` → swap keyframes to interruptible transitions/springs → move to GPU (`transform`/`opacity`) → tune asymmetric enter/exit timing → add reduced-motion & hover media gating.
   - Consult [`../../emil-design-eng/SKILL.md`](../../emil-design-eng/SKILL.md), [`../../choreograph/SKILL.md`](../../choreograph/SKILL.md), [`../../gestures/SKILL.md`](../../gestures/SKILL.md), [`../../animate-expo/SKILL.md`](../../animate-expo/SKILL.md), [`../../improve-animations/INTERRUPT.md`](../../improve-animations/INTERRUPT.md), or [`../../improve-animations/PERFORMANCE.md`](../../improve-animations/PERFORMANCE.md) if crafting new motion, coordinating groups, fixing mid-flight jumps, or eliminating jank.
5. **Stress-test with worst-case data.** Check realistic failure modes from [`../../break-ui/SKILL.md`](../../break-ui/SKILL.md): long names, unbreakable strings, missing optional fields, count `0` and `1`, narrow width (320px / compact iPhone), 200% zoom / Dynamic Type, dark mode. Fix layout breaks (`min-width: 0`, `flex-shrink: 0`, `overflow-wrap: anywhere`, graceful truncation/wrapping). Flag genuine UX tradeoffs (truncate vs. wrap) as open decisions instead of guessing destructively.
6. **Prove on the real surface.** Build, lint, and visually inspect the updated UI across default, hover/press/focus, dark/light, and narrow/wide states ([`../../principle-prove-it-works/SKILL.md`](../../principle-prove-it-works/SKILL.md)). Check transitions at reduced speed if animation timing changed.
7. **Slice commits cleanly & capture taste.** Separate subtraction from polish fixes if committing ([`../../principle-sequence-verifiable-units/SKILL.md`](../../principle-sequence-verifiable-units/SKILL.md)). Keep the diff tightly scoped to the target surface. If recurring design rules emerged, offer [`../../learn-taste/SKILL.md`](../../learn-taste/SKILL.md) to encode them into `DESIGN.md` or lint.

**Reply:** use the parent `SKILL.md` Required Reply Format with the `Location | Before | After | Why` table, verification labels, and any skipped polish that would cross into redesign.
