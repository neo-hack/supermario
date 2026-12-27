---
name: mario-mode
description: >-
  Unified UI execution playbook combining Emil Kowalski's design-engineering
  craft bar and official aiforui.dev workflows (polish, build-something-new,
  existing-app, build-for-mobile) with poteto-mode's engineering discipline for
  polishing, refactoring, building, redesigning (forget-design clean slate), and
  reference-matching UI (Web, Expo, and SwiftUI/iOS). Use when asked to polish
  UI, refactor UI components, adapt UI to a reference, build new UI, redesign
  from scratch / forget DESIGN.md, fix motion across an app, or run an Emil UI
  workflow.
---

# Mario Mode Playbook (Emil × Poteto)

Composes **poteto-mode** execution rigor ([`../poteto-mode/SKILL.md`](../poteto-mode/SKILL.md)) with **Emil Kowalski's** craft bar ([`../emil-design-eng/SKILL.md`](../emil-design-eng/SKILL.md)). Never restate either skill in prose; read the delegated leaf skill when its trigger fires.

## Mode Routing

Pick one playbook, open it, and copy its steps into the todo list before editing any file.

| Request shape | Playbook | Primary stance |
| --- | --- | --- |
| Improve feel, spacing, typography, micro-interactions, layout shift, or motion on existing UI *(incl. official `aiforui.dev/polish` 5-step sweep)* | [playbooks/polish.md](./playbooks/polish.md) | Cut noise and bad motion first → `break-ui` + `fix-layout-shift` + `mobile-native` + `improve-animations review` + `emil-design-eng` → prove on real surface |
| Reshape component structure, extract primitives, migrate tokens/styles without changing look or behavior | [playbooks/refactor.md](./playbooks/refactor.md) | Pin visual and behavioral baseline first; zero unintended visual drift |
| Change layout/interactions, add UI states, or adapt a component/screen to a visual reference (`ref`) | [playbooks/modify.md](./playbooks/modify.md) | Lock Reference Delta and tokens; research or prototype if the design fork is open |
| Clean-slate visual/interaction overhaul — intentionally forget old `DESIGN.md` & legacy tokens (`redesign` / `forget-design`) | [playbooks/redesign.md](./playbooks/redesign.md) | Keep `PRODUCT.md` contracts, ignore old `DESIGN.md` → `ui-research` + `prototype` → promote new tokens → rewrite `DESIGN.md` |
| Build a brand-new UI piece from scratch *(official `aiforui.dev/build-something-new`)* | [playbooks/build-something-new.md](./playbooks/build-something-new.md) | `prototype` → `emil-design-eng` → `break-ui` → `improve-animations review` → `learn-taste` |
| Full motion sweep on an existing app *(official `aiforui.dev/existing-app`)* | [playbooks/existing-app.md](./playbooks/existing-app.md) | `improve-animations remove` → `audit` → `find` → `emil-design-eng` → `performance` |
| Touch-first mobile UI, drawers, sheets, gestures *(official `aiforui.dev/build-for-mobile`)* | [playbooks/build-for-mobile.md](./playbooks/build-for-mobile.md) | `pick-ui-library` → `gestures` → `mobile-native` → `improve-animations performance` |

If a request mixes refactor and polish or feature changes, split them: ship the behavior-preserving refactor slice first, then the polish/modify slice.

## Non-Negotiables

1. **Goal and scope first.** Restate the user's goal, target surface (files/routes/screens), platform stack, and smallest change that meets it, then proceed without asking on reversible work ([`../principle-never-block-on-the-human/SKILL.md`](../principle-never-block-on-the-human/SKILL.md)).
2. **Design sources before pixels.** Read the project's structural sources first (`DESIGN.md`, `PRODUCT.md`, design token files, theme/palette definitions, component primitives). Match existing tokens; never invent raw colors, arbitrary radii, or duplicate primitives ([`../principle-encode-lessons-in-structure/SKILL.md`](../principle-encode-lessons-in-structure/SKILL.md)). **Exception:** `playbooks/redesign.md` (`forget-design` mode) explicitly skips old `DESIGN.md` and legacy tokens during exploration, then rewrites them upon promotion.
3. **Less is more.** Read and apply [`../principle-less-is-more/SKILL.md`](../principle-less-is-more/SKILL.md) to deliver the desired outcome with the smallest sufficient product and UI surface. Apply [`../principle-subtract-before-you-add/SKILL.md`](../principle-subtract-before-you-add/SKILL.md) to remove decorative clutter, redundant wrappers, dead styles, and unjustified animations before adding polish.
4. **Experience first, smallest diff.** Balance [`../principle-experience-first/SKILL.md`](../principle-experience-first/SKILL.md) with [`../principle-laziness-protocol/SKILL.md`](../principle-laziness-protocol/SKILL.md): invest in unseen interaction details users feel; reject speculative abstractions, extra settings, and unrequested redesigns.
5. **Model UI state cleanly.** Replace tangled boolean combinations (`isOpen && !isClosing && isHovering`) with an explicit enum/state machine or table ([`../principle-model-the-domain/SKILL.md`](../principle-model-the-domain/SKILL.md)).
6. **Hard Emil craft gates (block on sight).** Load [`../improve-animations/RULES.md`](../improve-animations/RULES.md) for exact curves/budgets:
   - No animation on keyboard shortcuts or 100+/day actions.
   - No `transition: all`, no `scale(0)` entrances (start at `scale(0.9–0.97)` + opacity), no `ease-in` on UI entrances/exits.
   - UI transitions stay under `300ms` (exceptions: modals/drawers/sheets up to `500ms`, toasts `400ms`).
   - Trigger-anchored popovers/menus/tooltips scale from their trigger (`transform-origin`), never center (modals stay centered).
   - Interruptible motion for rapid/gesture UI (transitions or springs, never keyframes that restart from zero).
   - GPU-only properties (`transform`, `opacity`, `clip-path`); never animate layout geometry (`width`/`height`/`margin`/`padding`/`top`/`left`) unless unavoidable and proven smooth.
   - Tactile press feedback on interactive controls (`scale(0.97)` on `:active` or native press scale/haptics); gate hover effects behind `@media (hover: hover) and (pointer: fine)` on web.
   - Honor `prefers-reduced-motion` / Reduce Motion (keep clarifying opacity/color cues, remove travel/bounce).
7. **Prove on the real surface.** Reading JSX/CSS/SwiftUI is not verification ([`../principle-prove-it-works/SKILL.md`](../principle-prove-it-works/SKILL.md)). Drive and inspect the rendered surface (browser/preview, iOS Simulator, or device) across default, interactive (hover/press/focus/open/close), empty/error/loading, light/dark, and narrow/wide widths. Label every claim `verified`, `measured`, or `inferred` (and state why if a surface check was unavailable).
8. **Subagent kickoff rule.** When delegating mechanical edits or parallel audits, open the prompt with `Read <abs-path-to-poteto-mode>/worker.md before anything else.` and keep craft judgment and final visual sign-off in the lead thread.
9. **Sequence into verifiable units.** Keep subtraction, refactor, and polish in separate green commits ([`../principle-sequence-verifiable-units/SKILL.md`](../principle-sequence-verifiable-units/SKILL.md)). Run project lint/typecheck/build before finishing.

## Specialist Delegation Table

Read the exact skill when its condition applies; do not approximate its rules from memory.

| Need | Delegate to |
| --- | --- |
| Core design-engineering craft & single web animations | [`../emil-design-eng/SKILL.md`](../emil-design-eng/SKILL.md) |
| Audit or gate existing motion (`review`) | [`../improve-animations/REVIEW.md`](../improve-animations/REVIEW.md) |
| Strip sluggish or excessive motion (`remove`) | [`../improve-animations/REMOVE.md`](../improve-animations/REMOVE.md) |
| Make open/close transitions interruptible (`interrupt`) | [`../improve-animations/INTERRUPT.md`](../improve-animations/INTERRUPT.md) |
| Diagnose jank, frame drops, compositor pipeline (`performance`) | [`../improve-animations/PERFORMANCE.md`](../improve-animations/PERFORMANCE.md) |
| Read-only prioritized motion roadmap (`audit`) | [`../improve-animations/AUDIT.md`](../improve-animations/AUDIT.md) |
| Multi-element stagger, view swaps, group motion | [`../choreograph/SKILL.md`](../choreograph/SKILL.md) |
| 1:1 finger-tracked drag, swipe, sheets, snap points | [`../gestures/SKILL.md`](../gestures/SKILL.md) |
| Fix jumpy layout, CLS, flicker on load/update | [`../fix-layout-shift/SKILL.md`](../fix-layout-shift/SKILL.md) |
| Build React Native / Expo animation | [`../animate-expo/SKILL.md`](../animate-expo/SKILL.md) |
| Fluid springs, gestures, drag handoff, iOS/SwiftUI feel | [`../apple-design/SKILL.md`](../apple-design/SKILL.md) |
| Mobile web feel (touch, 100dvh, safe areas, hover) | [`../mobile-native/SKILL.md`](../mobile-native/SKILL.md) |
| Worst-case data stress test (overflow, RTL, plural, missing fields) | [`../break-ui/SKILL.md`](../break-ui/SKILL.md) |
| Research how top products solve a UI pattern before designing | [`../ui-research/SKILL.md`](../ui-research/SKILL.md) |
| Explore 2–3 competing visual/interaction directions cheaply | [`../prototype/SKILL.md`](../prototype/SKILL.md) |
| Encode session design corrections into `DESIGN.md` / rules / lint | [`../learn-taste/SKILL.md`](../learn-taste/SKILL.md) |
| Swift / SwiftUI implementation conventions | [`../write-swift/SKILL.md`](../write-swift/SKILL.md) |
| Pixel-exact component migration | [`../poteto-mode/playbooks/visual-parity.md`](../poteto-mode/playbooks/visual-parity.md) |
| Unslop final prose | [`../unslop/SKILL.md`](../unslop/SKILL.md) |

## Platform Verification Matrix

| Stack | Real-surface proof | Extra craft checks |
| --- | --- | --- |
| Web (React / Next / CSS) | Browser/preview screenshots across desktop + 320px mobile, keyboard focus ring, dark mode, slow-mo check on transitions | `@media (hover: hover)`, `prefers-reduced-motion`, `tabular-nums`, `min-width: 0` flex safety |
| Expo / React Native | Simulator/device build + gesture test; verify UI-thread Reanimated worklets | Gesture handoff velocity, haptics restraint, safe area insets |
| Native iOS / SwiftUI | `make build-ios` / simulator run + preview/screenshot check; respect `DESIGN.md` tokens | Critically damped springs (`damping: 1.0` default, bounce only on momentum), Dynamic Type, Reduce Motion, no layout thrash |

## Required Reply Format

Run [`../unslop/SKILL.md`](../unslop/SKILL.md) discipline on your reply: short declarative sentences, no filler, lead with what changed for the user.

1. **Goal & mode** — 1–2 lines naming the mode (`polish` / `refactor` / `modify`), target surface, and principles applied (only principles whose leaf `SKILL.md` you read this session).
2. **Changes table (Emil format)** — single markdown table, one row per concrete UI change:

| Location | Before | After | Why |
| --- | --- | --- | --- |
| `file:line` | Previous code or behavior | New code or behavior | Concrete user-feel or structural reason |

3. **Verification & edge cases** — exact commands/surfaces checked, each labeled `verified`, `measured`, or `inferred`, plus any `break-ui` edge cases caught or deferred.
4. **Open decisions** — only genuine visual/UX tradeoffs needing user taste; omit if none.
