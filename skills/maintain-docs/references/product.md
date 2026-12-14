# Product Reference

`PRODUCT.md` explains the product experience a project is trying to create. It should connect user needs, product goals, scope, flows, interface expectations, and surface quality so future work has a product north star.

This reference adapts the five layers from Jesse James Garrett's *The Elements of User Experience* into writing constraints. Do not write a book summary. Use the layers to make product documentation harder to fake and easier to review.

## Reader Questions

Answer these questions when repository facts, existing docs, visible UI, or user-provided requirements support them:

1. Who is the product for?
2. What user need, job, or context makes it worth existing?
3. What product outcome should the experience create?
4. What is included now, explicitly excluded, and deferred?
5. How does a user move through the main experience?
6. What interface model should stay stable as the product changes?
7. What tone, feedback, visual feel, and state behavior should the product preserve?
8. Which assumptions need validation?

If a fact cannot be verified, mark it as an assumption or say it is unknown. Do not invent personas, business goals, market position, future features, or roadmap promises.

## Maintained Structure

Every `PRODUCT.md` uses these sections, in this order. Each run checks all of them, so the document keeps the same shape across projects and over time.

| Section | Layer | Answers |
| --- | --- | --- |
| Product Intent | Strategy | What the product is and the outcome it should create |
| Users and Jobs | Strategy | Who it's for and what job or context brings them |
| Scope | Scope | What is included, excluded, and deferred, and why |
| Sitemap | Structure | Every place in the product and how the user reaches it |
| Key Flows | Structure | How the user moves through the main tasks |
| Interface Model | Skeleton | Navigation, input, output, feedback, recovery, and the trunk test |
| Surface and Voice | Surface | Tone, visual feel, density, and state feedback |
| Open Questions | All | Decisions, user tests, and usage checks still pending |

Add Experience Principles or Release Baseline only when a source defines them. Keep any other project-specific sections the document already has.

### Maintaining the Structure

On every create, update, or audit:

1. **Find the baseline.** Review user-facing changes since the baseline: routes, screens, commands, settings, and docs. These are the most likely causes of drift. Use the first baseline that works:
   - **Git commit.** The document is tracked and git is available: use the commit that last changed it.
   - **File modification time.** The document is untracked or git is unavailable: list files modified after the document, skipping ignored and build directories (for example `find <dirs> -type f -newer PRODUCT.md`).
   - **No baseline.** The document is new, or its modification time is unreliable (for example after a fresh clone or copy): review every user-facing surface.

   State which baseline you used in the report.
2. **Stop on conflicts.** Before editing, look for conflicts between sources about the product goal, current behavior, or feature status. Follow [Code and Docs](#code-and-docs): never pick a side yourself. In edit mode, list both sides with their evidence and ask the user which is right. Leave the conflicting claims unchanged until they answer. In audit mode, report the conflict without asking.
3. **Check each required section.**
   - Missing: create it in its place in the order above.
   - Present: refresh it against current repository facts. Check that every repository path cited anywhere in the document still exists, not only in the Scope Evidence column. When a file moved, fix the citation. When the behavior is gone, it is a conflict (step 2). Report every missing path.
   - Interface claims: Sitemap rows, Key Flows, and the trunk test describe what the user sees. Report them as live-verified only when observed in the running product; otherwise they are source-checked (see Maintenance Runs in `SKILL.md`).
   - Pending claims: anything marked as an assumption, unknown, to be verified, or to be confirmed follows [Pending Claims](#pending-claims). Check whether each Open Question is still open.
   - No evidence for its content: keep or create the heading, write what is unknown, and add a matching Open Question. Never fill the section with invented claims.
4. **Keep existing order and extra sections.** Insert missing sections in their place. Do not reorder or delete sections the document already has unless the user asks.
5. **Report every section** in the final response:

```markdown
| Section | Status | Basis |
| --- | --- | --- |
| Sitemap | Added | `src/routes/*` |
| Key Flows | Updated | Digest now covers everything since the last digest (`src-tauri/src/commands/digests.rs`) |
| Surface and Voice | Unchanged | `DESIGN.md` |
| Users and Jobs | Unknown | No source names the primary user; added an Open Question |
```

Status values: `Added`, `Updated`, `Unchanged`, `Unknown`. In audit mode, report what each section needs instead of editing.

After the table, report:

```markdown
- Baseline: file modification time (git unavailable); 13 files changed since.
- Missing evidence paths: `src/routes/classic/*` (cited in Scope).
- Conflicts asked: the brief says the goal is a weekly report; the old `PRODUCT.md` says research. Waiting for the user.
- Documented, not built: auto-generated digest since last visit (`docs/v2/user-flows.md`).
- Built, not documented: `/digest?generate=1` starts generation on open (`src/routes/digest.tsx`).
- Pending claims: 2 confirmed by code, 1 confirmed by the user, 1 left as an Open Question.
```

`PRODUCT.md` stays focused on product-experience intent. It links to deeper specs only when those files exist.

## Document Relationships

`PRODUCT.md` is upstream of feature, design, and architecture docs:

```text
PRODUCT.md   -> intent, users, scope boundaries, why
FEATURES.md  -> functional specs, user behavior, states, acceptance
DESIGN.md    -> UI system, visual treatment, components, interaction style
ARCHITECTURE.md -> implementation structure, modules, data flow
```

`PRODUCT.md` may weakly link to `FEATURES.md` for detailed functional behavior, but it should not depend on `FEATURES.md` to define product direction.

`PRODUCT.md` may define a release baseline or milestone strategy when that clarifies product scope. Do not maintain live milestone status, delivery order, owner assignments, or completion tracking here. Put those in `MILESTONES.md`, `ROADMAP.md`, planning docs, or issues.

Prefer:

```markdown
This section defines product boundaries. Detailed page-level behavior and functional specifications belong in [FEATURES.md](./FEATURES.md) when that document exists.
```

Avoid:

```markdown
This product is defined by the feature list in [FEATURES.md](./FEATURES.md).
```

## Evidence Rules

Product claims must come from at least one of these sources:

- User-provided requirements in the current request.
- Existing docs, specs, product notes, roadmap notes, or issue templates.
- README positioning, usage examples, command examples, screenshots, or demo output.
- Routes, screens, components, commands, prompts, examples, tests, or fixtures.
- Configuration that changes user-facing behavior.
- Clearly marked assumptions.

Roadmap notes and milestone notes can support scope decisions, but they do not automatically define product direction. Use them as evidence for a product choice only when the item is tied back to a user need, product objective, or explicit constraint.

### Code and Docs

Code, routes, configuration, tests, and the running interface show what the product does now. Docs show what it is meant to do. When they disagree, either the doc is out of date or the implementation drifted. Only the user can say which.

**Hard rule:** when code and docs, or two docs, conflict about the product goal, current behavior, or a feature's status, do not pick a side. List both sides with their evidence and ask the user to decide. Until they answer, leave the conflicting claims as they are, or record the conflict under Open Questions. In audit mode, report the conflict and do not ask.

Ask like this:

```markdown
Conflict: digest coverage.
- Docs: `docs/v2/user-flows.md` says the digest covers "everything since last seen, not per day."
- Code: `src/routes/digest.tsx` generates only for today's date.
Is the doc out of date, or did the implementation drift?
```

Check for gaps in both directions:

- **Documented, not built.** A doc describes behavior that no route, command, config, or test supports.
- **Built, not documented.** A route, command, setting, or visible control that no doc mentions.

A gap that does not contradict a stated goal, behavior, or status, such as an undocumented route whose purpose is clear, can be filled from evidence without asking. Never fill a gap by inventing intent.

### Pending Claims

Content marked as an assumption, unknown, to be verified, or to be confirmed stays pending until there is evidence.

- Confirm it from code, routes, configuration, tests, the running interface, or the user, then rewrite it as a fact and cite the evidence.
- If none of those settles it, keep it as an Open Question or Unknown. Do not promote it to a fact because it sounds plausible or because an older doc states it.
- If the evidence contradicts it, treat it as a conflict and ask the user.
- In audit mode, list each pending claim and what would settle it, without editing.

Write assumptions explicitly:

```markdown
## Open Questions

- Assumption: The primary user is a maintainer improving project documentation. Repository evidence: the skill reads local project files and edits docs.
- Unknown: There is no verified roadmap source for collaboration features.
```

Separate decisions from things to test with users. A decision needs an owner to choose. A usability question needs someone to watch real use or check usage data, and Krug's advice is that a small test with a few users is enough to find the big problems. Say what would settle each one:

```markdown
## Open Questions

- Decision: Should the digest generate automatically on open? Depends on acceptable daily AI cost.
- Test with users: Do readers find Articles from the left rail without help? Watch three first-time users try to open an unread article.
- Usage data: Are per-topic chats used more than once? Count conversations with two or more user messages in the last 30 days.
```

Avoid unsupported certainty:

```markdown
## Product Intent

This product will become the leading platform for every documentation workflow.
```

## Five-Layer Constraints

Use these layers as review gates. The final document does not need to expose all five layer names as headings, but the thinking must be present or intentionally omitted.

### Strategy

Strategy links user needs to product objectives.

`PRODUCT.md` should say:

- Which user or role matters.
- What job, pain, or context creates demand.
- What product outcome should happen for that user.
- Which repository facts or assumptions support the claim.

Prefer:

```markdown
## Product Intent

This skill helps maintainers turn repository facts into useful documentation without guessing commands, badges, options, or project behavior. The intended outcome is a doc update that a reader can use immediately and that stays honest about unverifiable facts.
```

Avoid:

```markdown
## Product Intent

The product delivers a seamless and delightful documentation experience for everyone.
```

### Scope

Scope is the product's prioritized commitment, not a feature inventory. It separates what the product includes from what it excludes, and it explains why each decision belongs in that status.

`PRODUCT.md` should distinguish:

- Included now.
- Explicitly excluded.
- Deferred or open.

Each scope decision should be justified by:

- The user need it serves.
- The product objective it supports.
- The feasibility, dependency, or constraint that makes it current, deferred, or excluded.

If an item cannot be tied back to strategy fit or feasibility, mark it as open or out of scope instead of listing it as planned.

Use this shape when scope matters:

```markdown
## Scope

| Status | Item | Why It Belongs Here | Evidence |
| --- | --- | --- | --- |
| Included | README, PRODUCT, FEATURES, ARCHITECTURE, CONTRIBUTING, and TUTORIAL guidance | Maintainers need consistent docs that route to the right reference before drafting. | `skills/maintain-docs/SKILL.md` supported documents |
| Excluded | Publishing a documentation website | The product objective is repository-grounded documentation editing, not docs hosting or distribution. | No publishing workflow exists in the repository |
| Deferred | More product research examples | Product guidance would benefit from more examples, but no verified source defines them yet. | No verified source exists yet |

Detailed feature behavior belongs in [FEATURES.md](./FEATURES.md) when that document exists.
```

Do not turn scope into a wishlist, release plan, or milestone tracker. If the repository only proves current behavior, say that. If a future item appears only in a milestone discussion, keep it out of `PRODUCT.md` unless the document can explain the user need, product objective, and constraint behind the decision.

### Structure

Structure explains how the user moves through the experience.

Depending on the project, this can be:

- A task flow.
- A command sequence.
- An information architecture.
- A screen sequence.
- A state lifecycle.
- A document workflow.

Prefer flow descriptions that show dependency between steps:

```markdown
## Key Flow

1. The user asks for a documentation change.
2. The agent identifies the target document.
3. The agent reads the general style reference and matching document reference.
4. The agent scans repository facts before drafting.
5. The agent edits the document and self-checks claims against evidence.
6. The agent reports changed files, references read, verified facts, and checks run.
```

Avoid lists that do not explain movement:

```markdown
## Features

- References.
- Fact scan.
- Final response.
```

#### Sitemap

Flows show one path at a time. A sitemap shows every place at once, which makes duplicate entry points, dead ends, and hidden modes visible. For a single-screen or single-command product, the section is one line that says so.

Build it from the code, not from older docs: the router or route files, screen registries, command definitions, or menu configuration. List one row per place:

```markdown
## Sitemap

| Place | Route or command | How the user gets there | What it's for |
| --- | --- | --- | --- |
| Daily digest | `/digest` | Left rail; opening the app with feeds | Scan what's new since the last digest |
| Article | `/article/$itemId` | Digest citation, Articles list, `J`/`K` | Read one article and ask about it |
| Settings | `/settings` | Left rail, `⌘,` | Choose the AI provider and preferences |
```

While building it, note:

- Places reachable in three or more ways. Name the ways.
- Places with no way in except a URL or a hidden shortcut.
- Modes: a place that changes how other places behave instead of being its own destination.
- Places in the docs that have no route, and routes that no doc mentions.

Put anything worth deciding under Open Questions.

### Skeleton

Skeleton defines the interface model: navigation, input, output, feedback, layout, and recovery paths.

For visual products, describe screens, navigation, layout obligations, controls, empty states, loading states, error states, and feedback.

For command-line, agent, or documentation tools, describe command shape, prompt flow, option grouping, output format, confirmation steps, fallbacks, and recovery behavior.

Useful prompts:

- What does the user provide first?
- What does the product ask next?
- Where does feedback appear?
- Which defaults should stay stable?
- How does the product recover from missing facts?

For products with screens, make the Interface Model answer the trunk test from Steve Krug's *Don't Make Me Think*. On any screen, a user should be able to tell:

1. What product this is.
2. Which page or screen they are on.
3. What the major sections are.
4. What they can do here.
5. Where they are in the whole product.
6. How to search or find things, if the product has search.

State how the design answers each question, for example "the active left-rail item shows the section; the page title names the screen." When a question has no answer in the design, record it under Open Questions. For command-line or agent tools, adapt the questions: what tool is this, what state am I in, what can I run next, and how do I get help.

Prefer:

```markdown
## Interface Model

The product behaves like a guided documentation workflow. The user names a document or intent, then the skill routes the request to required references. Missing repository facts should produce an explicit note in the final response instead of quiet guesswork.
```

Avoid:

```markdown
## Interface Model

The interface should be intuitive.
```

### Surface

Surface covers what the user perceives: voice, tone, visual feel, state feedback, hierarchy, density, motion, and polish.

Surface guidance must be specific enough to guide future implementation and review decisions.

Prefer:

```markdown
## Surface and Voice

Documentation should sound direct, calm, and concrete. It should name files, commands, options, and evidence plainly. Personality is allowed as a small accent, but it must not replace useful facts.
```

Avoid:

```markdown
## Surface and Voice

The product should feel clean, modern, and beautiful.
```

## Creation Workflow

When creating a new `PRODUCT.md`:

1. Read `references/elements-of-style.md` and this reference.
2. Search for existing product, roadmap, design, issue, route, screen, command, prompt, example, and test evidence.
3. Read the files that support product claims. If sources conflict about the goal, current behavior, or feature status, ask the user before drafting (see [Code and Docs](#code-and-docs)).
4. Draft every section in Maintained Structure, using only claims that are supported or marked as assumptions.
5. Use the five layers to check that product intent, scope, flow, interface model, and surface quality are covered.
6. Link to `FEATURES.md` only as the place for detailed functional behavior, not as the source of product direction.
7. Keep architecture details, changelogs, issue tracking, and long roadmaps out of `PRODUCT.md`.

## Audit Workflow

When auditing an existing `PRODUCT.md`, run the section check in Maintained Structure without editing, then check:

- Strategy: user needs and product objectives are specific and supported.
- Scope: included, excluded, and deferred work are separated.
- Structure: key flows are understandable without reading source internals.
- Sitemap: every row matches a current route or command, and every user-facing route or command has a row.
- Skeleton: interface, navigation, input, output, feedback, and recovery expectations are concrete, and the trunk test questions are answered for screen-based products.
- Surface: tone, visual feel, state behavior, and perceived quality are specific.
- Evidence: claims match repository facts or are marked as assumptions, and every cited repository path exists.
- Conflicts: every conflict about goal, current behavior, or feature status is reported with both sides' evidence, not resolved.
- Gaps: documented-but-not-built and built-but-not-documented items are listed.
- Pending claims: each assumption, unknown, or to-be-verified item is listed with what would settle it.
- Boundaries: the document is not acting as architecture, changelog, roadmap, feature specification, or issue tracker.
- Cross-links: references to `FEATURES.md`, `DESIGN.md`, or `ARCHITECTURE.md` are weak links to detail docs, not upstream product-definition sources.

For audit reports, lead with gaps that would mislead future product or engineering decisions.

## Product Self-Check

Before finishing `PRODUCT.md`, verify:

- Every section in Maintained Structure is present, and sections without evidence say what is unknown instead of guessing.
- Changes since the baseline were reviewed, and the report names which baseline was used.
- Every repository path cited in the document exists, and missing paths are reported.
- No conflict between code and docs about goal, current behavior, or feature status was resolved without the user; each one was asked or recorded.
- Gaps are reported in both directions: documented but not built, and built but not documented.
- Every claim promoted from assumption, unknown, or to-be-verified cites code, routes, configuration, tests, the running interface, or the user. The rest stay as Open Questions or Unknown.
- Every product claim is supported by repository facts, user-provided requirements, existing docs, visible UI, or a marked assumption.
- The document names a user, job, or context when evidence exists.
- Scope separates included, excluded, and deferred work.
- Scope links to `FEATURES.md` for detailed functional behavior when that document exists.
- Key flows describe sequence and dependency, not only features.
- The sitemap is built from current routes or commands, with duplicate entry points, unreachable places, and modes noted.
- Interface guidance covers inputs, outputs, feedback, defaults, and missing-fact behavior, and answers the trunk test for screen-based products.
- Open questions separate decisions from things to test with users or check with usage data, and say what would settle each one.
- Surface guidance avoids empty adjectives and ties tone or visual feel to product behavior.
- Open questions identify what needs validation instead of hiding uncertainty.
- The document does not promise future work without evidence.

## Common Mistakes

| Mistake | Fix |
| --- | --- |
| Product doc is only a feature list. | Add user need, product objective, task flow, interface expectations, and surface constraints. |
| Product doc is only a vision statement. | Add concrete scope, flows, current behavior, and open assumptions. |
| User personas are invented. | Use repository evidence or mark personas as assumptions. |
| Scope promises unsupported future work. | Split current, excluded, and deferred items. |
| UX language is generic. | Tie each experience principle to a user action, state, or product decision. |
| Visual guidance says only "clean" or "modern". | Describe tone, hierarchy, density, feedback, and state behavior. |
| Architecture details dominate the product doc. | Move module maps, data flow internals, and implementation decisions to `ARCHITECTURE.md`. |
| Feature details dominate the product doc. | Keep scope boundaries in `PRODUCT.md` and move page-level behavior to `FEATURES.md`. |
| Sitemap copied from old docs. | Rebuild it from the current router, screens, or command definitions. |
| Interface model says navigation is "clear". | Answer each trunk test question with the element that answers it. |
| Every open question is a decision. | Mark which ones need a user test or usage data, and say how to settle them. |
| Code and docs disagree, so the agent rewrites the doc to match the code. | List both sides with evidence and ask the user whether the doc is stale or the code drifted. |
| An assumption becomes a fact because an older doc says so. | Confirm it from code, config, tests, the interface, or the user, or keep it open. |
| Baseline skipped because git is unavailable. | Fall back to the file modification time, or review every surface, and say which. |
