---
name: clean-code
description: Use after writing or changing code, before reporting completion or committing, or when asked to self-review a diff, file, or module. Check behavior, readability, error handling, duplication, and AI-generated noise. Standalone reviews are read-only by default.
argument-hint: "[scope]"
arguments:
  - scope
---

# Clean Code

Review the change once from the caller's point of view. What could break, and what might the next maintainer misunderstand?

## Set the scope

- During implementation, review the code and tests changed for this task. Separate your edits from pre-existing work, even in the same file.
- For a standalone review, follow the requested `$scope` (diff, file, module, or package). With no target, review the diff from the requested base or the merge base with the target branch, including staged, unstaged, and relevant untracked files. If there is no diff, stop. An explicit file can be reviewed unchanged.
- Read callers and tests for context. Keep findings and fixes within scope. A standalone review leaves files and the index untouched unless the user asks for fixes.

## Review the change

1. **Behavior.** State the intended outcome to yourself. Trace a normal input, a boundary case, and a failure through the changed code to a caller. Check return values, side effects, and the tests that would catch a regression. Prioritize a demonstrated failure over a style concern.
2. **AI-generated noise.** If the host exposes `deslop` from `cursor-team-kit`, use its checks on this scope only. Reuse any findings for the same diff. Skip its edit instructions during review. Without it, look for redundant comments, defensive checks or catches on trusted paths, type escapes such as `as any`, needless nesting, and departures from nearby conventions. Confirm the input is trusted before questioning a guard.
3. **Maintainability.** Use the relevant questions below. Report a concrete consequence, such as two copies of a rule drifting apart. Omit interchangeable style choices.

| Question | Guide |
| --- | --- |
| Can a caller tell what a name promises, including units and state? | [Naming](references/naming.md) |
| Does a function hide a second responsibility or an unexpected effect? | [Functions](references/functions.md) |
| Is a decision duplicated, or does an abstraction make it harder to follow? | [Abstractions](references/abstractions.md) |
| Can callers distinguish failure from a valid empty result? | [Error handling](references/error-handling.md) |
| Does a comment explain a real constraint or compensate for confusing code? | [Comments](references/comments.md) |

For a questionable comment, consult `docs-code` in read-only mode at that symbol if available. Otherwise use the comments guide. Keep one finding per cause, even when several checks flag it.

If a suggestion depends on a path being unused, apply [Prove Code Is Unused](references/prove-code-is-unused.md). Leave the code in place. Use `fire` for a separate unused-code investigation when requested.

## Resolve and verify

During implementation or an explicit fix request, correct only confirmed, local issues within the authorized task. Preserve behavior except where the requested behavior requires a fix. Leave broader refactors and uncertain changes as findings. Never stage changes as part of review.

Reuse verification that covers the exact code reviewed. For a fix, compare a focused check before and after and inspect the final diff. If the fix introduces a regression, undo only that fix. Report pre-existing failures and gaps separately. Verification ends the review. Do not start another cleanup cycle.

## Report

Lead with open findings in order of impact. Give the location (`file:line`), triggering case, consequence, and smallest useful correction. For example, “`orders.ts:42` returns an empty list on timeout, so the caller displays ‘no orders’ and skips retry. Propagate the timeout.”

If nothing actionable remains, say so briefly. Mention any fixes, checks and gaps. When reviewing your own implementation, fold this into the task summary.
