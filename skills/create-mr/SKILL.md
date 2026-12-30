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

If no template is found, use the outline in step 5.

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

Keep the repository template whenever it exists. Otherwise use the body outline in [`poteto-mode/playbooks/opening-a-pr.md`](references/pstack-adapter.md). Use only its writing guidance. This step never rebases, stacks, commits, or opens a PR.

Apply [`technical-writing`](references/pstack-adapter.md) to the reviewer briefing. With no guide or template, use these sections.

- **Why** describes the problem and the change a user will notice.
- **Changes** identifies affected callers and any tradeoff the reviewer needs to judge.
- **Verification** records the revision, environment, commands, expected behavior, observed results, and unverified areas. Use a table for multiple scenarios.
- **Risks** covers compatibility, migration, and rollback when relevant.

For a complex change, link the entry points and explain the invariant a reviewer should check. Use a diagram when a change in ordering or ownership is hard to see in the diff.

Evidence requirements:

- Derive diagrams from the reviewed implementation. For asynchronous or cross-process changes, distinguish requests, notifications, waits, and return points, including relevant failure and cancellation paths. A diagram explains implementation; execution evidence proves behavior.
- Tie code, diagrams, and verification conclusions to the reviewed version. Label historical results with their applicable scope. Record actual commands and outcomes, or link runs containing exit codes and pass/fail counts; distinguish passed, failed, and not-run checks from planned verification.
- For a bug fix, explain how the check exposes the original defect. For performance claims, use [`benchmark-checklist`](references/pstack-adapter.md) to check comparability and completed work. Link the before and after runs or state the evidence gap.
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
