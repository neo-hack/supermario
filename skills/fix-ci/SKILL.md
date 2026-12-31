---
name: fix-ci
description: Use when asked to check GitHub pull request or merge request CI status, diagnose or repair failures, or continuously monitor CI, including checks that are still pending.
---

# Fix CI

Use this workflow to inspect, repair, and follow GitHub CI from evidence. Treat "MR" and "PR" as the same GitHub pull request unless the repository uses another hosting provider.

## Requested Scope

Use the current request and existing authorization to choose the scope:

- **Status only:** collect CI status once and report it. Do not edit, push, or schedule monitoring.
- **Repair:** investigate failures, verify a targeted fix, and push within the authorized scope. Report rerun status without automatically scheduling ongoing monitoring.
- **Continuous follow-up:** monitor pending checks and reruns until the requested checks finish. Repair failures only when repair is also authorized; otherwise report them. This skill owns any cron or heartbeat needed for the requested follow-up.

A handoff from `create-mr` carries the user's existing scope; it does not add authorization or require asking again. Monitoring can start before any failure or repair push. It does not authorize merging the PR.

## Preconditions

Require a git repository with a GitHub remote, `gh` installed and authenticated, and a branch associated with a pull request. If no PR is specified, resolve the current branch's PR first:

```bash
gh pr view --json number,url,headRefName,baseRefName,state,statusCheckRollup
```

If `gh` is missing or unauthenticated, stop and report the exact blocker.

## Workflow

### 1. Collect CI Evidence

Do not edit files yet. Fetch the PR and workflow state:

```bash
gh pr view <pr> --json number,url,headRefName,baseRefName,headRefOid,statusCheckRollup
gh run list --branch <headRefName> --limit 20 --json databaseId,displayTitle,workflowName,headSha,status,conclusion,createdAt,updatedAt,url
```

[Check Which Version Was Tested](references/check-which-version-was-tested.md) by comparing each run's `headSha` with the PR's current `headRefOid`. For a status-only request, report this snapshot and stop. If checks are pending without a confirmed failure, proceed to step 5 only when continuous follow-up was requested. Pending, cancelled, skipped, or missing checks alone are not evidence of a code defect.

For each failed or cancelled run that belongs to the PR head SHA, inspect jobs and logs:

```bash
gh run view <run-id> --json databaseId,displayTitle,workflowName,headSha,status,conclusion,jobs,url
gh run view <run-id> --log-failed
```

Capture the failing workflow name, job name, step name, command, exit code, and the first actionable error. If the logs are too large, search within them for `error`, `failed`, `Exception`, `Traceback`, `ERR!`, `not found`, and compiler or test runner failure markers.

Continue to repair only when authorized. Otherwise report the failure evidence without changing code.

### 2. Diagnose the failure

Use [`principle-fix-root-causes`](references/pstack-adapter.md) to locate the first wrong decision. For a regression, use [`why`](references/pstack-adapter.md) to check the intent of the introducing change.

Follow the reproduction and verification steps of [`poteto-mode/playbooks/bug-fix.md`](references/pstack-adapter.md) within the requested scope. Without those guides, compare the failing job to a passing run and test one explanation at a time.

Never patch from a log fragment alone. Confirm the cause with a reproduction or job evidence that distinguishes it from other explanations. Replay the same command after the smallest supported fix. A local pass still needs confirmation on CI.

If three fixes fail, stop and ask for direction. Keep commits, pushes, and monitoring under steps 4 and 5.

### 3. Reproduce Locally

Prefer running the same command CI ran. Derive package manager and scripts from repo files instead of guessing:

```bash
git status --short --branch
rg -n "name:|run:|uses:" .github/workflows
test -f package.json && cat package.json
```

Run the smallest matching check first, then broaden only as needed. Examples:

```bash
pnpm test -- --runInBand
pnpm lint
pnpm typecheck
npm test
pytest <path>
go test ./...
```

If the failure is environment-only and cannot be reproduced locally, document what was verified and add diagnostics or a targeted CI-safe fix based on evidence from the logs.

### 4. Fix, Verify, and Push

Before editing, confirm the worktree state and avoid overwriting unrelated user changes:

```bash
git status --short
```

After the fix, run the local reproduction and any adjacent checks needed to prove no nearby behavior broke. Then push the current branch:

```bash
git status --short
git diff
git push
```

If the branch has no upstream, use:

```bash
git push -u origin HEAD
```

Report only verification commands that actually ran and their outcomes.

### 5. Follow CI When Requested

For continuous follow-up, watch both initial checks and reruns after a repair. For a one-time repair, read the current rerun status and report it without creating a monitor. A successful local check or push does not establish that remote CI passed.

For requested background or scheduled follow-up, use the host's supported automation tool and scheduling rules. Reuse an existing monitor for this PR rather than creating a duplicate. When running in the Codex app, use `automation_update` if available, or discover it through the host's tool discovery mechanism.

If no supported automation tool is available, continue in the current session where possible and report the background-monitoring limitation. Do not claim a monitor exists or silently substitute another scheduling mechanism.

Choose automation type:

- Use `heartbeat` for same-thread follow-up when the host supports it.
- Use `cron` when the user requests standalone scheduled monitoring and the host supports it. Preserve any interval already specified by the user.

Set the automation prompt to include:

- PR number or URL.
- Repository path.
- Head and base branches, tracked head SHA, and the authorized monitoring and repair scope.
- Instruction to recheck PR identity, current head SHA, and local worktree state before acting. Inspect logs for the matching execution; advance the tracked SHA after an authorized repair push, and report unexpected branch or commit changes instead of silently switching targets.
- Instruction to repeat evidence collection and, when authorized, systematic debugging, a minimal fix, local verification, and push. Keep the same monitor while requested checks remain pending or a repair needs verification.
- Instruction to handle failures within the authorized scope before reporting the final result and stopping/removing the monitor. An authorized repair still needs its new CI result. Finish when the requested checks reach a final result with no further authorized repair to perform, or when the user cancels. Missing checks or PR merge alone do not prove CI passed. If permissions or repeated failures block further repair, report the blocker and stop automatic writes.

Use the automation tool to create or update the monitor; do not hand-write raw automation directives in the final response. Report only the monitoring state actually established.

## Reporting

Keep the final response concise:

- PR/MR inspected.
- Failed workflow/job/step and root cause.
- Files changed.
- Verification run.
- Push result.
- Current CI status and monitoring state: not requested, active in-session, scheduled, completed, or blocked.
