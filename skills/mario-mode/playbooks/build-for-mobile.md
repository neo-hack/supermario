# Playbook: Build for Mobile

Official `aiforui.dev/build-for-mobile` flow (Emil Kowalski, updated Dec 25, 2026) under `mario-mode` / `poteto-mode` verification and token rules.

Use when building touch-first UI—drawers, sheets, swipeable cards, mobile web apps that should feel native, or native iOS/Expo gesture surfaces.

Copy these steps into the todo list before editing:

1. **Ground in tokens and platform.** Read `DESIGN.md`, token files, and target platform constraints (Web mobile / Expo / SwiftUI iOS).
2. **`/pick-ui-library` — Pick the right primitive (Web / Expo)** ([`../../pick-ui-library/SKILL.md`](../../pick-ui-library/SKILL.md)). Before hand-rolling drawers, sheets, focus locks, or snap points, pick a proven primitive (e.g., Base UI Drawer on web). On native SwiftUI/iOS, prefer native `.sheet` / `NavigationStack` / system gestures unless custom physics are required.
3. **`/gestures` — Build 1:1 interruptible gestures** ([`../../gestures/SKILL.md`](../../gestures/SKILL.md); use [`../../animate-expo/SKILL.md`](../../animate-expo/SKILL.md) for Expo or [`../../apple-design/SKILL.md`](../../apple-design/SKILL.md) for SwiftUI/iOS). Wire 1:1 finger tracking, snap points, momentum/flick dismissal, boundary rubber-banding, and non-drag child exclusions (e.g., `data-base-ui-swipe-ignore` on web; preserving left-edge back swipe on iOS).
4. **`/mobile-native` — Eliminate mobile tells** ([`../../mobile-native/SKILL.md`](../../mobile-native/SKILL.md)). Fix sticky hovers (`@media (hover: hover)`), zooming inputs, `100dvh`/safe-area/home-indicator collisions, tap highlights, pull-to-refresh interference, and minimum `44×44pt` touch targets.
5. **`/improve-animations performance` — Keep it smooth under load** ([`../../improve-animations/PERFORMANCE.md`](../../improve-animations/PERFORMANCE.md)). Verify drags, sheets, and long lists (e.g., 200+ items) stay inside the frame budget (virtualize heavy lists, animate GPU-only properties, avoid parent CSS-variable recalc storms).
6. **Prove on the real surface & slice commits.** Build, lint, and test interactions on Simulator/mobile viewport; explicitly call out gesture checks that require physical hardware ([`../../principle-prove-it-works/SKILL.md`](../../principle-prove-it-works/SKILL.md)).

**Reply:** follow `SKILL.md` Required Reply Format (`Location | Before | After | Why`, verification labels, and physical-device test callouts).
