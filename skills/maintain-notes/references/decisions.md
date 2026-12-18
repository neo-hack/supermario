# decisions.md

Implementation choices that look wrong, odd, or unfinished but are deliberate. The reader is someone about to "fix" the code. The entry stops them, or tells them what must stay true if they go ahead.

## What Belongs

- A workaround for an external limit: a library bug, a platform quirk, an API contract.
- A simpler or slower approach chosen on purpose, with the reason the obvious alternative was rejected.
- A rule the code relies on that no type, test, or lint enforces.

## What Does Not

- Stable system boundaries and responsibilities. Those go in `ARCHITECTURE.md` through `maintain-docs`.
- The story of how the decision was reached. Keep the reason and drop the narrative.
- A decision whose code is gone. Delete the entry.
- Anything a test or lint rule already enforces and explains. Point at the test in the code, not in a note.

## Entry Template

```markdown
## <The rule, stated as an instruction>

- **Rule:** <What must stay true, in one or two sentences.>
- **Why:** <The constraint or failure that forces it. Name the alternative that was rejected and what went wrong with it.>
- **Where:** `<path>` (`<symbol>`)
```

Rules for entries:

- The heading is the rule itself, so a reader scanning headings learns the rules.
- **Where** names files and symbols, not line numbers. Line numbers go stale on the next edit.
- Every path and symbol must exist when the entry is written.
- Each field is at most two sentences. If an entry needs more, the detail belongs in a code comment beside the code.
- No status, date, author, or tags.

## Good

```markdown
## Keep the system prompt byte-identical across turns

- **Rule:** `messages[0]` never changes within a conversation. Per-turn scope, source lists, and mentions go into the user message's `<context>` block.
- **Why:** The provider caches on the prompt prefix. Putting the source list in the system prompt broke the cache on every scope change and tripled input cost.
- **Where:** `src-tauri/src/ai/agent/prompt.rs` (`build_system_prompt`), `src-tauri/src/ai/agent/context.rs` (`render_context`)
```

It states the rule, gives a reason a reader can weigh, and points at code that can be checked.

## Bad

```markdown
## Prompt cache

Status: resolved (2026-11-22)

We investigated prompt caching in November. After trying three approaches we
settled on the static system prompt. See the PR for details. This is now done.
```

It has a status to maintain, tells the history, never states the rule, and names no code. A reader cannot tell what they must not change.

## Converting a Resolved Note

A resolved follow-up often hides a decision. Ask of each resolved note: would someone reading the code today want to undo this? If yes, keep only the rule, the reason, and the location, and drop the investigation. If no, delete the note.
