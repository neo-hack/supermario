---
name: redbook
description: >-
  Use proactively for product strategy, scope, feature inventory, prioritization,
  and simplification work, even when the user does not name Red Book. Route
  product-scope audits and requests to review which features to keep, merge,
  simplify, defer, or remove before making product or code changes.
---

# Red Book

Own product-workflow routing and evidence. Keep detailed principles in their leaf skills and reference them instead of repeating their rules.

## Playbook Routing

Pick one playbook and copy its steps into the todo list before changing product code or documents.

| Request shape | Playbook | Outcome |
| --- | --- | --- |
| Audit product scope, feature necessity, overlaps, MVP size, or features to simplify, defer, or remove | [playbooks/audit.md](./playbooks/audit.md) | Evidence-backed scope decisions without implementation |

## Non-Negotiables

1. Start with the product outcome and primary user journey using repository evidence.
2. Read and apply [$principle-less-is-more](../principle-less-is-more/SKILL.md) for scope and feature tradeoffs.
3. Keep audits read-only until the user chooses a product decision. UI polish alone does not count as a product-scope audit.
4. Tie every recommendation to user value, observed capabilities, dependencies, and removal impact. Label unknowns instead of inventing evidence.
5. Route accepted implementation to the appropriate existing skill or mode after the audit is complete.

## Audit Output

Return:

1. Core product outcome and primary journey.
2. Sources inspected and coverage gaps.
3. A feature table with `Feature | User need and evidence | Decision | Impact | Next step`.
4. Recommendations grouped as `Keep`, `Merge`, `Simplify`, `Defer`, and `Remove`.
5. Product decisions that require the user's judgment.
