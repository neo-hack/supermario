---
name: mario-mode
description: >-
  Use proactively for UI building, polishing, refactoring, redesigning,
  reference adaptation, motion, and reviews on Web, Expo, iOS, and macOS,
  including native Mac workspaces, launchers, and overlays. Cover windows,
  materials, focus, menus, and multiple displays in SwiftUI and AppKit.
  Select the matching playbook before editing UI files, even when the user
  does not name Mario Mode.
---

# Mario Mode

Choose one playbook per task or phase, then apply the relevant platform checks. Keep the user's scope, edit permissions, and selection steps in force across every guide and specialist.

## Choose a playbook

State the requested outcome and surface. Use the first matching row for that outcome. A platform, reference product, or animation library alone never selects a playbook.

| Requested outcome | Playbook |
| --- | --- |
| Findings, advice, or an audit of existing UI with no implementation requested. Default here if permission to edit is unclear. | [Review](./playbooks/review.md) |
| Research how other products look or work to choose a direction, with no implementation requested | [Research](./playbooks/research.md) |
| Change internal structure while preserving appearance and behavior | [Refactor](./playbooks/refactor.md) |
| Replace the visual system or interaction model, including `forget-design` | [Redesign](./playbooks/redesign.md) |
| Create a new component or surface as the deliverable | [Build](./playbooks/build.md) |
| Change an existing layout, state, or interaction, fix broken behavior, or adapt existing UI to a reference | [Modify](./playbooks/modify.md) |
| Improve spacing, typography, stability, or motion within the current layout and behavior, from one component to the whole app | [Polish](./playbooks/polish.md) |

Review and Research are read-only and never authorize edits. When research or a review leads to implementation, choose the matching change playbook and keep its selection steps. For mixed requests, verify the behavior-preserving refactor before starting any requested visual or interaction change. When a review also requests fixes, report the findings and route only the authorized fixes through the matching change playbook.

Open the selected playbook and put its steps in the task list before editing. If no task list is available, keep a short plan in the session.

## Apply platform guidance

Read the relevant guide before capturing the baseline or choosing a design. Use it again for verification. A guide cannot start implementation or skip the playbook's selection steps.

| Surface | Guide |
| --- | --- |
| Native iOS apps (SwiftUI, UIKit) and native iOS surfaces | [iOS](./platforms/ios.md) |
| Native Mac windows, commands, and the native host of a hybrid app | [macOS](./platforms/macos.md) |
| Touch-first web, PWA, Expo, or React Native | [Mobile](./platforms/mobile.md) |

Use the web workflow for a website viewed on a Mac. For Expo or React Native apps targeting iOS, apply both [Mobile](./platforms/mobile.md) and [iOS](./platforms/ios.md). For other mixed surfaces, apply each guide only to the part it covers.

## Use the right guide

Read [Less Is More](references/less-is-more.md), [Follow the System](references/follow-the-system.md), `DESIGN.md`, `PRODUCT.md`, and the project's tokens and primitives where present. Only redesign may set aside the old visual system during exploration. Keep the product constraints.

Use the [pstack adapter](references/pstack-adapter.md) for linked pstack methods. Read only the guide for the current decision. Keep the selected UI playbook and its approval steps. If a guide is missing, follow the local action in that step. A small visual fix needs no engineering playbook.

| When | Action |
| --- | --- |
| The work is reversible and the goal is clear | Proceed within scope using [`principle-never-block-on-the-human`](references/pstack-adapter.md). Respect explicit selection steps. |
| The user asks to resume a design | Use [`recall`](references/pstack-adapter.md) with authorized sources. Check the last approved direction against the current brief and files. |
| An existing interaction is unclear | Trace the input to rendered state with [`how`](references/pstack-adapter.md). For disputed intent, use [`why`](references/pstack-adapter.md) to check the design record. |
| A new control or option competes with the primary task | Apply [`principle-subtract-before-you-add`](references/pstack-adapter.md). Remove redundant UI before expanding the surface. Keep a control that saves the user a step, per [Fewest Steps](references/fewest-steps.md). |
| A design tradeoff affects the user | Use [`principle-experience-first`](references/pstack-adapter.md) to protect the main task and [`principle-laziness-protocol`](references/pstack-adapter.md) to limit the diff. |
| UI states interact | Map events, valid states, and transitions with [`principle-model-the-domain`](references/pstack-adapter.md) before implementation. |
| A new feature changes shared behavior | Use [`poteto-mode/playbooks/feature.md`](references/pstack-adapter.md) to trace consumers and plan how to update and test them. |
| Several surfaces need independent checks | If delegation is permitted, use [`swarm`](references/pstack-adapter.md) for read-only checks with one owner per surface. Otherwise check them in sequence. Reconcile the evidence yourself. |

When delegating through Poteto Mode, follow its [`poteto-mode/worker.md`](references/pstack-adapter.md) instructions. Keep design judgment and final verification with the lead.

## UI specialists

Resolve specialists by name through the host only when needed. If a specialist is unavailable, use project conventions, preserve the playbook's selection steps, and report any checks you could not perform.

| Need | Specialist |
| --- | --- |
| Design craft, whether to animate, and single-element motion | `emil-design-eng` |
| Existing motion | `improve-animations` for the mode that fits the task and its edit permissions |
| Multi-element motion | `choreograph` |
| Drag, swipe, sheets, and snap points | `gestures` |
| Layout stability | `fix-layout-shift` |
| Web or Expo primitives | `pick-ui-library` |
| Expo animation | `animate-expo` |
| Apple fluid motion principles and Swift code | `apple-design` for motion physics (web-translated; apply the physics, not CSS/DOM patterns), `write-swift` for Swift code |
| Mobile web ergonomics | `mobile-native` |
| Worst-case data and states | `break-ui` |
| Visual references and launch or social posts | `design-inspiration` |
| Unfamiliar patterns or competing directions | `ui-research`, `prototype` (apply the active platform guide when designing variants and promoting a winner into native UI) |
| Approved design lessons | `learn-taste` |

### Optional motion preset

Read [Playful Spring](./presets/playful-spring.md) only when the user names `playful-spring` or explicitly asks for playful bounce or exaggerated spring motion. A request for smoother motion, a spring curve, or React Spring alone stays on the default path.

Keep the selected playbook. Let `emil-design-eng` decide whether motion fits and `choreograph` coordinate multiple elements. Apply the preset only to the requested interaction.

## Verify the result

For multi-step changes use [`principle-sequence-verifiable-units`](references/pstack-adapter.md). Check each change before building on it. Run the relevant project checks and apply [`principle-prove-it-works`](references/pstack-adapter.md) to the requested behavior and specialist checks.

| Platform | Evidence |
| --- | --- |
| Web | Drive the browser across relevant states, widths, themes, and input modes. |
| Expo or React Native | Replay the flow and gestures on a matching simulator or device. Flag checks that need hardware. |
| Native iOS | Run the relevant [native checks](./platforms/ios.md#native-verification) on a native preview, simulator, or device. A build or HTML prototype cannot prove native rendering. |
| Native macOS | Run the relevant [native checks](./platforms/macos.md#native-verification) in the Mac app. Follow the first input after dismissal and on reopening. Limit preview evidence to appearance. |

If the surface is unavailable, identify the unverified states. A failed check stays failed.

## Reply

Use [`unslop`](references/pstack-adapter.md) for the final wording. Lead with the user-visible result. Name the playbook, surface, and any principles you read that changed a decision. For reviews, report findings and evidence. For implemented changes, use the comparison below.

| Location | Before | After | Why |
| --- | --- | --- | --- |
| `file:line` | Previous behavior | New behavior | User-facing or structural reason |

List the exact checks and surfaces. Distinguish verified results, measurements, inferences, and gaps. Include only open decisions that require product or design judgment.
