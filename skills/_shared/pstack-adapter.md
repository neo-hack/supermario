# Using pstack guidance

Use the guide named in the calling step. Read it once when that decision comes up. Reuse evidence the caller already collected. Keep the caller's tools, output format, and stopping point.

## Find the guide

Resolve a name such as `why` to `why/SKILL.md`. Use a path ending in `.md` as given. Both are relative to the selected `skills/` directory.

Use the caller's preflight result first. A path identifies the guide or its installation. `native` means use the local method. Without a result for this method, check in order.

1. If `PSTACK_ROOT` is set, use only `$PSTACK_ROOT/skills/`.
2. Otherwise check the caller's sibling `skills/` directory (the parent directory of the calling skill). If it contains `poteto-mode/SKILL.md`, stay with that installation. Never fill gaps from another version.
3. Otherwise try `~/.agents/skills/`. If it contains `poteto-mode/SKILL.md`, stay with that installation. Never fill gaps from another version.
4. With no installation pinned, use the host's active pstack guides. Ignore stale plugin caches and copies in the project under review.

For a shared name such as `in-your-own-words`, read the file directly in the chosen pstack installation. If `poteto-mode` is a symlink, look beside its resolved directory. A copy that points back to this adapter is still Mario. Never invoke the caller by name. If no distinct pstack file can be identified, use the local instructions.

## Host compatibility

Read the selected guide and only the references needed for the question. Resolve them beside that guide. Apply the requested step within the caller's scope and permissions. Skip unrelated setup, delivery, and follow-up steps.

| If the guide assumes | Adaptation |
|---|---|
| A specific model, provider, cloud worker or tool | Keep the host's settings. A guide alone cannot authorize switching providers or uploading a checkout. |
| A `Task` worker or `swarm` | Use host workers only when permitted. Workers handle their own slice without delegating again. Otherwise run checks sequentially and flag any missing independent review. |
| History or connected sources | Use supplied context first. Limit access to authorized sources and the requested topic. Keep private transcripts out of reports. |
| Edits, publishing or merging | Follow the caller's authorization. In read-only mode return findings or a proposal. |

If a guide, reference or compatible tool is missing, use the caller's local method. Report any missing proof. A failed check stays failed.
