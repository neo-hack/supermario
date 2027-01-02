# Native iOS

Use this guide for native iOS apps (SwiftUI and UIKit) and the iOS native surfaces of a cross-platform app. Apply [Follow the System](../references/follow-the-system.md): the app should feel native to the user's current iOS release, not like a web app placed inside a phone viewport. Keep motion decisions with the motion specialists, and use `write-swift` for Swift language patterns. Note that `apple-design` translates WWDC fluid-motion physics for the web — take its motion principles, never its CSS or DOM surface patterns.

## iOS architecture and idioms

Use the project's existing native primitives first. Treat linked products as examples of judgment, not surface templates.

- **Navigation, tabs, and search.** Use `NavigationStack` / `UINavigationController` with native large-to-inline titles (and optional trailing circular account avatar on root tabs), system back buttons, and edge-swipe back. Use [tab bars](https://developer.apple.com/design/human-interface-guidelines/tab-bars) (`TabView`) for top-level destinations — not web top navbars, hamburger drawers, or breadcrumb strips. For [search](https://developer.apple.com/design/human-interface-guidelines/searching) in tab-based apps on current iOS, use a dedicated search tab role (`Tab(role: .search)`), which sits in the thumb zone and morphs into a bottom-anchored search field as in the [App Store](https://www.apple.com/app-store/). For dense reading or discovery feeds, let chrome minimize on downward scroll (`.tabBarMinimizeBehavior`) and expand immediately on upward scroll, as in [X](https://apps.apple.com/app/id333903271) and the [App Store](https://www.apple.com/app-store/).
- **Chrome and materials.** Place actions in [toolbars](https://developer.apple.com/design/human-interface-guidelines/toolbars) and floating navigation controls using system [materials](https://developer.apple.com/design/human-interface-guidelines/materials) (`Material` / Liquid Glass where the deployment target supports it) so content scrolls beneath translucent chrome without solid header strips or divider lines. Keep Liquid Glass strictly on floating navigation and control layers — never on underlying content rows, cards, or charts. For full-bleed media or artwork, let content extend behind the status bar and Dynamic Island with floating translucent circular controls over subtle legibility scrims.
- **Modality and spatial transitions.** Keep the primary screen calm around one focal metric, stream, or shelf, and move secondary analytics, detail editors, and focused flows into [sheets](https://developer.apple.com/design/human-interface-guidelines/sheets) (`.sheet` with explicit detents, centered title, circular dismiss, and segmented scope/range controls, as in [Percento](https://www.percento.app/)). When opening an editorial card or media item into a detail view, prefer source-anchored zoom transitions (`navigationTransition(.zoom)` / `preferredTransition = .zoom`, as in the [App Store](https://www.apple.com/app-store/) Today tab) that reverse smoothly back to the originating frame. Use [menus](https://developer.apple.com/design/human-interface-guidelines/menus) (`Menu`, `.contextMenu`), `.confirmationDialog`, and `.alert` instead of custom web modals, dropdowns, or hover popovers.
- **Match container style to the app's content archetype.** Choose the right [list](https://developer.apple.com/design/human-interface-guidelines/lists-and-tables) and shelf structure instead of wrapping everything in web-style 1px bordered cards with drop shadows:
  - *Structured records and tools* (like [Percento](https://www.percento.app/)): borderless continuous-corner grouped surfaces separated by subtle semantic surface contrast (white over soft grouped canvas in Light mode; elevated dark cells over true dark grouped canvas in Dark mode), with scannable two-column rows (title and muted subtitle left; right-aligned tabular figures and muted metadata right).
  - *High-frequency feeds and timelines* (like [X](https://apps.apple.com/app/id333903271)): full-bleed rows separated by subtle `0.5pt` hairlines with a consistent leading avatar rail and quiet inline icon-and-count action bars. Reserve rounded inset containers strictly for nested or quoted objects and embedded media so stream vs. embedded hierarchy reads at a glance.
  - *Editorial discovery, catalogs, and product pages* (like the [App Store](https://www.apple.com/app-store/)): large artwork hero cards with bottom gradient scrims, quiet eyebrows, bold titles, and a single capsule CTA; horizontally paging shelves where the next item peeks at the trailing edge to signal scrollability (grouping compact lists into 3-row horizontal columns instead of endless vertical stacks); and product/detail pages with a compact identity header, a horizontal hairline-divided metadata rail, and edge-peeking preview galleries rather than boxed KPI tiles.
- **Spatial continuity and thumb-zone creation.** Rather than stacking KPI boxes, charts, and pill filter bars above a list like a web dashboard, give secondary views their own space via a sheet or direct-manipulation gesture (such as [Percento](https://www.percento.app/)'s edge-peeking proportional bar that swipes open into full distribution) and prefer plain-language summaries over KPI grids. Anchor high-frequency search, creation, and chat inputs in the bottom thumb zone above the home indicator (such as [X](https://apps.apple.com/app/id333903271)'s bottom-anchored composer and thumb-reachable compose trigger with quick-action long press).
- **Typography, color, and ergonomics.** Use semantic [typography](https://developer.apple.com/design/human-interface-guidelines/typography) and Dynamic Type (`Font.title`, `.headline`, `.body`, `.footnote`, `.monospacedDigit()` for tabular numbers) instead of fixed pixel sizes, and semantic system colors (`.primary`, `.secondary`, `.systemBackground`, `.secondarySystemGroupedBackground`) so Light, Dark, and Increase Contrast work automatically. Reserve brand and category color for meaningful data encoding or primary capsule CTAs rather than chrome. Follow iOS [layout](https://developer.apple.com/design/human-interface-guidelines/layout) ergonomics: keep primary actions in the thumb zone, hit targets at least 44×44 pt, and respect safe areas, Dynamic Island, home indicator, and keyboard avoidance.
- **Feedback.** Pair direct manipulation with native springs and [haptics](https://developer.apple.com/design/human-interface-guidelines/playing-haptics) (`sensoryFeedback` / `UIImpactFeedbackGenerator`) on the causal frame — never hover-dependent affordances or web toast stacks where an inline state or native control fits.
- **Live Activities and Dynamic Island.** Reserve [Live Activities](https://developer.apple.com/design/human-interface-guidelines/live-activities) strictly for time-bounded, changing events (never permanent shortcuts or promotions). Model the activity as a phase state machine that surfaces only the 1–2 most urgent values for the current phase (as in [Flighty](https://flighty.com/)). Design all four presentations together — Compact (leading and trailing glanceable signals flanking the sensor cutout), Minimal (single icon or progress ring), Expanded (structured around the cutout with at most 1–2 high-certainty App Intent controls), and Lock Screen — using `.monospacedDigit()` and color coding so values read in under a second without shifting layout.

## HTML prototypes for iOS

HTML prototypes (via `prototype`) are allowed for fast multi-variant exploration, provided they speak iOS architecture and never act as a 1:1 visual spec for production code:

- **Frame as an iPhone, not a web page.** Constrain each variant to a realistic iPhone viewport (such as 390×844 or 393×852) with status bar / Dynamic Island, safe-area insets, and home indicator accounted for. Keep the prototype picker chrome outside the phone stage or at `data-position="top"` so it never collides with a bottom tab bar, search pill, composer, toolbar, or sheet.
- **Prototype iOS structure, not web layouts.** Organize each variant around iOS navigation chrome (large or inline nav bar, floating circular controls, bottom tab bar + search role, sheets with detents, borderless grouped surfaces, full-bleed hairline feeds, or edge-peeking horizontal shelves, SF Symbol proportions) rather than web headers, 1px bordered CSS cards, web dropdowns, or desktop density.
- **State the HTML boundary.** Note what the prototype settles (information hierarchy, screen flow, density, visual tone, copy) and what only native rendering settles (exact system materials/Liquid Glass, source-driven zoom transitions, SF Symbols optical sizing, Dynamic Type scaling, sheet physics, haptics, and keyboard behavior).

## Promoting a prototype or web reference to iOS

When promoting a chosen HTML prototype or adapting a web reference into SwiftUI, UIKit, or native iOS views in Expo, **translate intent, never DOM or CSS**. Before writing views, map each prototype or reference element to its native iOS equivalent and drop web artifacts:

| Prototype or web pattern | Native iOS translation |
| --- | --- |
| Custom top bar, breadcrumb, or web navbar | `NavigationStack` with `.navigationTitle`, `.toolbar`, floating chrome, and edge-swipe back |
| Top web search bar crowding the header | `Tab(role: .search)` bottom-morphing search or native `.searchable` |
| Boxed cards with 1px borders, drop shadows, or pill tags | Borderless `.insetGrouped` semantic surfaces (tools), full-bleed hairline rows with inset boxes only for nested items (feeds), or artwork hero cards and edge-peeking shelves (discovery) |
| Stacked KPI tiles and cramped inline filter bars | One focal hero metric, plain-language summary, or horizontal hairline-divided metadata rail; secondary analytics in a `.sheet` or swipe-to-reveal view; single quiet `Menu` for sort/filter |
| Custom dropdown, popover, or web modal | `Menu`, `.contextMenu`, `.confirmationDialog`, `.sheet` with detents, or `navigationTransition(.zoom)` from the source card |
| Custom HTML buttons, switches, or tab strips | Native `Button` styles (including capsule primary CTAs), `Toggle`, `Picker(.segmented)`, `TabView`, and SF Symbols |
| Top-of-page compose form or desktop toolbar | Bottom thumb-zone composer or floating compose trigger above the home indicator |
| Fixed `px` type, hardcoded hex grays, hover states | Semantic text styles (Dynamic Type + `.monospacedDigit()`), semantic system colors, press/focus states, and haptics |
| Web toast stack or sticky banner | Inline state, native confirmation, or a minimal non-blocking overlay only when needed |

Express brand character through artwork and illustration, data color encoding, intentional display type, motion rhythm, and bespoke interaction strictly where the core mental model earns it (like a domain-specific keypad or proportional chart) — not by rebuilding system chrome inside custom boxes.

## Native verification

Inspect every affected state on a native iOS preview, Simulator, or physical device. Record the deployment target, tested iOS version, and relevant accessibility settings. A clean build or HTML prototype cannot prove native rendering.

### 1. Navigation, search, and transitions

Test push and pop transitions, interactive edge-swipe back, large-to-inline title collapse, tab switching, bottom search morph (`.search` role or `.searchable`), scroll-linked chrome minimization, source-anchored zoom transitions, and `.sheet` detents (drag, dismiss, and keyboard presentation inside a sheet).

### 2. Safe areas and ergonomics

Check Dynamic Island or notch clearance, home indicator clearance, full-bleed media edge handling, horizontal shelf edge-peeking alignment, keyboard avoidance on bottom composers and search, content scrolling beneath translucent bars, and minimum 44×44 pt hit targets for primary and toolbar controls. When the app includes a Live Activity, check Compact, Minimal, Expanded, and Lock Screen presentations across phase transitions without clipping or number jitter.

### 3. Appearance and accessibility

Inspect Light and Dark appearances, larger Dynamic Type sizes (including accessibility sizes where layouts wrap), Reduce Transparency, Increase Contrast, and Reduce Motion.

### 4. Native idioms audit

Compare the rendered native screens against the translation table above. Flag any surviving web-style borders, card-wrapped feed streams, top-heavy web search/filter bars, opaque header strips, fake modals, hardcoded colors, or non-native controls that belong on system primitives.

### 5. Hardware-only checks

When only Simulator or previews were run, flag haptics, ProMotion frame pacing, real touch latency, and one-handed thumb reachability as still requiring a physical device.
