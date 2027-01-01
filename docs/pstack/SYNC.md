# Syncing pstack into Supermario

Supermario mirrors upstream `backnotprop/pstack` skills from the git submodule at `vendor/pstack` into `skills/` with `scripts/sync-pstack.mjs`.

## Repository layout

This setup separates upstream source files from active Supermario skills.

- `vendor/pstack` is a read-only git submodule pointing at `backnotprop/pstack`. Never edit files inside `vendor/pstack/`.
- `skills/` holds active Supermario skills, including mirrored pstack skills and local edits.
- `docs/pstack/baseline.json` records the last synced submodule commit, upstream version, per-file vendor hashes, and rendered baseline hashes.
- `scripts/sync-pstack.mjs` compares expected upstream bytes, baseline hashes, and target files in `skills/`.

## Three-way sync states

`scripts/sync-pstack.mjs` classifies each tracked file from three SHA-256 hashes: the expected rendered upstream hash, the last synced baseline hash, and the current target file hash in `skills/`.

- `unchanged`. Expected, baseline, and target hashes match. The script makes no change.
- `added`, `upstream-updated`, and `upstream-deleted`. Target still matches baseline (or did not exist), while upstream changed. The script writes or deletes the target file and updates `docs/pstack/baseline.json`.
- `converged-add`, `converged-update`, and `already-deleted`. Target already matches the new upstream state. The script advances `docs/pstack/baseline.json` without rewriting the file.
- `local-modified` and `local-deleted`. Upstream matches baseline, while target changed locally. The script preserves the local change and exits with code 0.
- `conflict-add`, `conflict-modify`, `conflict-delete-local`, and `conflict-delete-upstream`. Both upstream and target diverged from baseline. The script refuses to overwrite the target, keeps the old `source.commit` in `docs/pstack/baseline.json`, prints the upstream diff command, and exits with code 2.
- `local-override`. The skill is listed under `policies.preserveLocalSkills` in `docs/pstack/baseline.json`. The script never touches `skills/<name>/` and only records upstream `vendorSha256` values.

## Check sync status

Run the read-only drift check before and after making sync changes.

```bash
pnpm pstack:check
```

Exit codes for `pnpm pstack:check`:

- `0`. `skills/` and `docs/pstack/baseline.json` match the `vendor/pstack` commit with no conflicts. Local modifications are allowed and reported.
- `1`. Upstream additions, updates, deletions, or a commit mismatch require running `pnpm pstack:sync`.
- `2`. One or more files have a three-way conflict.

Preview changes without writing files by running `node scripts/sync-pstack.mjs --dry-run`.

## Pull upstream and sync

1. Advance the `vendor/pstack` submodule to the target upstream commit.

```bash
git submodule update --remote vendor/pstack
```

2. Run the sync script to apply safe upstream changes and update `docs/pstack/baseline.json`.

```bash
pnpm pstack:sync
```

3. If `pnpm pstack:sync` exits with code 2, resolve each reported conflict using the procedure below.

4. Re-run the drift check to confirm exit code 0.

```bash
pnpm pstack:check
```

## Resolve a three-way conflict

When `pnpm pstack:sync` exits with code 2, it prints the conflicting file path and an upstream diff command.

1. Inspect the upstream change between the baseline commit and the new `vendor/pstack` commit.

```bash
git -C vendor/pstack diff <oldCommit>..<newCommit> -- skills/<skill>/<relPath>
```

2. Merge the upstream change manually into `skills/<skill>/<relPath>` while keeping the intended Supermario behavior.

3. Mark the merged file resolved in `docs/pstack/baseline.json` without overwriting `skills/<skill>/<relPath>`. Pass `--resolve` multiple times if more than one file conflicted.

```bash
node scripts/sync-pstack.mjs --resolve <skill>/<relPath>
```

4. Confirm that no conflicts or pending updates remain.

```bash
pnpm pstack:check
```

## Make intentional local modifications

Edit mirrored pstack skills directly inside `skills/<name>/`. Never edit files under `vendor/pstack/`.

After editing a mirrored skill, perform these steps:

1. Run `pnpm pstack:check` and confirm the edited files appear as `local-modified` with exit code 0.
2. Add an entry under `## Local adaptations` in this file naming the skill, the modified path, and why Supermario diverges from upstream.
3. Run the verification suite below before committing.

## Verify changes

Run these commands after any sync, conflict resolution, or local edit to a pstack skill.

```bash
node --test tests/skills/*.test.js
PSTACK_TEST_ROOT=vendor/pstack node --test tests/skills/shared-guides.test.js
PSTACK_TEST_ROOT=. node --test tests/skills/shared-guides.test.js
pnpm plugin:validate
```

## Local adaptations

Supermario maintains these intentional deviations from raw `vendor/pstack/skills/`.

1. `skills/in-your-own-words` (`local-override`). Supermario owns `skills/in-your-own-words` and delegates to pstack conventions through `references/pstack-adapter.md`. `policies.preserveLocalSkills` in `docs/pstack/baseline.json` keeps the sync script from overwriting it while still tracking upstream file hashes.
2. `skills/<name>/agents/openai.yaml` (synthesized `interface`). Supermario requires `interface.display_name`, `interface.short_description`, and `interface.default_prompt` in every skill's `agents/openai.yaml` to pass `tests/skills/metadata.test.js`. During sync, `scripts/sync-pstack.mjs` synthesizes `interface` from each synced skill's `SKILL.md` frontmatter, preserves upstream `policy` verbatim when present, and writes a complete `agents/openai.yaml` for every synced skill including `setup-pstack`.
3. `skills/_shared/t3-adapter.md` (local shared guide). Consolidates T3 Code adaptation rules for pstack into one standalone document covering detection, tool mappings, subagent fields, model syntax, `setup-pstack`, and Cursor-only fallbacks.
4. `skills/poteto-mode/SKILL.md` (`local-modified`), `skills/poteto-mode/agents/openai.yaml` (`local-modified`), and `skills/poteto-mode/references/t3-adapter.md` (symlink to `../../_shared/t3-adapter.md`). Adds a single **T3 Code** bullet under `## Harness` linking to `references/t3-adapter.md`, and removes `disable-model-invocation: true` plus `policy.allow_implicit_invocation: false` so `poteto-mode` can auto-invoke as the single router entry point while the other 59 pstack skills remain manual.
5. `skills/setup-pstack/SKILL.md` (`local-modified`) and `skills/setup-pstack/references/t3-adapter.md` (symlink to `../../_shared/t3-adapter.md`). Adds a single **T3 Code** bullet under the settings file list linking to `references/t3-adapter.md#setup-pstack` so T3 Code sessions detect models via `orchestrator_capabilities` and write `<providerInstanceId>/<modelId> <optionId>=<value>` entries to `~/.agents/pstack-models.md`.
