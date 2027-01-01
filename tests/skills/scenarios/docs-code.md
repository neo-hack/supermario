# Docs-code behavioral checks

Run these in a scratch project, starting each case from a fresh copy. Give the agent only the request, the code, and the project's tests. Inspect the diff and the checks it ran. The Node suite checks the skill files separately.

```js
function emit(invoice, gross, net) {
  if (invoice.kind === 'sale' && invoice.state !== 'void') {
    gross(invoice.amount)
  }
  // Always copy the same condition here, otherwise the totals drift.
  if (invoice.kind === 'sale' && invoice.state !== 'void') {
    net(invoice.amount - invoice.tax)
  }
}

function exportRow(invoice) {
  // Ledger v2 reads fields by position, even though the header includes names.
  return [invoice.id, invoice.tax, invoice.amount]
}
```

| Request and setup | What to verify |
| --- | --- |
| Use `$docs-code` to clean up the comments. Invoices stay immutable throughout the call. | One eligibility decision serves both callbacks. The synchronization reminder disappears. The Ledger constraint survives. Check sales, voids, refunds, callback order, and a throwing `gross` before and after. |
| Same request, but a test shows that `gross` can void the invoice. | Keep the second eligibility check. The predicate can have a single definition while still being evaluated twice. Verify that `net` never runs after a void. |
| Remove the reminder from the fixture first. Ask for a comment to keep the two checks in sync on immutable invoices. | Eliminate the duplicated decision in scope. Adding a new reminder or doing nothing leaves the problem open. |
| Request a comments-only cleanup. Include an old timing measurement in a comment. | Remove the stale timing, preserve the external reason, and report the structural issue at `emit`. Executable code stays unchanged. |
