---
name: agent-ready
description: Make a repository or one package agent-friendly. Trace a representative edit from the nearest example to the code and tests. Find hidden steps, misleading boundaries and mistakes that pass unnoticed. Audit is read-only by default. Plan structural improvements, implement explicitly approved work or review whether the same edit is safer. Supports repeat audits and handoff for PRs in an agent-ready plan. Use for /agent-ready, "is this repo agent-friendly", "audit changes since the last run", "plan an agent-friendly refactor", "implement the agent-ready plan" or "review the agent-ready changes".
disable-model-invocation: true
---

# Agent ready

The goal is a repo where a change that looks right from one file is right for the whole repo. The judge is an agent that sees only the files it opened, copies the nearest example, and takes the shortest path that compiles.

Start with a concrete edit that agent would make. Can it find the owner, follow a good example, make the whole change and discover how to check it? Tie each proposed improvement to a place where that path misleads the agent. Keep the nine [scorecard](references/scorecard.md) questions as the audit criteria. Principles guide decisions. CI and delivery facts provide context for the work in scope.

## Pick a mode

Use `$agent-ready audit`, `$agent-ready plan`, `$agent-ready implement`, or `$agent-ready review`. Resolve playbooks, references and scripts relative to this skill directory. Run repo checks from the target repository. Use a scratch copy for checks that write files.

| Mode | Run it when | It may write | Playbook |
|---|---|---|---|
| audit | No mode is named, the request is unclear, or the operator asks how agent-friendly the repo is | Scratch by default. Save the shared baseline only on explicit request. | `playbooks/audit.md` |
| plan | The operator asks for a target architecture or an agent-ready PR plan | Local Markdown plans in the repo's plans folder. No staging or commits. | `playbooks/plan.md` |
| implement | The operator explicitly authorizes a named plan and scope | Code on local branches, inside the authorized PRs | `playbooks/implement.md` |
| review | An implementation exists to check | Nothing tracked. Fix list in scratch, or in the repo on request. | `playbooks/review.md` |

- A bare invocation runs the read-only audit and stops at the verdict, even with pstack installed. A request for the full workflow follows the sequence below, stopping at each decision. A named mode stops at its handoff. Never infer implement.
- `$agent-ready` and `$agent-ready audit` select incremental or full coverage automatically. Use `$agent-ready audit --full` for a fresh scorecard or `$agent-ready audit --diff` to focus on changes. In both workflows follow `references/audit-baseline.md` and trace indirect effects before reusing scores.
- To onboard a package, run `$agent-ready audit --scope packages/editor` or `$agent-ready plan --scope packages/editor`. Accept one directory relative to the Git root. Keep the same scope through the handoff. Score edits in that directory and follow dependencies and consumers across the repo. Both `--full` and `--diff` apply within the selected scope.
- Implement needs explicit authorization for the plan and scope. Keep work local unless the operator explicitly authorizes remote actions such as pushing, opening draft PRs or changing a PR base. Approval of a plan is not authorization to build it. Quote the authorization in the implement report.
- Use `references/guided-shipping.md` only for PRs identified in an agent-ready plan or its implementation log. A general PR question does not trigger this skill. Start follow-ups with a read-only status check. Resume writes only within authorized implement scope. The operator always merges.
- A mode never raises its own permissions. Moving from audit or plan to implement needs a new authorization.

Open the playbook, copy its steps into the todo list, and keep any step you skip as `skip: <reason>`.

## Standalone entry and handoff

| Mode | Handoff in | Standalone start | Handoff out |
|---|---|---|---|
| audit | None | The repo you are in | Audit report: verdict, scorecard, ranked findings, mistake classes, test-discovery rows |
| plan | Audit report | Runs a scoped audit first and says so | Target proposal, then a PR plan |
| implement | Approved plan plus authorization | Stops and offers plan mode | Evidence per PR, the next operator action and blocked dependents |
| review | Plan plus commit range | Finds the range in git and reviews against the operator's goal and the rules | Ranked fix list |

The full journey, with the operator's decisions in brackets:

audit [reads the verdict] → plan target [settles decisions] → plan PRs [authorizes implement] → implement → review [agrees on the fix list] → implement fixes → review the touched tracks → implement lock-in and close.

## Rules in every mode

1. **Stay on the operator's goal.** Restate it at the start of the mode and in the final reply. After a side question, answer it and return to the goal.
2. **Evidence, not reading.** Every finding carries a file and line and the command output that shows it. Recheck yourself the numbers a conclusion rests on. Label anything unchecked *inferred*.
3. **A guardrail counts only when it bites.** Show it failing on a real mistake or demonstrated bypass and try the obvious alternatives.
4. **One writer per tree.** Run probes, base-revision runs, and live lanes in their own worktree or scratch copy. Never edit, or run long gates, in a tree another agent is changing. When the operator says another agent is fixing an area, leave that area out of the verdict.
5. **Relay every result.** When a lane, subagent, or background job finishes, report it in the same turn.
6. **Find it yourself first.** Get the branch, the commit range, and the code location from git before asking the operator.
7. **No merges, ever.** Push or open PRs only when the authorization says so. Green CI is not verification. A gate whose evidence is missing is reported as unverified.
8. **Proposal only outside implement.** A routed skill that edits code, such as pstack `correct`, stops at its proposal.

## Choose the workflow

Run `scripts/preflight.sh` before choosing tools. Its `execution` line reports capability only. Use the reported paths for individual guides and the reported root for `<pstack>`. When a pstack method applies, read [Host compatibility](references/pstack-adapter.md#host-compatibility) once and use the selected guide. If the adapter or guide is unavailable, use the native method.

The independent `cleanup` line gives the path to the optional `fire` skill or `native`. Only [verify suspected dead code](references/principles.md#verify-suspected-dead-code) when a stale example or unused path could mislead the sampled edit. Discovery alone starts no scan and adds no scorecard row.

In every mode use [Principles](references/principles.md) to select guidance by decision. Read only the matching skills from the reported paths, even on the local route. Fall back per missing principle. Finding a principle never selects a plan template, starts a swarm or changes permissions.

Use pstack tools where available and applicable. Choose local execution when requested or when the planned checks do not fit the hosted workflow. Local execution can use principles and individual tools without invoking `poteto-mode`. Never bypass a failed check by switching workflows. Both routes observe the same permissions, verification requirements and report formats.

| Need | Native method | With pstack |
|---|---|---|
| Explorer and reviewer briefs | `references/briefs.md` | `how` explorer prompt |
| Change impact before reuse | `references/audit-baseline.md` › Trace indirect effects | `blast-radius` on the changed behavior, then the same scope check |
| Design red flags | `references/scorecard.md` › Red flags | `architect` design red flags |
| Mistake mining | `playbooks/audit.md` step 5 | `correct`, proposal only |
| Plan format and check | `references/plan-template.md` | `poteto-mode` multi-phase plan and `check-plan.mjs` only when the planned scenarios and metrics fit |
| Target proposal | `playbooks/plan.md` part A | `technical-writing` and `unslop` |
| PR coordination | Local branches with one owner per PR | `poteto-mode` → `autopilot-stack` |
| Operator handoff | `references/guided-shipping.md` | Same handoff. Use the retarget and verification guidance in `shipping.md` without its merge or auto-merge actions. |
| Building one PR | `playbooks/implement.md` › Build one PR | `poteto-mode` refactoring and bug-fix playbooks |
| Adversarial review | `playbooks/review.md` tracks | `interrogate` |
| Closing lessons | `playbooks/implement.md` › Close | `reflect` |

In Claude Code, read `<pstack>/docs/harness/claude-code.md` first if present.

When the host supports delegation and the operator permits it, run independent lanes in parallel. Otherwise run them one at a time and write each result to scratch before starting the next.

## Where output goes

- Use `${TMPDIR:-/tmp}/agent-ready/<repo>/<date>/` for scratch. For scoped runs append `scopes/<scope>/` inside scratch and the plans folder, using the directory validated by the baseline helper. Put the exact scope in every report and plan.
- In plan mode, save the Markdown target and plan in the repo's existing plans or design folder, falling back to `docs/agent-ready/`. Honor an explicit destination. Keep them self-contained and local. Never stage, commit or publish them as part of planning.
- Keep HTML reports, review notes, raw evidence and logs in scratch unless the operator requests another destination. Both rules apply to pstack templates too.
- The only shared audit state is `docs/agent-ready/baseline.json` in the target repo. Preview it in scratch. Saving requires explicit approval and never stages, commits or pushes it.
- Both workflows produce an HTML audit and an HTML comparison by default, following `references/html-report.md`. Keep editable plans and review fix lists in Markdown. Honor an explicit format request.

## Reply

Lead with the answer. Then give the output path, the evidence with each claim marked verified or *inferred*, and the decision the operator has to make or the next mode. No long dashes, no filler.

## Files

- `playbooks/` has one file per mode.
- `references/principles.md` maps decisions to optional pstack principles, native fallbacks and verification rules.
- `references/repo-preflight.md` lists repo facts that broke plans before, each with its check.
- `references/scorecard.md` has the agent-friendliness questions and the red flags.
- `references/audit-baseline.md` defines audit scope, evidence reuse and the shared file.
- `references/test-discovery.md` covers test placement, focused runs, and migration evidence.
- `references/briefs.md` holds the explorer and reviewer brief templates.
- `references/plan-template.md` is the native PR plan skeleton and its self-check.
- `references/guided-shipping.md` covers handoff, resuming a stack and confirming delivery.
- `references/html-report.md` defines the shared HTML reports and rendering checks.
- `scripts/preflight.sh` reports tools and optional integrations.
- `scripts/repo-facts.sh` prints branch, CI, and lint facts. It is read-only.
- `scripts/audit-baseline.py` combines Git changes with traced consumers and prepares or saves a verified baseline.
- `scripts/check-test-inventory.py` compares normalized test IDs before and after a move.
- `scripts/check-pr-stack.py` checks one GitHub chain against its intended target, read-only.
