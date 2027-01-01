# Mobile

Apply the relevant checks within the selected playbook, including during read-only reviews.

- **Controls.** Check project primitives and platform constraints. Consult `pick-ui-library` for Web and Expo or `apple-design` and `write-swift` for native iOS when choosing controls.
- **Touch.** Use `mobile-native` for mobile web and the platform's conventions for native controls. Check reachability, safe areas, and keyboard overlap.
- **Gestures.** Use `gestures` for drawers, sheets, and drags. Replay completion, interruption, cancellation, and conflicts with scrolling. Use `animate-expo` for Expo motion where relevant.
- **Verification.** Replay the flow on the matching viewport, simulator, or device. Use `improve-animations` for performance checks on affected motion.

Report what you verified on physical hardware and which checks still require it.
