# Research a direction or pattern

Stay read-only. This phase settles what to build and how it should work before UI edits, combining visual direction from `design-inspiration` with interaction evidence from `ui-research`. It never grants edit permission; when implementation follows, switch to Build, Redesign, or Modify and keep that playbook's selection steps.

## Choose the lens

Read the project first: `PRODUCT.md`, `DESIGN.md`, the current UI, tokens, and constraints. Rewrite the request as the decision it must settle.

| Question | Lens |
| --- | --- |
| What should it look like? Visual direction, layout, type, color, launch or social post style | `design-inspiration` |
| How should it work? States, input, focus, motion, copy, ranking, edge cases | `ui-research` |
| Both, before a new surface or redesign | Both: visual direction first, behavior second |

Skip a lens when the user supplied an exact direction for it. Do not produce a moodboard when the question is only about behavior.

## 1. Gather visual direction with `design-inspiration`

Use `design-inspiration` when the look or format is open. It searches recent.design and posts.design, inspects the actual work, and returns one direction with 3–5 references and Take / Apply / Leave notes. View posters, carousel slides, and video frames; do not judge from titles or descriptions alone. Use recent.design for product and visual craft, and posts.design for launches, social posts, OG images, and X headers.

If `design-inspiration` is unavailable, do the same research from public galleries and label the evidence.

## 2. Gather interaction evidence with `ui-research`

Use `ui-research` when behavior is unfamiliar or contested. Pick 4–6 references across direct products, one cross-domain example, one open-source implementation, and the accessibility or platform guideline. Inspect before and after, states, input, motion, words, and what is missing. Record how each finding is known — measured, read in source, documented, or seen in a screenshot — and link every source.

If `ui-research` is unavailable, hold the same evidence standard using the host's browser, source code, docs, and platform guides. Never create an account, pay, or submit a form; when a product is gated, use its docs or mark it "couldn't check."

## 3. Reconcile into one recommendation

Combine both lenses against the project's constraints. When they pull apart, say which constraint decides. Lead with one buildable direction: behavior, values, copy, visual moves, and what to skip. If only trying it can settle a choice, say the next step is a prototype.

Cover what changes the build: the visual direction, the interaction findings, conventions to keep, the split or outlier that matters, what not to borrow, and what could not be checked.

## 4. Report and stop

Leave the project unchanged. Use the combined format below and omit empty sections. When implementation is authorized, continue with the matching playbook: Build for a new surface, Redesign for a new visual system, Modify for adapting a reference.

```markdown
## Recommendation
<Two to four sentences: what to build and why.>

## Visual direction
<Direction name, two or three sentences, and 3–5 references with Take / Apply / Leave.>

## Interaction findings
| Finding | Who does it | How I know | For us |
| --- | --- | --- | --- |

## Skip
<What looks good in the references but does not fit here, with the reason.>

## Couldn't check
<Anything not seen directly. Omit when empty.>

## Next step
<Prototype, or the matching build playbook and what it owns.>
```
