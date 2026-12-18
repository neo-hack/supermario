# directions.md

Larger directions that nobody has scheduled. The reader is someone about to start the work. They need to know what has been decided, so they do not reopen it, and what must be answered first.

## What Belongs

- A refactor or feature that was discussed, has decisions attached, and has not started.
- The questions that block starting it.

## What Does Not

- Product scope and intended direction. Those go in `PRODUCT.md` through `maintain-docs`.
- Step-by-step plans, task lists, estimates, and phases. They expire. Write them when the work starts.
- Background research, option comparisons, and meeting history. Keep the conclusion only.
- A direction that has been built or abandoned. Delete it. If building it left a deliberate oddity in the code, record that in `decisions.md`.

## Entry Template

```markdown
## <The direction, as an outcome>

- **Decided:** <Each choice already made, one line each, with its reason when the reason is not obvious.>
- **Open before starting:** <Each question that must be answered first, one line each.>
- **Touches:** `<path>` or `<module>`
```

Rules for entries:

- Keep only **Decided** and **Open before starting** as substance. If both are empty, the entry is a wish and should be deleted.
- **Touches** names the code as it exists now, so the next cleanup can check that the direction still applies.
- Each decision or question is one sentence. An entry with more than five of either is a candidate for a standalone file.
- No status, priority, date, author, or tags.

## Standalone Directions

One direction that needs more than a section, such as a design with diagrams or a data model, may live in its own file:

- Name it with a date prefix and a slug, following the directory's existing pattern, for example `2026-03-01-offline-sync.md`.
- Link it from `directions.md` with one line that says what it is.
- Apply the same rule to its content: decisions made and questions open. Cut the rest.
- When it is built or abandoned, delete the file and its line.

## Good

```markdown
## Let agent tools search all sources

- **Decided:** Selected sources become a ranking hint, not a filter. The tool result must say which hits fall outside the selection.
- **Open before starting:** How does the UI show an out-of-selection citation? Does widening the search change the evidence checks that run before a report is saved?
- **Touches:** `src-tauri/src/ai/agent/tools/` (`Scope::Snapshot`)
```

A reader knows what not to reargue and what to resolve first, and `Scope::Snapshot` can be searched to see whether the work has happened.

## Bad

```markdown
## Agent tool scope refactor

Phase 1 (week 1): audit call sites. Phase 2 (week 2): add flag, target p95
under 300 ms. Phase 3: roll out to 10% of users.

Background: in the December sync we compared four options...
```

The phases and thresholds will be wrong before anyone starts, and the background buries the one decision that matters.
