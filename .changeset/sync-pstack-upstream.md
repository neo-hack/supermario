---
"supermario": minor
---

Vendor `backnotprop/pstack` in `vendor/pstack` and add `scripts/sync-pstack.mjs`
with three-way baseline tracking (`docs/pstack/baseline.json`) and an agent sync
guide (`docs/pstack/SYNC.md`). Sync 59 upstream pstack skills into `skills/`
while preserving `skills/in-your-own-words`, and prefer bundled sibling pstack
skills over global installs in `skills/_shared/pstack-adapter.md` and
`agent-ready` preflight.
