---
name: principle-less-is-more
description: "Apply when an interaction or flow has grown several modes, branches, or states for one outcome. Find the single-path version, show it next to the current design, and ask before cutting anything."
disable-model-invocation: true
---

# Less Is More

Complexity enters a flow one reasonable branch at a time. Use this principle to check the path through an interaction. Product scope, visual character, and how much to verify are outside it.

- State the one outcome the flow exists for and trace the shortest path to it.
- Count the modes, branches, and states the design adds beyond that path. Name the need each one serves.
- Propose the version with one primary path, where the rest becomes a default or appears only when the task calls for it.
- Show both versions and ask. What the user asked for or approved stays until they agree to cut it.

Fewer steps outranks fewer elements. When removing an element would cost the user an extra step, keep the element, per `principle-fewest-steps`.

The test: a new user reaches the outcome without choosing a mode, and the user saw the simpler version before the complex one was built.
