# Native macOS

Use this guide for the native parts of the selected task. Use `macos-design` when available for Mac layout, window chrome, and visual conventions. Keep motion decisions with the motion specialists. Use the project's native controls and conventions when a guide is missing.

## Identify the interaction

Start with what the user is doing on each surface. One app can have all three roles. Trace the handoff when a launcher opens a document or a preview opens an editor.

| Role | User's goal | What to preserve |
| --- | --- | --- |
| Workspace | Work on a document, list, or selection over time | The current document, selection, scroll position, and unfinished edits |
| Launcher | Invoke a command from the keyboard or menu bar, often while another app is active | The original insertion point on cancel and the intended destination on success |
| Overlay | Inspect, drag, or keep a result in view while continuing another task | Access to the underlying work and control over how long the result stays visible |

Trace one path from the starting app, window, screen, and selection through the action to the next click or keystroke. Identify the owning SwiftUI scene, AppKit window, or native host. Use only the roles and capabilities the product needs.

## Design decisions

Use the product's conventions first. For an open decision, recommend one behavior and explain which task it protects. Treat the linked products as examples.

- **Visual hierarchy.** Identify what should remain prominent on this surface, such as [workspace content](https://linear.app/changelog/2026-03-12-ui-refresh), the launcher's current target, or the work beneath an overlay.
- **Keyboard interaction.** Distinguish the highlighted item, the [selected items](https://linear.app/docs/creating-issues), and the focused editor. Decide what Return acts on and what Escape dismisses at each depth. Make secondary commands discoverable without adding a step to the primary action, as in [Raycast's Action Panel](https://manual.raycast.com/action-panel).
- **Context preservation.** Specify what survives completion, cancellation, and interruption. Protect unsaved work. Decide separately where input goes after dismissal and whether a query or selection returns on reopening. Follow the app's preferences for both.
- **Window lifecycle.** Decide visibility, keyboard ownership, and pointer handling independently. An [app inspector](https://developer.apple.com/design/human-interface-guidelines/panels) normally hides on deactivation. A user-pinned reference can stay above other apps and allow clicks through when locked, as in [CleanShot X](https://cleanshot.com/features). Define when a temporary result expires and how to dismiss it.

## Native verification

Use disposable data in the running Mac app. Record the deployment target, tested macOS version, and relevant settings. For a full review, cover all five areas across the supported roles. For a focused change, test the affected path and adjacent states that share its behavior. Skip features the app doesn't offer.

### 1. Window hierarchy

Check [window](https://developer.apple.com/design/human-interface-guidelines/windows) ownership, stacking, and modality across app switches. A document [sheet](https://developer.apple.com/design/human-interface-guidelines/sheets) should block only its parent. Resize to the minimum, check title-bar controls and drag regions, then minimize and restore where supported.

For a launcher, compare clicking outside with opening its own confirmation dialog. Cancel the dialog and verify that the pending action and query survive. For an overlay, place a harmless control underneath. Repeat the same click before and after pinning, locking, and hiding. Confirm that click-through mode and hidden overlays let the control respond. Test completed and cancelled drags for lost or duplicate results.

### 2. System materials

Inspect sidebars, controls, and content in Light and Dark appearances, active and inactive, over busy backgrounds. Check Reduce Transparency, Increase Contrast, and fallbacks on supported older systems. Verify that [system materials](https://developer.apple.com/design/human-interface-guidelines/materials) and semantic colors keep content, selection, and focus distinguishable.

### 3. Keyboard focus

Track the main window, key window, and first responder. A panel can become key while a document stays main. Check visible [focus](https://developer.apple.com/design/human-interface-guidelines/focus-and-selection), Tab and Shift-Tab order, arrow navigation, Return, and Escape with keyboard navigation enabled.

Invoke a launcher from a text field in another app. Try backing out of a submenu, cancelling, and opening a destination. Check where the next keystroke lands each time. Repeat after switching windows and dismissing a sheet. Confirm that a passive overlay leaves typing uninterrupted.

### 4. Menus and commands

Check [menu bar](https://developer.apple.com/design/human-interface-guidelines/the-menu-bar) placement, labels, shortcuts, and conflicts, including Close (⌘W), Quit (⌘Q), and Settings (⌘,). Compare equivalent menu, keyboard, toolbar, and contextual commands from the same starting state.

In a workspace, test no selection, one item, and multiple items. Switch to a second window with different content, focus a text field, then close the documents. Check enabled states and checkmarks each time. Verify that shortcuts cannot invoke disabled commands or act on a stale selection. In a launcher, compare the primary shortcut with the corresponding action in the menu.

### 5. Multiple displays and Spaces

Put the active window on display A and the pointer on B. Invoke the surface and verify its intended anchor, such as the pointer, active window, menu bar item, or preferred screen. [Placement and reopening](https://manual.raycast.com/settings) can follow separate preferences. Close and reopen to check both.

Test screen edges, mixed backing scales, Spaces, full screen, and restoration after a display becomes unavailable. Check sharpness and reachable controls. For custom placement, use the destination screen's current [visible frame](https://developer.apple.com/documentation/appkit/nsscreen/visibleframe) in points, accounting for nonzero origins, the Dock, and the menu bar.

## Evidence

Give the role, starting state, action, and expected and observed outcome. Use screenshots for appearance and interaction traces or UI tests for input and command routing. Distinguish failures, untested configurations, and inapplicable features. A single display leaves cross-display behavior unverified.
