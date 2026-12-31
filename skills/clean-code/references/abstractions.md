# Abstractions

Test a proposed abstraction against a concrete change to the rule.

| Question | Optional pstack guide | Local check |
| --- | --- | --- |
| Does this helper make the decision easier to follow? | [`principle-minimize-reader-load`](pstack-adapter.md) | Trace how many calls and pieces of mutable state a reader must follow to understand the result. |
| Are these two copies of one decision? | [`principle-laziness-protocol`](pstack-adapter.md) | If the rule changed tomorrow, would both sites have to change for the same reason? |

For example, two checks for a refund deadline can drift if one path changes. An unrelated cache lifetime with the same numeric value can evolve independently.
