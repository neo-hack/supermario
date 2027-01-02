# Mobile

Use this guide for touch-first mobile web, PWAs, Expo, and React Native within the selected playbook, including during read-only reviews. For native iOS apps (SwiftUI and UIKit), use [iOS](./ios.md). For Expo or React Native apps targeting iOS, pair this guide with [iOS](./ios.md) for iOS navigation, sheets, controls, and HTML-prototype-to-native translation.

- **Controls.** Check project primitives and platform constraints. Consult `pick-ui-library` for Web and Expo; for Expo iOS surfaces, prefer native navigation stacks, tabs, sheets, and system icons over web-styled boxes.
- **Touch.** Use `mobile-native` for mobile web and the platform's conventions for native controls. Check reachability, safe areas, and keyboard overlap.
- **Gestures.** Use `gestures` for drawers, sheets, and drags. Replay completion, interruption, cancellation, and conflicts with scrolling. Use `animate-expo` for Expo motion where relevant.
- **Prototypes and promotion.** When exploring directions with an HTML `prototype` for an Expo or React Native app, shape each variant around mobile native navigation and touch ergonomics, and translate the chosen direction into native stack/sheet/control primitives during implementation rather than copying HTML/CSS verbatim.
- **Verification.** Replay the flow on the matching viewport, simulator, or device. Use `improve-animations` for performance checks on affected motion.

Report what you verified on physical hardware and which checks still require it.
