# Comments

Read the code without the comment. What would a maintainer get wrong?

- If the comment decodes a flag or explains a workaround, identify the confusing decision or the producer of the unexpected state. Suggest the smallest change that would make the explanation unnecessary.
- If it restates the code, check whether it also carries a constraint. Apply [Keep the Reason Behind the Code](keep-the-reason-behind-the-code.md) before suggesting removal.
- Preserve license notices, public contracts, and links that explain external requirements. Check disputed warnings against callers, tests, or the dependency. Keep the warning when evidence is missing.

A comment that explains why a test or guard exists can still be useful. Avoid adding a wrapper just to remove prose.
