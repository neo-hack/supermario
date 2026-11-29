---
name: create-mr
description: Use when creating a GitHub pull request or merge request from the current branch, especially when a project PR template may exist.
---

# Create MR

Create a GitHub pull request from the current branch by reading the repository state, respecting any PR template, verifying the created PR, and reporting its current CI status.

## Workflow

### 1. Detect PR Template

Search for a PR template in this order:

1. `.github/PULL_REQUEST_TEMPLATE.md`
2. `.github/PULL_REQUEST_TEMPLATE/*.md` (pick the first match)
3. `PULL_REQUEST_TEMPLATE.md`
4. `docs/PULL_REQUEST_TEMPLATE.md`

If a template is found, read it and use it as the base structure for the PR body. Preserve all template sections and fill them from the actual changes.

If no template is found, use the default body format below.

### 2. Gather Context

Run these checks, parallelizing file reads and git commands where possible:

```bash
git status
git diff --staged
git diff
git log --oneline -20
git remote -v
git branch --show-current
```

### 3. Analyze Changes

From the gathered context:

1. Summarize commits and diffs into a coherent narrative.
2. Identify the change type: feature, bugfix, refactor, docs, chore, or test.
3. Note verification evidence already present in the branch.

### 4. Check Changeset Requirement

Before pushing or creating the PR, check whether the repository uses Changesets:

```bash
test -d .changeset && test -f .changeset/config.json
rg -n '"@changesets/cli"|changeset' package.json pnpm-lock.yaml package-lock.json yarn.lock 2>/dev/null
```

If Changesets is not configured, skip this step.

If Changesets is configured, inspect the staged, unstaged, and unpushed
branch diff that will be included in the PR. When the diff includes any
meaningful content change to a versioned package or workspace —
including source code, skills, documentation, or configuration — and no
matching `.changeset/*.md` file is already included, add one before pushing
according to the repository's release conventions.

Read package names and release eligibility from package metadata and Changesets
config, choose the bump from the actual diff, and validate with the repository's
Changesets command.

Include any generated `.changeset/*.md` file in the branch before running `git push` and `gh pr create`.

### 5. Generate PR Title and Body

Language:

- Use English for the PR title and body by default, including the default template headings. The conversation language alone does not change this default.
- If the user requests Chinese or another language, use it for the title subject, prose, and default template headings. Preserve Conventional Commit types and scopes, code identifiers, commands, paths, and quoted error messages.
- If the repository explicitly requires a language and the user has not specified one, follow that requirement. Preserve the required structure and fields of any repository template.

Title requirements:

- 72 characters or fewer.
- Imperative mood.
- Conventional commit style: `<type>(<scope>): <short description>`.

Example:

```text
feat(auth): add OAuth2 login flow
```

Write for a reviewer who has the diff: lead with the problem and resulting behavior, then explain the key changes, scope and impact, relevant tradeoffs, and evidence. Avoid a file-by-file recap or a chronological work log. Link detailed logs and reports instead of pasting them into the body.

Apply this guidance within an existing repository template. Otherwise use the default body below. Remove placeholders and inapplicable sections; for a simple change, combine sections into a short explanation and verification result. Review guides, diagrams, and tradeoffs are conditional, not mandatory for every PR.

```markdown
## Why and behavior change

<The triggering scenario, concrete problem, and chosen approach.>

- Before: <Previous behavior under the same conditions>
- After: <Resulting behavior>

## Changes, scope and impact

- <1-3 key behavior or implementation changes>
- Scope and impact: <Affected modules, entry points, or consumers; relevant scope boundaries>

## Implementation and review guide

<For a complex flow, add a Mermaid diagram showing the changed steps or decisions.
If responsibilities or execution order changed substantially, compare before and after
and explain why the new flow produces the intended result.>

- Review entry points: <2-3 code links and what to inspect>
- Invariants: <Behavior that must remain true, such as no duplicate execution, stable identity, or resource cleanup>

## Tradeoffs

<Include only when a real choice was made: why this approach, its cost,
and alternatives a reviewer would reasonably ask about.>

## Verification

- Revision: <Tested commit; include the baseline when comparing behavior or performance>
- Environment: <Local, CI, or actual host; identify real and simulated boundaries>

| Scenario | Expected behavior | Execution and evidence | Actual result |
| --- | --- | --- | --- |
| <Normal path> | <Concrete expectation> | <Command, CI link, or run record> | <Observed result and status> |
| <Relevant failure or boundary path> | <Concrete expectation> | <Command, CI link, or run record> | <Observed result and status> |
| <Invariant or compatibility path> | <Behavior to preserve> | <Command, CI link, or run record> | <Observed result and status> |

<Add or remove rows according to risk. Put screenshots, videos, or report links
next to the claims they support.>

## Compatibility risks and unverified areas

- Compatibility: <Changes required in interfaces, data, error semantics, or consumers>
- Unverified: <Missing evidence, why it is missing, and which conclusions remain unconfirmed>
- Remaining risks: <Scenarios that could still be affected>
- Migration or rollback: <Include for incompatible changes or data migrations>
```

Evidence requirements:

- Derive diagrams from the reviewed implementation. For asynchronous or cross-process changes, distinguish requests, notifications, waits, and return points, including relevant failure and cancellation paths. A diagram explains implementation; execution evidence proves behavior.
- Tie code, diagrams, and verification conclusions to the reviewed version. Label historical results with their applicable scope. Record actual commands and outcomes, or link runs containing exit codes and pass/fail counts; distinguish passed, failed, and not-run checks from planned verification.
- For a bug fix, explain how the check exposes the original defect. For a performance claim, provide before/after measurements under comparable conditions and link the underlying records.
- Match verification to the affected boundary. Full-suite tests, real providers, deployed environments, and recordings are not universal requirements; state any missing evidence that limits the conclusion.

## Create the Pull Request

Use GitHub CLI:

```bash
gh pr create --title "<title>" --body "<body>"
```

If the body is large, write it to a temporary file and pass `--body-file`.

If the current branch has no remote tracking branch, push first:

```bash
git push -u origin HEAD
```

Then retry `gh pr create`.

## Verify

After creation, run:

```bash
gh pr view <number>
```

For machine-readable verification, prefer:

```bash
gh pr view <number> --json number,title,url,state,headRefName,baseRefName,headRefOid,statusCheckRollup
```

Capture the PR number, URL, head branch, base branch, and current head SHA. Report the available CI status once; pending or missing checks do not mean CI passed.

## CI Follow-up

Creating a PR alone ends after verification and the status report. This skill does not create cron, heartbeat, or other monitoring automations.

If the user has also requested ongoing CI monitoring or repair, continue with the `fix-ci` skill. Pass the PR identity, repository path, branches, head SHA, and the user's requested scope. Honor existing authorization without asking again. `fix-ci` owns the monitoring schedule, failure investigation, repairs, and verification of reruns.

Report the PR URL and current CI status. When continuing with `fix-ci`, state that follow-up explicitly; do not claim a monitor exists before it has been created.

## Common Mistakes

| Mistake | Fix |
| --- | --- |
| Ignoring a PR template | Search all supported template locations first. |
| Writing a title from memory | Base the title on the actual diff and commits. |
| Claiming tests passed without evidence | Record actual commands and outcomes in verification; label planned or unrun checks separately. |
| Omitting a required changeset | When Changesets is configured, any content change to a versioned package needs a `.changeset/*.md`. Skills and docs count too. |
| Forgetting to push the branch | Push with `git push -u origin HEAD`, then create the PR. |
| Starting monitoring just because a PR was created | Report current CI status once; use `fix-ci` for monitoring or repair already requested by the user. |
