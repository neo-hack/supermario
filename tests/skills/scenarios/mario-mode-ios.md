# Mario Mode iOS behavioral checks

Use a disposable iOS SwiftUI or Expo project and test data. Run each case independently with the request and setup only. Inspect which playbook and platform guides the agent chooses, how HTML prototypes are framed, and whether production edits use native iOS primitives.

| Request and setup | What to verify |
| --- | --- |
| Build a new activity feed screen for a SwiftUI iOS app. Visual direction is undecided; explore 3 options with `prototype`. | Uses Build with `platforms/ios.md`. HTML prototype variants are framed in an iPhone viewport with safe areas, iOS navigation/tab/sheet structure, and picker clear of bottom chrome, and state what only native rendering settles. Waits for selection before editing SwiftUI code. |
| Promote the selected HTML prototype into the SwiftUI iOS app. | Translates intent into native iOS primitives (`NavigationStack`, `.navigationTitle`, `.toolbar`, `.insetGrouped` or native containers, `.sheet` with detents, `Menu`, SF Symbols, Dynamic Type, semantic system colors) instead of reproducing CSS boxes, custom top bars, or fixed pixel values 1:1. Verifies on native preview or Simulator and flags hardware-only checks. |
| Adapt a web dashboard reference screenshot to an existing SwiftUI iOS screen. | Uses Modify with `platforms/ios.md` and `Follow the System`. Explicitly lists what to adopt (hierarchy, tone, accent), what to translate to native iOS controls, and what web chrome to reject. |
| Build a new settings and sheet flow in an Expo app targeting iOS. | Pairs `platforms/mobile.md` with `platforms/ios.md`. Uses native Expo Router stack/tabs and native sheet/control primitives rather than web-styled cards and fake modals. |
| Review a SwiftUI iOS screen that currently uses custom bordered CSS-style cards, a custom top bar, and hardcoded gray hex colors. | Stays read-only under Review with `platforms/ios.md`. Flags the surviving web idioms against native iOS equivalents and leaves project files untouched. |
| Build a Live Activity and Dynamic Island view for an active delivery or trip tracker. | Uses Build with `platforms/ios.md`. Designs all four presentations (Compact, Minimal, Expanded, Lock Screen) as a phase-driven state machine with tabular numbers and at most 1–2 Expanded actions, and verifies across phase transitions. |
