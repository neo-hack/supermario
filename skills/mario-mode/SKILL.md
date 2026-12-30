---
name: mario-mode
description: >-
  Use proactively for UI building, polishing, refactoring, redesigning,
  reference adaptation, motion, and mobile tasks on Web, Expo, and SwiftUI/iOS,
  even when the user does not name Mario Mode. Select the matching playbook
  before editing UI files.
---

# Mario Mode

Choose one UI playbook. Keep design decisions, user approvals, and verification here. Use specialists for the step that needs them.

## Choose a playbook

State the goal, surface, platform, and smallest sufficient change. Open the matching playbook and put its steps in the task list before editing. If no task list is available, keep a short plan in the session.

| Request | Playbook |
| --- | --- |
| Improve spacing, typography, feel, stability, or individual animations | [Polish](./playbooks/polish.md) |
| Reshape components, primitives, or tokens while preserving appearance and behavior | [Refactor](./playbooks/refactor.md) |
| Change layout, interactions, or states, or adapt a reference | [Modify](./playbooks/modify.md) |
| Replace the visual system or interaction model, including `forget-design` | [Redesign](./playbooks/redesign.md) |
| Create a new component or surface | [Build something new](./playbooks/build-something-new.md) |
| Review motion across an existing app | [Existing app](./playbooks/existing-app.md) |
| Build touch-first UI, drawers, or gestures | [Build for mobile](./playbooks/build-for-mobile.md) |

For mixed work, verify the behavior-preserving refactor before making intentional visual or interaction changes.

## Use the right guide

Read [Less Is More](references/less-is-more.md), `DESIGN.md`, `PRODUCT.md`, and the project's tokens and primitives where present. Only redesign may set aside the old visual system during exploration. Keep the product constraints.

Use the [pstack adapter](references/pstack-adapter.md) for linked pstack methods. Read only the guide for the current decision. Keep the selected UI playbook and its approval steps. If a guide is missing, follow the local action in that step. A small visual fix needs no engineering playbook.

| When | Action |
| --- | --- |
| The work is reversible and the goal is clear | Proceed within scope using [`principle-never-block-on-the-human`](references/pstack-adapter.md). Respect explicit selection steps. |
| The user asks to resume a design | Use [`recall`](references/pstack-adapter.md) with authorized sources. Check the last approved direction against the current brief and files. |
| An existing interaction is unclear | Trace the input to rendered state with [`how`](references/pstack-adapter.md). For disputed intent, use [`why`](references/pstack-adapter.md) to check the design record. |
| A new control or option competes with the primary task | Apply [`principle-subtract-before-you-add`](references/pstack-adapter.md). Remove redundant UI before expanding the surface. |
| A design tradeoff affects the user | Use [`principle-experience-first`](references/pstack-adapter.md) to protect the main task and [`principle-laziness-protocol`](references/pstack-adapter.md) to limit the diff. |
| UI states interact | Map events, valid states, and transitions with [`principle-model-the-domain`](references/pstack-adapter.md) before implementation. |
| A new feature changes shared behavior | Use [`poteto-mode/playbooks/feature.md`](references/pstack-adapter.md) to trace consumers and plan how to update and test them. |
| Several surfaces need independent checks | If delegation is permitted, use [`swarm`](references/pstack-adapter.md) for read-only checks with one owner per surface. Otherwise check them in sequence. Reconcile the evidence yourself. |

When delegating through Poteto Mode, follow its [`poteto-mode/worker.md`](references/pstack-adapter.md) instructions. Keep design judgment and final verification with the lead.

## UI specialists

Resolve these skills by name through the host. For motion decisions, read `emil-design-eng` and the relevant `improve-animations` documents. If a specialist is unavailable, use project conventions and report any checks you could not perform.

| Need | Specialist |
| --- | --- |
| Design craft and single-element motion | `emil-design-eng` |
| Motion review, removal, interruption, performance, audit, or discovery | `improve-animations` |
| Multi-element motion | `choreograph` |
| Drag, swipe, sheets, and snap points | `gestures` |
| Layout stability | `fix-layout-shift` |
| Web or Expo primitives | `pick-ui-library` |
| Expo animation | `animate-expo` |
| Apple interaction and SwiftUI implementation | `apple-design`, `write-swift` |
| Mobile web ergonomics | `mobile-native` |
| Worst-case data and states | `break-ui` |
| Unfamiliar patterns or competing directions | `ui-research`, `prototype` |
| Approved design lessons | `learn-taste` |

## Verify the result

For multi-step changes use [`principle-sequence-verifiable-units`](references/pstack-adapter.md). Check each change before building on it. Run the relevant project checks and apply [`principle-prove-it-works`](references/pstack-adapter.md) to the requested behavior and specialist checks.

| Platform | Evidence |
| --- | --- |
| Web | Drive the browser across relevant states, widths, themes, and input modes. |
| Expo or React Native | Replay the flow and gestures on a matching simulator or device. Flag checks that need hardware. |
| Native iOS or SwiftUI | Capture and inspect every affected state on a native preview, simulator, or device. A build or HTML mockup cannot prove native rendering. |

If the surface is unavailable, identify the unverified states. A failed check stays failed.

## Reply

Use [`unslop`](references/pstack-adapter.md) for the final wording. Lead with the user-visible result. Name the playbook, surface, and any principles you read that changed a decision. Include any evidence the playbook requests.

| Location | Before | After | Why |
| --- | --- | --- | --- |
| `file:line` | Previous behavior | New behavior | User-facing or structural reason |

List the exact checks and surfaces. Distinguish verified results, measurements, inferences, and gaps. Include only open decisions that require product or design judgment.
