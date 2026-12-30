# Successive Refinement

Pick one issue in the requested scope. Start with names and local control flow. For structural decisions, use the matching guide.

| Decision | pstack guide | Local check |
| --- | --- | --- |
| Extract or inline a helper? | [`principle-minimize-reader-load`](pstack-adapter.md) | Prefer the version where the reader follows fewer calls and tracks less mutable state. |
| Share an abstraction? | [`principle-laziness-protocol`](pstack-adapter.md) | Extract only if the same rule must change in both places. Leave coincidental similarity alone. |

Skip abstractions that serve only a possible future need. Verify the pass and reread the diff. Stop when another change would only reshuffle the code.
