---
name: fire
description: Find dead code, verify deletion safety, remove proven candidates when authorized and report duplication separately. Use when asked to analyze or delete unused files, unused exports, unused functions, unreachable branches, obsolete feature code, stale tests, orphaned assets, dependency dead weight, or duplicated code, especially when the user says "dead code", "remove unused code", "clean up unused", "fire", "prune", "parallel analysis", "duplicated code", "duplicate code", or "delete code safely".
argument-hint: "[--fix] [scope]"
arguments:
  - mode
  - scope
---

# Fire

## Core Rule

Start with local evidence. Apply [Prove Code Is Unused](references/prove-code-is-unused.md) to each candidate and identify what could break if it disappeared. Treat untested code as high risk. Keep duplication report-only. A separate refactor needs its own request.

## Invocation Arguments

- Default to read-only analysis. Deletion requires `--fix` or an explicit request to remove code. A calling workflow such as `agent-ready` can further restrict permissions. Its read-only modes stay read-only.
- `$scope` can be a path, package, module or feature. Trace consumers across the repository. Limit changes to the approved candidates and files. Defer any removal that requires wider edits.
- `--fix` permits reviewed removals. It never makes an uncertain candidate safe.

## Optional pstack guidance

Keep straightforward private candidates local. For unresolved questions, follow [Choose an investigation](references/dead-code-risk.md#choose-an-investigation). Use `how` for runtime paths, `why` for design constraints and `blast-radius` for risky removals. Reserve `recall` for a user request to recover or resume earlier work. Use the two cleanup principles when sequencing removals or assessing a legacy API.

When a method applies, read the [pstack adapter](references/pstack-adapter.md) once and use only the relevant parts of that guide. If the adapter or guide is missing, use the local checks in the investigation table. Keep the same evidence standard on both routes.

## Workflow

### 1. Analyze

Goal: find dead-code candidates and prove which ones are safe enough to remove.

1. Establish a safe baseline.
   - Run `git status --short` and note user-owned changes before editing.
   - Record the revision and relevant local edits. Before reusing caller or explorer evidence, [Check Which Version Was Tested](references/check-which-version-was-tested.md) for the same candidate, snapshot and consumer paths.
   - Inspect the top-level repo shape just enough to identify entry points and checks. Keep the working tree unchanged during analysis.

2. Choose how to investigate.
   - Handle a single helper or one tightly coupled question directly. For one module, split only independent questions that benefit from separate investigation.
   - For a repo sweep or multiple packages, [coordinate read-only coverage](references/parallel-analysis.md) by concern or package. Use `swarm` when available and delegation is permitted. Otherwise use native workers if permitted or cover the same questions sequentially.
   - If another coordinator assigned Fire a slice, return evidence for that slice directly. Never start a nested swarm or run fixes as a worker.

3. Pick the relevant roles. Combine related questions and reuse the caller's findings. Each question needs one owner.
   - **Entry surface explorer**: identify public APIs, route conventions, CLI entry points, package exports, plugin registrations, generated folders, and files that should not be removed by text search alone.
   - **Static analyzer explorer**: identify repo-native unused-code tools, lint/typecheck scripts, dependency analyzers, and any existing reports. Run analysis in report-only mode first.
   - **Reference graph explorer**: use language-aware search plus `rg` to find unreferenced symbols, files, assets, tests, and re-export chains. Separate strong candidates from weak leads.
   - **Runtime/config explorer**: inspect config, migrations, dependency injection, feature flags, localization, framework discovery, reflection, string registries, and external-facing contracts.
   - **Duplication explorer**: identify duplicated code blocks, near-duplicate modules, copy-pasted tests, and repeated configuration patterns. Report duplication only; do not recommend deletion unless another explorer proves the duplicate is also dead code.
   - **Validation explorer**: identify the cheapest narrow verification commands and the broader commands required after deletion.

4. Synthesize before editing.
   - For parallel work, collect every result and [resolve gaps](references/parallel-analysis.md#aggregate) first. Keep candidates affected by missing evidence or unresolved conflicts.
   - Merge duplicate candidates.
   - Reject candidates that conflict with entry-surface or runtime/config findings.
   - Prefer private leaf code, orphan assets, and obsolete tests before public exports or manifest changes.
   - Keep duplicated-code findings separate from dead-code candidates. Duplication is a maintainability signal, not deletion proof.
   - Use `references/dead-code-risk.md` for dynamic paths, defensive code, public surfaces or unclear history. Group candidates by shared entry point or decision. Investigate only the missing evidence.

5. Classify evidence before deleting.
   - **Strong.** Independent checks agree that the code is unreachable, including checks of relevant entry points and external contracts.
   - **Medium.** The candidate is private, a reference search finds no callers and framework conventions suggest no dynamic use. Corroborate this with an independent signal before removal.
   - **Weak.** A possible consumer, dynamic lookup or compatibility requirement remains unresolved. Keep the candidate and name the missing proof.
   - For non-local symbols and files apply the [evidence checklist](references/dead-code-risk.md#evidence-checklist). Count repeated reports of the same search once. Downgrade confidence for missing coverage.

In read-only mode, report candidates with evidence and confidence, list duplicates separately and stop here. Include the safety assumption and the smallest check still needed for each unresolved risk.

### 2. Delete

Only the coordinator may enter this phase, with deletion authorization. Recheck the snapshot and the approved file boundary. For a risky candidate, [probe the removal](references/dead-code-risk.md#probe-a-risky-removal) in isolation before touching the working tree. Proceed only with strong or independently corroborated medium evidence.

1. Start with the safest candidates.
   - Start with private leaf code that is covered by tests: unused local helpers, unreachable branches, unreferenced tests, orphan assets.
   - Then remove files/modules, exports, config entries, dependencies, and documentation references as needed.

2. Keep deletion scoped.
   - Do not include unrelated cleanup or style refactors.
   - Update imports, exports, manifests, dependency declarations, docs, fixtures, and snapshots only when they are part of the same dead-code removal.
   - Preserve user changes in the working tree; adapt around them rather than reverting them.

3. Use tool fixes only after analysis.
   - Use project-configured tool fix modes only when `$mode` is `--fix` and the candidate set has been reviewed.
   - Prefer scoped fix commands when the project tool supports them.
   - Allow automatic file removal only when unused file deletion is explicitly intended; otherwise avoid automatic file removal.
   - Review the resulting diff before moving to tests.

4. Be cautious with untested code.
   - Prefer reporting untested candidates instead of deleting them.
   - Delete untested code only when it is private, has no inbound references across source/config/docs/tests, is not part of a framework convention or public API, and the user-requested scope clearly supports removal.
   - When deleting untested code, use the smallest possible batch and run broader verification immediately after the change.

5. Track what was removed.
   - Keep a concise list of deleted files, deleted symbols, and edited references so the final report can tie each removal back to evidence.

### 3. Test

Goal: prove the cleanup did not break the project.

1. Run verification in layers.
   - First run narrow checks relevant to the deleted code.
   - Then run repo-level typecheck/lint/build/test commands identified during analysis.
   - If a failure appears unrelated, investigate enough to separate pre-existing failure from cleanup regression.

2. Fix cleanup regressions.
   - If a test or build failure points to a bad deletion, restore or adjust the smallest necessary code.
   - If a candidate is only weakly proven after testing, leave it in place and report it as a follow-up candidate.

3. Report evidence and residual risk.
   - List removals with the decisive evidence, commands run and observed results. For risky changes include the safety assumption and before/after consumer behavior. Distinguish current observations from historical rationale.
   - Include duplicated-code findings as report-only items with file paths, approximate repeated ranges, and refactor risk.
   - Call out any candidates intentionally left alone and why.

## Tool Choices

Use these as examples, but prefer project-local scripts when available:

- JavaScript/TypeScript: use project-configured dead-code analyzers and fix modes when available, such as Knip if the project already uses it. For duplicated-code reports, use project-local tooling when already configured, or inspect repeated patterns directly. Also consider `npm run typecheck`, `npm test`, `npm run lint`, `npx ts-prune`, and ESLint unused rules.
- Python: `ruff check`, `pytest`, `vulture`, import graph checks, package entry point review.
- Go: `go test ./...`, `go vet ./...`, `staticcheck ./...`.
- Rust: `cargo check`, `cargo test`, `cargo clippy`, `cargo machete` for unused dependencies.
- Java/Kotlin/Scala: `mvn test`, `gradle test`, IDE/compiler unused inspections, dependency analysis plugins.
- C/C++: build with warnings enabled, `clang-tidy`, link map or compilation database checks.

Read `references/dead-code-risk.md` when the project uses reflection, routing conventions, dependency injection, generated code, plugin systems, public packages, or stringly referenced entry points.

## Guardrails

- Do not remove generated files unless the generator and output lifecycle are understood.
- Do not remove migrations, fixtures, schema files, localization keys, or public exports based only on text search.
- Do not remove compatibility shims, re-export barrels, CLI commands, route handlers, plugin registrations, or package entry points without checking external contracts.
- Do not delete or refactor duplicated code as part of this skill's dead-code cleanup. Report it separately unless the user explicitly asks for a duplication refactor.
- Do not "clean up" unrelated code while deleting dead code.
- Preserve user changes in the working tree; adapt around them rather than reverting them.
