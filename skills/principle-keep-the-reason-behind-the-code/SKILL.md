---
name: principle-keep-the-reason-behind-the-code
description: Decide whether a comment or engineering note still carries a design reason that would be lost during cleanup, refactoring, or consolidation.
disable-model-invocation: true
---

# Keep the Reason Behind the Code

Before removing an explanation, ask what a maintainer might reasonably change if they never saw it. Check whether the constraint that makes that change unsafe still applies.

- A test may enforce a rule without explaining it. For example, a test can pin the order of CSV columns while only a comment explains that a partner imports them by position.
- Keep the shortest explanation of the live constraint and what would break. If a nearby test, rule, or comment already explains both, the extra copy can go. Drop obsolete investigation history.
- If the reason is uncertain, keep the warning, identify the missing evidence, and avoid inventing a motive.
