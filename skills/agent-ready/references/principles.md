# Principles for making an edit easier to get right

Start with the edit from the [scorecard](scorecard.md). For example, an agent copies a command handler and all local tests pass, but a second registration list now needs a manual update. Deriving the list from the handlers removes that hidden step. Replay the edit to check that the new command is discoverable.

Match the decision to a row below. Look up the name after `principle-` in the preflight output. Read the reported skill in full only when the row applies. For `native` or an unreadable file, use that row's fallback. This works even with local execution and no pstack playbooks.

<!-- preflight.sh discovers principles here. Keep one backticked principle-<name> per row. -->

| Decision | Principle | Native fallback |
|---|---|---|
| Does one edit require changing several copies of a fact? | `principle-laziness-protocol` | Remove duplicate decisions before adding layers or checks. |
| Why do agents keep missing the same step? | `principle-encode-lessons-in-structure` | Derive the missing piece from the source of truth, or catch the omission where the edit happens. |
| Would the nearest example and command actually work? | `principle-prove-it-works` | Follow them in scratch and inspect the observable result. Recheck unexpected or empty output another way. |
| Would the test an agent copies catch the mistake? | `principle-test-behavior-not-implementation` | Break the promised behavior and check that the test fails. Changing internals alone should leave it green. |
| Does a number justify changing the structure? | `principle-explain-the-number` | State what decision it affects. Count the places an agent must independently update for the same task before and after. |
| How can an agent change the structure safely? | `principle-sequence-verifiable-units` | Start from a verified base. Check each prerequisite before building on it. Several steps can share a PR. |

Use a principle only for the finding or decision it informs. It adds no score, required task or permission. Do not add a principle checklist to the report.

## Scope verification before choosing a template

For a proposed PR, choose the smallest check that shows the original edit is safer. Reuse existing checks and keep all operator and project requirements. These choices apply to the PR plan only. They do not expand the audit.

- **Unit.** Name the relevant test or deterministic check and its failure case. For a new guardrail, demonstrate that failure in scratch and try an obvious bypass.
- **Live.** Exercise changed behavior through the interface people use, including a CLI, package or generated file. Pick scenarios by distinct risks. If there is no relevant interaction or consumer path, write `skip: <specific reason>`.
- **Perf.** Measure when there is a performance goal, credible regression risk or required budget. Give the decision, comparable inputs, baseline and failure threshold. Otherwise write `skip: <specific reason>`. Timing lint cannot establish a component's rendering speed.

Only an inapplicable live or perf block can use a reasoned skip. Keep it out of pass counts. An unavailable environment, missing baseline, noisy measurement or failed run leaves a required check **unverified** or **failed**. Keep it open. Revisit applicability when scope changes.

## Verify what ships

Apply this when a sampled edit or approved change affects a generated or packaged result. For example, an agent adds a helper import but the package omits the helper. Check the current artifact in a clean consumer before regeneration, then repeat with the candidate. A fresh manifest alone cannot prove the import resolves. Prefer removing the separate manual listing that made the omission possible.

## Verify suspected dead code

Start with the exact file or symbol an agent might copy or needlessly update. On repeat audits, follow only candidates implicated by the selected checks, their consumers or the replay. A single caller, a stub or a duplicate alone cannot establish that code is dead. Report duplication separately.

When `cleanup` reports a path, read that `fire` skill and use its analysis for the candidate. Pass the narrowest relevant path as a positional argument, for example `$fire packages/editor` for an edit confined to the editor package. Keep explorers read-only, reuse evidence already collected and follow the host's delegation permissions. Audit, plan and review use analysis only.

With `native`, use the project's unused-code checks and trace references through tests, manifests, generated registrations, dynamic lookups and public exports. On either route, trace callers across the repo. Corroborate an unused-code signal with independent evidence that the entry point is unreachable. Keep uncertain cases, including unresolved external consumers, in the report.

Only in implement, when the approved PR explicitly includes removal, recheck the evidence on the working revision. Limit writes to approved candidates and their authorized files. If removal requires another file outside that boundary, defer the candidate. Otherwise use `$fire --fix <path>` if available or make the same narrow removal locally. Verify small batches with focused checks and the applicable repo gates. Record the removed symbols, evidence and results for review.

## Decide what stays

Keep experiments in scratch. If a recurring mistake, demonstrated bypass or serious regression remains possible, prefer a small, repeatable check the next agent can find and run locally. Show what it catches. Keep network installs and timing experiments on demand unless the project requires them.
