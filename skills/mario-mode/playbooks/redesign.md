# Playbook: Redesign (Forget `DESIGN.md` / Clean Slate)

**You own a first-principles visual and interaction reset.** Keep product intent, domain contracts, and data boundaries (`PRODUCT.md`, stores, persistence, tests); **intentionally ignore the existing `DESIGN.md`, legacy palettes, and current layout shell** so old visual habits do not anchor the new design ([`../../principle-redesign-from-first-principles/SKILL.md`](../../principle-redesign-from-first-principles/SKILL.md)).

This playbook explicitly overrides Non-Negotiable #2 (*Design sources before pixels*) until the user picks a new direction in Step 4.

Copy these steps into the todo list before editing:

1. **Separate product truth from legacy look.**
   - Read `PRODUCT.md`, `FEATURES.md` (if present), domain models, and store contracts to lock what the screen *must do* and what data it renders.
   - **Do NOT read `DESIGN.md` or copy existing layout/style tokens** during exploration. Name the real user frequency (100+/day tool vs. occasional vs. editorial reading) and platform (Web / Expo / SwiftUI iOS) from first principles.
2. **Research before inventing (when the pattern is open).**
   - Run [`../../ui-research/SKILL.md`](../../ui-research/SKILL.md) to inspect 4–6 strong references (including cross-domain native/OS apps), measure concrete behaviors/values, and state one clear design question to settle. Skip only if the user already provided an exact direction or reference.
3. **Diverge in an isolated prototype (never touch production yet).**
   - Run [`../../prototype/SKILL.md`](../../prototype/SKILL.md) ([`../../principle-exhaust-the-design-space/SKILL.md`](../../principle-exhaust-the-design-space/SKILL.md)): build 2–3 genuinely different directions behind an instant switcher, each with its own visual hierarchy, density, typography, surface model, and interaction rhythm—not tinted reskins of the old UI.
   - Every variant still meets Emil's craft bar (`ease-out`, sub-300ms UI motion, real copy, working interactions).
   - Present the honest tradeoff table and **stop for the user's pick**.
4. **Promote cleanly: subtract the old, build the new.**
   - Once the user picks a direction, delete obsolete layout wrappers, dead styles, and superseded tokens first ([`../../principle-subtract-before-you-add/SKILL.md`](../../principle-subtract-before-you-add/SKILL.md)).
   - Define the new token set in the project's single token source (never scatter raw hex/values in views) and migrate every affected surface in one wave—no half-old, half-new styling shims.
   - Apply [`../../emil-design-eng/SKILL.md`](../../emil-design-eng/SKILL.md), [`../../choreograph/SKILL.md`](../../choreograph/SKILL.md), [`../../gestures/SKILL.md`](../../gestures/SKILL.md), [`../../animate-expo/SKILL.md`](../../animate-expo/SKILL.md), or [`../../apple-design/SKILL.md`](../../apple-design/SKILL.md) + [`../../write-swift/SKILL.md`](../../write-swift/SKILL.md) as appropriate. Delete the throwaway prototype unless asked to keep it.
5. **Stress-test and gate the new UI.**
   - Run [`../../break-ui/SKILL.md`](../../break-ui/SKILL.md) (worst-case data, narrow/wide, dark/light, Dynamic Type / 200% zoom).
   - Run [`../../fix-layout-shift/SKILL.md`](../../fix-layout-shift/SKILL.md) and [`../../improve-animations/REVIEW.md`](../../improve-animations/REVIEW.md) + [`../../improve-animations/INTERRUPT.md`](../../improve-animations/INTERRUPT.md).
6. **Prove on the real surface & rewrite `DESIGN.md`.**
   - Build, lint, and verify on the live browser/simulator/device ([`../../principle-prove-it-works/SKILL.md`](../../principle-prove-it-works/SKILL.md)).
   - Rewrite `DESIGN.md` (and run [`../../learn-taste/SKILL.md`](../../learn-taste/SKILL.md) for any session corrections) so future sessions inherit the new design system instead of drifting back to the old one.
   - Commit in verifiable slices: token/subtraction prep → new UI → `DESIGN.md` update ([`../../principle-sequence-verifiable-units/SKILL.md`](../../principle-sequence-verifiable-units/SKILL.md)).

**Reply:** follow `SKILL.md` Required Reply Format, plus a concise **Old vs. New Design System** summary and confirmation of what changed in `DESIGN.md`.
