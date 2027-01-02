# Playbook: Audit Product Scope

Use for product-level review of which features belong in a release or product. Produce decisions and evidence only. Do not change code or documents during the audit.

Copy these steps into the todo list before auditing:

1. **Establish product truth.** Read `PRODUCT.md`, `FEATURES.md` when present, the README, and relevant implementation and configuration. Distinguish shipped, planned, and inferred capabilities.
2. **Name the core outcome and primary journey.** Identify the user result that defines the product's scope before assessing individual features.
3. **Inventory the scope.** For each current or proposed feature, record its user need, available evidence, product stage, dependencies, and unknowns.
4. **Apply the principle.** Read [$principle-less-is-more](../../principle-less-is-more/SKILL.md) and classify each feature as `Keep`, `Merge`, `Simplify`, `Defer`, or `Remove`. Base the decision on user value and the primary journey rather than visual redundancy alone.
5. **Evaluate removal impact.** Check added user steps, broken contracts, data or migration needs, privacy implications, dependencies, and test coverage. Mark impacts that cannot be verified.
6. **Present decisions before implementation.** Summarize the audit and ask the user to settle genuine product tradeoffs. Route accepted changes to the appropriate implementation skill or mode.

**Reply:** follow the parent `SKILL.md` Audit Output format. State that no implementation changed and name any evidence gaps.
