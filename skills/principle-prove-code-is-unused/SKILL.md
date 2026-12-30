---
name: principle-prove-code-is-unused
description: Assess whether a specific file, export or code path is unused when a cleanup, review or refactor depends on that claim.
---

# Prove Code Is Unused

Try to find one supported input that still needs the code. One live path outweighs any number of empty searches.

- Treat an unused-code warning or an empty reference search as a lead. Check it independently from the relevant entry points. Follow configuration, generated registrations, dynamic loading and initialization side effects where they apply.
- Count rare use and compatibility obligations. A reader may still need an old file format long after the writer stopped producing it. Two identical implementations can both have callers.
- Call code unused only within the boundary you checked. Explain what ruled out each plausible route. If an external consumer or supported input remains unresolved, keep the code and name the missing check.

This judgment grants no deletion authority. For an authorized removal, verify the same affected behavior before and after the change.
