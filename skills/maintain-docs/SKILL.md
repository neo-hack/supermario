---
name: maintain-docs
description: Maintain a repository's README.md, PRODUCT.md, FEATURES.md, ARCHITECTURE.md, CONTRIBUTING.md, and TUTORIAL.md. Use to create, update, or audit these files, including their links, options, and badges.
---

# Maintain Docs

Keep these six repository documents aligned with the project they describe. Prefer updating an existing document that serves the same role. Preserve its location and casing unless the user requests a rename. Use the canonical filename for new documents.

## Supported Documents

| Document | Purpose | Reference |
| --- | --- | --- |
| `README.md` | Project entry point and quick start | `references/readme.md` |
| `PRODUCT.md` | Product intent and scope | `references/product.md` |
| `FEATURES.md` | User-visible behavior, states, and acceptance checks | `references/features.md` |
| `ARCHITECTURE.md` | System boundaries, responsibilities, and flows | `references/architecture.md` |
| `CONTRIBUTING.md` | Contributor setup, checks, and PR workflow | `references/contributing.md` |
| `TUTORIAL.md` | Guided completion of a project task | `references/tutorial.md` |

Read the matching document reference before drafting or editing.

Engineering notes, such as `docs/notes/`, belong to `maintain-notes`. Keep validation steps, thresholds, and phased plans out of `PRODUCT.md`: they expire, so they go in notes or an issue.

Use [Document layers](references/doc-layers.md) to decide which document owns a piece of content. Write it once in that document and link to it from the others.

`GOALS.md` and `DECISIONS.md` belong to the user. Read both when present and never edit them, merge them into another document, or derive goals from the code. Link to `GOALS.md` from `PRODUCT.md`.

## Baseline Failures This Skill Prevents

Agents without this skill tend to:

- Guess `npm` or `pnpm` commands without reading the repository.
- Document options without `Type` and `Example`.
- Invent decorative badges such as "config simple" or "theme customizable".
- Turn product documentation into unsupported personas, vague strategy, or a feature wishlist.
- Turn feature docs into raw feature lists without user behavior, states, or acceptance checks.
- Treat a default value as proof of an option type.
- Add nonstandard signatures such as "Written with care by X".
- Link to mixed-case docs paths without checking the actual filenames.

Treat those as red flags. Read repository facts first.

## Workflow

### Phase 1: Identify the Target

Identify the supported document type by its filename or its role in the repository.

If multiple documents are requested, handle them in this order unless the user gives another order:

1. `README.md`
2. `PRODUCT.md`
3. `FEATURES.md`
4. `ARCHITECTURE.md`
5. `CONTRIBUTING.md`
6. `TUTORIAL.md`

### Phase 2: Audit Existing Docs

Before writing, search for existing documentation.

**Git projects** — use `git ls-files` to respect `.gitignore`:

```bash
git ls-files 'README*' 'PRODUCT*' 'FEATURES*' 'ARCHITECTURE*' 'CONTRIBUTING*' 'TUTORIAL*' 'docs/**'
```

**Non-git projects** — use `rg --files` with common exclusion globs:

```bash
rg --files -g 'README*' -g 'PRODUCT*' -g 'FEATURES*' -g 'ARCHITECTURE*' -g 'CONTRIBUTING*' -g 'TUTORIAL*' -g 'docs/**' -g '!node_modules' -g '!vendor' -g '!.git' -g '!dist' -g '!build' -g '!coverage'
```

If a `.gitignore` exists, read it and add its top-level directory patterns as `-g '!<pattern>'` globs to the `rg` command.

Read any existing target document. Preserve accurate project-specific content. Remove or rewrite content that conflicts with current repository facts.

When a supported document contradicts `GOALS.md` or `DECISIONS.md`, report the conflict and leave both sides unchanged. The user decides which one is stale. When two supported documents state the same thing, keep it in the layer that owns it.

### Phase 3: Scan Repository Facts

Use file listing and direct file reads before drafting. Do not traverse `node_modules`, `vendor`, `.git`, `dist`, `build`, `coverage`, or any path listed in `.gitignore`.

Look for:

- Top-level directory structure.
- Existing docs and docs navigation.
- Package, build, and runtime config.
- Install, development, test, lint, build, and deploy commands.
- Entry points and important source directories.
- Badge sources: `package.json`, lockfiles, `LICENSE*`, `.github/workflows/*`, runtime/build config, existing docs, and package metadata.
- Options, configuration, schema, or environment definitions.
- Product facts for `PRODUCT.md`: existing product notes, roadmap notes, issue templates, design docs, README positioning, routes, screens, commands, components, prompts, examples, tests, and user-facing configuration.
- Feature facts for `FEATURES.md`: routes, pages, screens, commands, feature specs, user flows, UI states, tests, examples, fixtures, and product scope docs when they exist.

Useful searches:

**Git projects:**

```bash
git ls-files 'package.json' 'pnpm-lock.yaml' 'package-lock.json' 'yarn.lock' 'pyproject.toml' 'Cargo.toml' 'go.mod' 'Makefile' '.env.example' 'LICENSE*'
git ls-files | rg 'scripts|dev|test|lint|build|start|serve|deploy'
git ls-files | rg 'options|config|schema|default|env'
git ls-files | rg 'product|roadmap|issue|design|route|screen|component|prompt|example|spec|test'
git ls-files | rg 'feature|scope|route|page|screen|flow|state|spec|example|fixture|test'
```

**Non-git projects:**

```bash
rg --files -g 'package.json' -g 'pnpm-lock.yaml' -g 'package-lock.json' -g 'yarn.lock' -g 'pyproject.toml' -g 'Cargo.toml' -g 'go.mod' -g 'Makefile' -g '.env.example' -g 'LICENSE*' -g '!node_modules' -g '!vendor' -g '!.git' -g '!dist' -g '!build' -g '!coverage'
rg -n "scripts|dev|test|lint|build|start|serve|deploy" package.json Makefile pyproject.toml Cargo.toml go.mod 2>/dev/null
rg -n "options|config|schema|default|env" . -g '!node_modules' -g '!vendor' -g '!.git' -g '!dist' -g '!build' -g '!coverage'
rg -n "product|roadmap|persona|user|job|journey|flow|route|screen|component|prompt|example|spec|test" . -g '!node_modules' -g '!vendor' -g '!.git' -g '!dist' -g '!build' -g '!coverage'
rg -n "feature|scope|route|page|screen|flow|state|empty|loading|error|acceptance|spec|example|fixture|test" . -g '!node_modules' -g '!vendor' -g '!.git' -g '!dist' -g '!build' -g '!coverage'
```

Do not invent commands, defaults, paths, badges, options, types, examples, capabilities, personas, business goals, feature promises, market claims, or roadmap items. If repository facts are unavailable, say what cannot be verified instead of filling the gap from convention.

### Phase 4: Write or Edit

Use [`technical-writing`](references/pstack-adapter.md) to organize the material around the reader's task. Apply its [`unslop`](references/pstack-adapter.md) pass to new prose. Keep the project's vocabulary and the document rules above. Without these guides, use direct language and verified examples. Consult [The Elements of Style](references/elements-of-style.md) only for a specific English usage question.

For README targets, obey the extra hard blocks in `references/readme.md`:

- `<readme_identity>`
- `<readme_boundaries>`

When documenting repository options or configuration in a table, always use this column order:

```markdown
| Option | Type | Default | Example | Description |
| --- | --- | --- | --- | --- |
```

Every option row must be traceable to source, schema, config, or documented behavior. If a default is computed at runtime, explain the source or mark it as derived. Do not infer `Type` from a provided default value unless a source file or user-provided requirement explicitly gives that type.

### Phase 5: Self-Check

Before finishing, check:

- Commands, paths, options, defaults, types, and examples come from the repository.
- Badges and option types have explicit sources.
- Sections serve reader tasks instead of a fixed template.
- Generic filler, passive phrasing, and repeated setup prose are removed.
- Every options table uses `Option | Type | Default | Example | Description`.
- `PRODUCT.md` ties product claims to repository facts, user-provided requirements, existing docs, visible UI, or clearly marked assumptions.
- `PRODUCT.md` covers Strategy, Scope, Structure, Skeleton, and Surface either directly or by an intentional omission.
- `PRODUCT.md` justifies scope decisions by user need, product objective, and feasibility or constraints instead of listing features by enthusiasm.
- `FEATURES.md` explains user-visible behavior, system response, states, and acceptance checks instead of only listing feature names.
- `FEATURES.md` does not turn milestone ideas, release sequencing, or delivery tasks into feature specs unless product scope evidence accepts the behavior.
- README cat signature appears only at the end.
- Internal links use correct path casing.
- Instructions for adding options or workflows mention related docs or tests when relevant.

### Phase 6: Report

In the final response, say:

- Which document changed.
- References read.
- Which repository facts supported the content.
- Badge sources checked, when the target is README.
- Omitted badges and their missing sources, when applicable.
- Missing facts that limited the requested documentation.
- Conflicts with `GOALS.md` or `DECISIONS.md`, when either exists.
- Whether README boundaries were enforced, when the target is README.
- Product references read and product facts verified, when the target is `PRODUCT.md`.
- Feature references read and feature facts verified, when the target is `FEATURES.md`.
- Which checks or commands were run.

If no file changed, say what blocked the edit and what facts were missing.

## Common Mistakes

| Mistake | Fix |
| --- | --- |
| Guessing commands from project type | Read scripts, Makefiles, or existing docs first. |
| Options table lacks `Type` or `Example` | Rewrite with `Option | Type | Default | Example | Description`. |
| Option type inferred from a default value | Read the schema/type source or mark the type as unverified. |
| Badge looks nice but has no source | Remove it or replace it with a verified fact badge. |
| Product docs become unsupported personas or vague strategy | Ground product claims in repository facts, user-provided requirements, existing docs, visible UI, or marked assumptions. |
| Feature docs are only a feature list | Add user need, entry points, actions, system responses, states, and acceptance checks. |
| Scope is only a wishlist or status table | Justify each scope item by strategy fit, user need, product objective, and feasibility or constraints. |
| Milestone notes become feature specs | Keep delivery planning in roadmap or milestone docs unless a user-visible behavior is accepted into product scope. |
| README signature is not a cat signature | Use only the README cat signature rule. |
| Docs links have casual casing | Match real filenames exactly. |
