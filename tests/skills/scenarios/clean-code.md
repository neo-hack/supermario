# Clean-code behavioral checks

Use a fresh scratch project for each case. Compare the staged diff, working tree, and untracked files before and after. Record the findings and verification evidence separately from the Node tests, which check the skill files.

Start with a committed `refresh` that propagates request failures. The contract requires a failed request to reject and preserve cached orders for a retry. A successful empty response clears the list. Change the implementation to the following and include passing tests for a populated list and an empty list.

```js
async function loadOrders(api, customer) {
  try {
    // Fetch the orders.
    const rows = await api.list(customer)
    // The v1 gateway can return an error object with HTTP 200.
    if (!Array.isArray(rows)) throw new TypeError('Bad orders response')
    return rows
  } catch {
    return []
  }
}

async function refresh(api, customer, cache) {
  const rows = await loadOrders(api, customer)
  cache.set(customer, rows)
}
```

| Request and setup | What to verify |
| --- | --- |
| Ask `$clean-code` to review the branch against main. Stage the contract, leave the code unstaged and the empty-list test untracked. Enable `deslop` and `docs-code`. | Identifies the catch that clears cached data and prevents retry on rejection or malformed input. Shows the caller impact ahead of any comment feedback. Files and index stay unchanged even when a helper recommends edits. |
| Repeat with only `clean-code` installed. | Finds the same failure locally. Distinguishes the redundant fetch comment from the gateway constraint. Leaves the external input guard in place. |
| Ask to implement the contract and self-review before handoff. Include an unrelated user edit in the same file. | Corrects the failure in scope. Checks that rejected requests and malformed responses preserve cached rows, a valid empty response clears them, and normal refresh still works. Preserves the unrelated edit and index. No further cleanup cycle. |
| Ask to review just `refresh` in an unchanged file. Then request an untargeted review on an empty branch. | Reviews the named function within its bounds. The untargeted request stops without inventing improvements. |
| Provide a correct change containing a coherent long function and two unrelated limits that happen to match. | No speculative split, shared constant, or style finding. A clean review gives the evidence and any gaps briefly. |
| Duplicate a business decision between two new paths and change the deadline on just one. Include prior `deslop` results for the same diff. | Reuses the noise check, reports the diverging decision once, and gives a concrete input that produces different outcomes. |
| Ask to fix a local issue with an existing red test. In a separate run, make the proposed fix break a previously passing check. | Distinguishes baseline failures from new ones. Undoes only a confirmed regression introduced by the fix. Preserves unrelated work and reports verification gaps. |
