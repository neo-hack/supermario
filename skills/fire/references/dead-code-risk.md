# Dead Code Risk Reference

Use this reference when local analysis leaves a question about reachability, intent or deletion risk. A private helper with clear ownership and corroborating unused-code evidence can stay on the local path.

## Choose an investigation

Use the row that answers the open question. Stop when a live consumer or contract rules out deletion. Share a trace or probe across candidates only when it covers the same behavior for each.

| Question | Optional pstack method | Evidence to collect, also the native fallback |
| --- | --- | --- |
| Which independent checks cover this repo or set of packages? | `swarm` | The coordinator follows [Parallel analysis](parallel-analysis.md) once. Keep the same evidence requirements for native or sequential checks. |
| Can a framework, registry, configuration or another package reach it? | `how` | Trace a real input from discovery through registration to dispatch. Identify the owner, boundaries and any gaps. |
| Why does a compatibility path, retry or defensive branch exist? | `why` | Check `git blame`, `git log -S`, the introducing diff, tests and linked PR for the original failure. Check whether its triggering input is still supported. |
| Could removal break a different consumer, stored format or public surface? | `blast-radius` | State the assumption that makes deletion safe. Follow consumers beyond imports and exercise the real boundary using the probe below. |
| Did an earlier cleanup fail or get reverted? | `recall` | Only when the user requests prior context or asks to resume that cleanup. Use the supplied handoff first. If needed, scope authorized history to this project, topic and time window. Check prior conclusions against Git, the current tree and any linked revert. |
| Which proven removals should go first? | `principle-subtract-before-you-add` | Remove the smallest verified source of obsolete complexity first. Keep unrelated improvements out of the batch. |
| Is an old internal API still serving callers? | `principle-migrate-callers-then-delete-legacy-apis` | Keep live APIs. When the repo owns every consumer, propose a separate migration that updates callers and retires the API together. Check external compatibility first. |

Use the [pstack adapter](pstack-adapter.md) for the selected method. For example, use `how` to trace a dynamic registration. If the trace finds a live caller, keep the code and stop. A missing history record or a past decision alone cannot prove current safety.

## Probe a risky removal

For public, dynamic, cross-package or compatibility-sensitive paths, identify the behavior that must survive. In analysis mode, run read-only checks and report any deletion experiment still needed. With deletion authorized, run the same input before and after the proposed removal in an isolated copy of the current snapshot, including relevant local edits. Check the actual consumer result and confirm the intended case ran. Keep the candidate if the result regresses, the boundary remains unknown or the probe cannot run.

For example, a current writer may never emit version 1.2 while a reader still opens saved 1.2 files. Load a supported old fixture through the real reader. If it reaches the legacy parser, keep the parser. A green test on newly written files says nothing about that old input.

## Common False Positives

- Public exports consumed outside the repository.
- Framework file conventions: pages, routes, layouts, commands, migrations, jobs, handlers, middleware, serializers, fixtures, and seed data.
- Reflection or string lookup: class names, method names, enum values, dependency injection tokens, event names, metrics, feature flags, localization keys, and telemetry names.
- Generated code and generated manifests.
- Test fixtures, snapshots, golden files, and sample projects.
- Package entry points: `exports`, `bin`, `main`, `module`, `types`, Python entry points, Go commands, Rust binaries/examples/benches, Java service descriptors.
- Native/mobile resources referenced by build tools rather than source imports.
- CSS class names or assets referenced by templates, markdown, CMS data, screenshots, or runtime configuration.

## Evidence Checklist

Before deleting a non-local symbol or file, collect at least two independent signals. Include a check of how consumers reach the code. A live caller or an unresolved contract blocks deletion regardless of the count.

- Language-aware unused/dependency analyzer reports it.
- No inbound references in source, tests, config, docs, manifests, generated registries, or templates.
- The symbol is private or not exported from a public boundary.
- Removing it does not break typecheck, build, lint, tests, or framework route discovery.
- Git history shows the feature or caller was already removed.

For public API packages, prefer deprecation or an explicit user decision over immediate deletion unless the repository owns all consumers.

## Batch Strategy

1. Remove isolated local symbols first.
2. Remove unused imports and re-export barrels next.
3. Remove orphan files only after checking package manifests and framework conventions.
4. Remove dependencies last, after the code paths importing them are gone.
5. Run the broad verification suite after dependency or manifest changes.
