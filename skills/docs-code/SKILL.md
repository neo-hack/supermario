---
name: docs-code
description: Use when reviewing, adding, rewriting, or removing code comments, including before writing one during an edit. Refactor the code that made an explanation necessary and preserve useful contracts and constraints.
---

# Docs Code

Read the code without the existing or proposed comment. What would a maintainer get wrong? If a change to code we control can make the answer obvious, make that change in scope. A verified refactor with no new comments is a complete result.

For a walkthrough or read-only review, use the table below to assess only the requested symbols. Return findings and supporting evidence without editing files or running the maintenance phases. Use `fire` for unused code and `maintain-docs` for repository documents.

## Structure Before Comments

| What the comment does | Action |
| --- | --- |
| Decodes a name, positional flag, or tangled condition | Express the domain choice in a name, type, or simpler branch. |
| Tells callers to repeat a step or remember an order | Trace who owns the operation. Put the rule there once when the affected callers are in scope. |
| Justifies a workaround or suppresses a type or lint error | Inspect the failing case and the rule. Fix the cause and verify with the suppression removed. Retain justified tool exceptions. |
| Describes a possible defect | Reproduce a suspected logic bug and handle it through the bug-fix workflow with a regression test only when a behavior change is authorized. Otherwise report the failing case. |
| Repeats clear code or records a stale investigation | Remove the redundant text after checking for a constraint. |
| Explains a contract or a decision that still matters after simplification | Keep the shortest accurate explanation of what would break and why. |

Preserve observable behavior, public contracts, side-effect ordering, and compatibility. Deleting a comment alone leaves a structural problem open. Never add a workaround explanation, suppression, `TODO`, or `FIXME` to stand in for a fix.

If the user explicitly requests comments only, change only comments (add, rewrite, or delete) and report structural findings separately. A proactive trigger does not expand the current task. If a fix requires edits outside the allowed scope, name the symbol and the needed change. Leave necessary warnings intact and skip any proposed comment that would merely excuse the problem.

Keep legal and license notices, public API contracts, external constraints and source links. A useful comment may remain beside a type or test if it explains a decision the check cannot convey. Apply [Keep the Reason Behind the Code](references/keep-the-reason-behind-the-code.md) before deleting that reason.

For a disputed warning, use [`why`](references/pstack-adapter.md) to recover the original decision. When a constraint is uncertain, inspect callers, tests, and relevant history before deleting it. If evidence is still missing, keep it and report the uncertainty.

## Trigger Scope

- **Full pass.** Follow the requested diff, path, module, or repository. With no target, use the current diff against the base branch including staged, unstaged, and relevant untracked files. An empty diff ends an untargeted pass.
- **Single file or inline annotation.** Apply Structure Before Comments at the exact symbol. Inspect its callers and dependencies for context. Edit only the requested target, even when other files could benefit.
- Skip generated files, dependencies, caches, and build output. If a named path is missing, report it without widening the scope.

## Execution

Work in the current thread by default. Keep any delegated work within the same file and permission boundaries. Honor explicit checkpoints.

## Phase 1: Module Analysis

1. Record existing user changes and identify the focused checks for the affected behavior.
2. Read the target, callers, tests, and public entry points. Scan existing comments in the target files for experimental data. Review proposed comments, workaround warnings, and compiler or lint directives as well.
3. For each confusing passage, identify the symbol, what the reader has to infer, and the first place in the code that can express or enforce it. Separate genuine external requirements from choices we control.

## Phase 2: Refactor and Reassess

Apply Structure Before Comments before adding or rewriting an annotation. In comment-only mode skip the refactor, report the finding, and edit only independently useful or redundant comments.

1. For a workaround, consult [`no-comments`](references/pstack-adapter.md) only for its root-cause analysis and choice of refactor. Skip its worker and deletion steps. With or without pstack, trace the unexpected state to its producer. Identify the smallest in-scope change that removes the need for the workaround.
2. Run the focused behavior check before editing. If coverage is missing, add a small characterization test when permitted. If no behavior check is possible, leave the refactor open.
3. Apply the smallest behavior-preserving change from the table directly within scope. Avoid wrappers that just move the confusing code. For a recurring mistake, use [`principle-encode-lessons-in-structure`](references/pstack-adapter.md) or a simple local type or test that catches the mistake.
4. Verify each structural change before removing the explanation it replaces. Re-read the resulting code before deciding which comments remain necessary. If the original problem remains, fix it within scope or report it open. Skip the explanatory patch in either case.

For example, if a comment says “normalize before every lookup and write” because two branches independently trim the same string, compute the normalized key once and pass it to both operations. Check both paths with whitespace in the input. A separate note explaining a vendor's case-sensitivity rule may still matter.

### Comment Style

Only add or rewrite prose for information the resulting code cannot express or documentation the project requires. Use [Comment style](references/comment-style.md) when writing API docs, option metadata, or language-specific syntax. Leave accurate, useful comments alone.

## Comment Quality Rules

Do not add, and do not preserve, experimental comments. Remove these details even from otherwise useful explanations.

- One-off benchmark or timing measurements
- One-time investigation conclusions

Keep only the durable constraint reason. Do not skip a comment because it already exists. Review feedback about comments is in scope.

## Large File Rules

Treat size and complexity thresholds as investigation signals, not comment quotas. Use project limits when available. Otherwise check for mixed responsibilities in functions over 50 lines, complexity over 10, or files over 300 lines. Do not add section banners or split files solely because a line threshold was crossed.

## Phase 3: Verify

Run verification after Phase 2 and before the final report. The main thread owns final verification.

1. Detect the project validation commands from package scripts, build files, CI config, or existing docs.
2. For code changes, run the focused behavior tests before and after the refactor. Compare the results, including any ordering or compatibility guarantees. Do not weaken assertions to make a refactor pass.
3. Check the final diff for user edits, scope, and preserved contracts. Run applicable tests, type checks, lint, builds, or documentation checks, including after comment-only edits.
4. If verification fails, inspect whether the failure is caused by the code or comment changes. Fix failures caused by this pass and rerun the failing verification command. If a change cannot be verified, undo only that change and preserve the user's edits and any needed warning.
5. Do not present the task as complete until verification passes or the remaining failure is clearly reported as unrelated or blocked.

## Final Report

The final report comes after Phase 3 verification.

- Changed files by module.
- Problems fixed in code and any still open, with the affected symbol and reason.
- Comments added, rewritten, or removed.
- Verification commands and outcomes.
- Skipped verification with reasons.
- Remaining risk, especially if a verification failure is unrelated or blocked.

## Common Mistakes

- Removing a warning while leaving the same hidden prerequisite in place.
- Leaving experimental comments after a rewrite.
- Changing a caller outside the requested file to make the example easier to explain.
