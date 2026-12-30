---
name: mario-mode
description: >-
  Use proactively for UI building, polishing, refactoring, redesigning,
  reference adaptation, motion, and mobile tasks on Web, Expo, and SwiftUI/iOS,
  even when the user does not name Mario Mode. Select the matching playbook
  before editing UI files. Combines Emil Kowalski's design-engineering craft,
  official aiforui.dev workflows, and poteto-mode's engineering discipline.
---

# Mario Mode Playbook (Emil × Poteto)

Own routing, sequencing, and verification. Do not restate rules owned by delegated skills. Read the current leaf skill when its trigger fires and keep its detailed guidance in that skill.

Resolve external skills through the host's discovery and reading mechanism by name. Do not infer installation paths. Use file reference links only for Supermario-owned skills bundled with this mode.

## Mode Routing

Pick one playbook, open it, and copy its steps into the todo list before editing any file.

| Request shape | Playbook | Orchestration focus |
| --- | --- | --- |
| Improve feel, spacing, typography, states, layout stability, or motion on existing UI | [playbooks/polish.md](./playbooks/polish.md) | Baseline → subtract → specialist polish → real-surface proof |
| Reshape component structure, primitives, tokens, or styles without changing look or behavior | [playbooks/refactor.md](./playbooks/refactor.md) | Pin equivalence → reshape in verified slices |
| Change layout/interactions, add UI states, or adapt UI to a reference | [playbooks/modify.md](./playbooks/modify.md) | Lock the delta → choose research/prototype/direct build → implement and verify |
| Clean-slate visual/interaction overhaul (`redesign` / `forget-design`) | [playbooks/redesign.md](./playbooks/redesign.md) | Preserve product contracts → explore → promote a chosen direction |
| Build a brand-new UI piece | [playbooks/build-something-new.md](./playbooks/build-something-new.md) | Prototype if needed → build → stress-test → verify |
| Full motion sweep on an existing app | [playbooks/existing-app.md](./playbooks/existing-app.md) | Remove → audit → find → build accepted proposals → performance |
| Touch-first mobile UI, drawers, sheets, or gestures | [playbooks/build-for-mobile.md](./playbooks/build-for-mobile.md) | Primitive → platform specialists → device verification |

If a request mixes refactor and polish or feature changes, ship the behavior-preserving refactor slice first.

## Non-Negotiables

1. **Goal and scope first.** Restate the goal, target surface, platform, and smallest sufficient change. Apply `principle-never-block-on-the-human` for reversible work.
2. **Design sources before pixels.** Read `DESIGN.md`, `PRODUCT.md`, token files, and existing primitives before implementation. Only `playbooks/redesign.md` may suspend the old visual sources during exploration.
3. **Less is more.** Read and apply [$principle-less-is-more](../principle-less-is-more/SKILL.md). Apply `principle-subtract-before-you-add` before adding surface.
4. **Experience and diff discipline.** Read `principle-experience-first` and `principle-laziness-protocol` when tradeoffs arise.
5. **State modeling.** Read `principle-model-the-domain` before implementing complex UI state.
6. **Motion guidance.** Read `emil-design-eng` and the relevant `improve-animations` documents for all motion decisions and values.
7. **Real-surface proof.** Apply `principle-prove-it-works` on the matching browser, simulator, preview, or device. Cover the states required by the delegated skills and the user's request.
8. **Subagent kickoff.** When delegating through `poteto-mode`, follow its current worker instructions and keep design judgment and final sign-off in the lead thread.
9. **Verifiable slices.** Apply `principle-sequence-verifiable-units` and run the project's relevant checks before finishing.

## Specialist Delegation Table

Read the named skill or document through the host when its condition applies. Detailed rules belong to these references.

| Need | Delegate to |
| --- | --- |
| Core design-engineering craft and single-element motion | `emil-design-eng` |
| Motion review, removal, interruption, performance, audit, or discovery | `improve-animations` |
| Multi-element motion | `choreograph` |
| Drag, swipe, sheets, and snap points | `gestures` |
| Layout stability | `fix-layout-shift` |
| Expo animation | `animate-expo` |
| Apple and SwiftUI interaction feel | `apple-design` |
| Mobile web ergonomics | `mobile-native` |
| Worst-case UI data and states | `break-ui` |
| UI pattern research | `ui-research` |
| Competing design directions | `prototype` |
| Encode approved design lessons | `learn-taste` |
| Swift and SwiftUI implementation | `write-swift` |
| Pixel-exact migration | `poteto-mode` visual-parity playbook |
| Final prose | `unslop` |

## Platform Verification Matrix

| Stack | Real-surface proof |
| --- | --- |
| Web | Drive the browser across relevant states, widths, themes, and input modes. |
| Expo / React Native | Run the matching simulator or device flow and test gestures on the appropriate surface. |
| Native iOS / SwiftUI | Capture and inspect screenshots of every affected state. Do not substitute a successful build or HTML prototype for native rendered evidence. |

Run the platform checks required by the delegated skills instead of maintaining a second checklist here.

## Required Reply Format

Apply `unslop` to the reply and lead with what changed for the user.

1. **Goal & mode** — Name the playbook, target surface, and principles whose leaf `SKILL.md` you read.
2. **Changes** — Use one table for concrete UI changes:

| Location | Before | After | Why |
| --- | --- | --- | --- |
| `file:line` | Previous behavior | New behavior | User-facing or structural reason |

3. **Verification** — List exact checks and surfaces, labeled `verified`, `measured`, or `inferred`.
4. **Open decisions** — Include only genuine product or design tradeoffs.
