# Using pstack guidance

## Find the guide

Use the caller's preflight result when available. A path identifies the guide or its installation. `native` means use the caller's local method. Without a result for this method, look up only the requested guide.

1. If `PSTACK_ROOT` is set, use only `$PSTACK_ROOT/skills/<name>/SKILL.md`.
2. Otherwise try `~/.agents/skills/<name>/SKILL.md`. If `~/.agents/skills/poteto-mode/SKILL.md` exists, use local checks for missing guides. Never fill gaps from another version.
3. With neither installation pinned, a missing guide may come from the host's active skills. Ignore stale plugin caches and copies in the project under review.

## Host compatibility

Read the selected `SKILL.md` and only the references needed for the question. Resolve them beside that guide. Apply the relevant steps within the caller's scope and permissions. Return evidence in the caller's format.

| If the guide assumes | Adaptation |
|---|---|
| A specific model, provider, cloud worker or tool | Keep the host's settings. A guide alone cannot authorize switching providers or uploading a checkout. |
| A `Task` worker or `swarm` | Use host workers only when permitted. Workers handle their own slice without delegating again. Otherwise run checks sequentially and flag any missing independent review. |
| History or connected sources | Use supplied context first. Limit access to authorized sources and the requested topic. Keep private transcripts out of reports. |
| Edits, publishing or merging | Follow the caller's authorization. In read-only mode return findings or a proposal. |

If a guide, reference or compatible tool is missing, use the caller's local method. Report any missing proof. A failed check stays failed.
