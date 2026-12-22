# Brief templates

Every brief opens with these lines, then adds its own scope and questions.

```
Read-only. Do NOT edit, commit, or push anything in the repo. Scratch files only under <scratch>/<lane>/.
Repo: <absolute path>. Branch <branch>. Goal of the work: <operator's goal in one sentence>.
Base SHA <base>. Plan: <plan path, or "none">. Read the sections for your scope.
Another process may run the full suites. Run only targeted tests, with a separate build cache when the toolchain has one.
Report what you could not run, and why.
```

## Audit explorer

Give the explorer one angle. List concrete sub-questions, each naming a command to run. Examples:
- "count raw data-access calls by module with rg"
- "list who writes each table or store"
- "which instruction-file rules are tool-enforced and which are prose only"
- "which doc claims are stale"

Ask for these output sections:
- **Components found.** Name, path, one sentence each.
- **Flow.** One representative request from end to end, step by step.
- **Files read.**
- **Boundaries.** Inputs and outputs of the angle.
- **Red flags.** File and line, tagged with the names in `scorecard.md` › Red flags.
- **Open questions.** What it could not trace.

Use `<pstack>/skills/how/references/explorer-prompt.md` for the section list when available.

For the guardrails explorer, include a real feature from the current task and ask where its next regression test would go. Use [Test discovery](test-discovery.md) to verify the nearest example and run the documented selector. Return the observed assertion, test ID, and any missing coverage.

## Implementation reviewer

Give each reviewer one track: its commits or PRs, and the old files at the base SHA to compare against. Then ask the track questions. Every reviewer gets this closing instruction:

```
Output: findings ranked blocker / high / medium / low. Each: one-sentence defect, old file:line vs new file:line, quoted evidence or command output, concrete failure scenario (what the user sees). Then a short verified-OK list. Skip style nits.
```

Track checklists. Keep the items that apply to the stack. The examples come from past reviews.

**Tooling and guardrails**
- For moved tests, compare the actual runner inventories and assertions per [Test discovery](test-discovery.md). Exercise the updated feature command, and check what happens when one selector goes stale.
- In a throwaway worktree, break each new check on purpose and confirm it fails. Then try the bypasses:
  - other API forms of the banned call (macros, raw query builders, compile-time env reads)
  - multi-line calls, imported short names, other quote styles
  - relative imports, dynamic imports
  - test-only code blocks the check skips
- Confirm which checks run in CI, which are required and which are one-off or release evidence. Check that a broken behavior fails the test and a behavior-preserving refactor can still pass.
- Find folders the linter ignores globally.
- Confirm mocks throw on unknown commands, and find per-test mocks that skip that.
- Confirm lane isolation covers the database, logs, settings, and browser storage.
- Confirm every row of the rule table names a check that exists and runs.
- List every suppression added in the range: lint disables, allow attributes, type-check suppressions, skipped or focused tests.

**Contract and codegen**
- If copying the nearest example can leave a generated artifact incomplete, [exercise the affected consumer path](principles.md#verify-what-ships) in isolation.
- Find how the bindings are generated, and whether the CI drift check bites. Add a field in a worktree.
- Look for leftover hand-written mirrors, and hand-written unions or wrappers that can drift (for example `Omit` with keys that no longer exist).
- Check numeric types that cross the boundary, such as 64-bit integers.
- Check whether protocol enums are typed on both sides or only in a declaration.
- Confirm any pinned protocol wire format and its gold fixtures are untouched.
- Casing changes: stored data compatibility against old records, nested arguments, event payloads, and test fixtures that feed the old shape.

**Backend domain and data layer**
- Compare moved queries line by line: filters, ordering, joins, limits, and null handling.
- Check whether each transaction stayed a transaction, in the same mode.
- Check whether work that ran inside one transaction now runs on the pool.
- Look for behavior changes hidden inside moves: ordering, ID schemes, retry and dedupe paths, and guards against work already in flight.
- Compare test counts and assertions before and after.
- Check dependency direction and module visibility.

**Data ownership moves**
- Confirm each moved write keeps its semantics: insert-or-ignore keys, ID and timestamp formats, values returned for Undo, batching, and row-count errors.
- Check read-first transactions under concurrent writers.
- Confirm reads keep their order and filters, with no new N+1 across the boundary.
- Check that errors which used to surface still surface.
- Confirm the old path is fully removed, and that whatever runs migrations still runs them.

**Frontend layering**
- Confirm every mutation uses its domain's invalidation helper, and that the ban bites.
- Confirm the import bans bite, including relative imports.
- Confirm moved route logic is verbatim: lifecycles, refs, double writes.
- Check that a persistence bridge does not write defaults before hydrating.
- Look for refetches of deleted entities, and for stories and tests that point at moved paths.

**External clients (LLM, HTTP)**
- Diff the user-facing error strings and the status mapping. Test 401 and 429 with non-standard bodies.
- Check that retries, timeouts, and provider-specific modes are preserved.
- Check that any prompt-cache prefix stays byte-identical.
- SSRF: Is the check done on resolved IPs? Is every redirect hop re-checked? Is there a DNS rebinding window? Do proxies or fake-IP setups bypass it?
- Confirm the required spike or perf evidence exists.
