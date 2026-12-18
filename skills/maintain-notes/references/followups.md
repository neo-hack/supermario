# followups.md

Small to-dos and known gaps that still hold in the code today. The reader is someone working nearby who can fix one in passing, or someone who hits the gap and wants to know it is known.

## What Belongs

- A known defect or rough edge that was deliberately left for later.
- A duplicated or dead piece of code that is safe to clean up.
- A missing test, guard, or error message.

## What Does Not

- Work with an owner and a date. That is an issue or a plan.
- Anything fixed, built, or removed. Delete it. Do not tick it off.
- Multi-week efforts with open design questions. Those go in `directions.md`.
- Validation steps, thresholds, and phased rollout plans that will be stale in a month. Keep those in an issue, and never in `PRODUCT.md`.

## Entry Template

```markdown
## <The gap, in one line>

- **Gap:** <What is wrong or missing today, described as behavior someone can observe.>
- **Where:** `<path>` (`<symbol>`)
- **Gone when:** <A condition that can be checked in the code.>
```

Add one optional line, `- **Sketch:** <the intended fix>`, only when the fix is not obvious from the gap.

Rules for entries:

- **Gap** describes the present, not the day the note was filed. Write "the picker resets to English", not "we noticed the picker reset".
- **Gone when** is what makes the next cleanup cheap. Write a condition a reader can test with a search or by reading one function, such as "`TranslateToggle` reads its default from the settings store". When the condition is true, the entry is deleted.
- One gap per entry. Merge entries that would be fixed by the same change.
- Each field is at most two sentences.
- No status, priority, date, author, or tags. No checkboxes.

## Good

```markdown
## Translate language resets on every article

- **Gap:** The language picker starts at English for each new article because the choice lives only in component state.
- **Where:** `src/components/reader/TranslateToggle.tsx` (`TranslateToggle`)
- **Gone when:** `TranslateToggle` reads and writes its language through the settings store.
```

Anyone can confirm the gap by reading one component, and anyone can tell when to delete the entry.

## Bad

```markdown
## Translate polish

- [x] Viewport-based translation
- [ ] Default locale
- [ ] Maybe look at caching?

status: open, not yet planned
```

It mixes done and open items, names no code, carries a status that will not be updated, and includes an idea nobody decided on. Delete the ticked item, turn the real gap into an entry, and drop the idea or move it to `directions.md`.
