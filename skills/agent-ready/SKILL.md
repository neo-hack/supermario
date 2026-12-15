---
name: agent-ready
description: Make a codebase agent-friendly in four modes that run alone or hand off to each other. audit (the default, read-only) scores layering, guardrails, and test discovery with evidence. plan turns findings into a target architecture and a stacked PR plan. implement executes an approved plan only with explicit authorization and never merges. review checks an implementation against its plan and returns a ranked fix list. Generates HTML architecture reports in both workflows. Prefers pstack autopilot-stack when available and works locally without pstack. Use for /agent-ready, "is this repo agent-friendly", "audit the architecture for agents", "plan an agent-friendly refactor", "implement the agent-ready plan", or "review the architecture implementation".
disable-model-invocation: true
---

# Agent ready

The goal is a repo where a change that looks right from one file is right for the whole repo. The judge is an agent that sees only the files it opened, copies the nearest example, and takes the shortest path that compiles.

## Pick a mode

Use `$agent-ready audit`, `$agent-ready plan`, `$agent-ready implement`, or `$agent-ready review`. Resolve playbooks, references and scripts relative to this skill directory. Run repo checks from the target repository. Use a scratch copy for checks that write files.

| Mode | Run it when | It may write | Playbook |
|---|---|---|---|
| audit | No mode is named, the request is unclear, or the operator asks how agent-friendly the repo is | Nothing tracked. Report in the reply and in scratch. | `playbooks/audit.md` |
| plan | The operator asks for a target architecture or a PR plan | Documents only | `playbooks/plan.md` |
| implement | The operator explicitly authorizes a named plan and scope | Code on local branches, inside the authorized PRs | `playbooks/implement.md` |
| review | An implementation exists to check | Nothing tracked. Fix list in scratch, or in the repo on request. | `playbooks/review.md` |

- A bare invocation starts with a read-only audit. With pstack, guide the operator through the full journey below, stopping at each decision. A request for the full workflow follows the same sequence with either toolset. A named mode stops at its handoff. Never infer implement.
- Implement needs explicit authorization for the plan and scope. Keep work local unless the operator explicitly authorizes pushing or opening draft PRs. Approval of a plan is not authorization to build it. Quote the authorization in the implement report.
- A mode never raises its own permissions. Moving from audit or plan to implement needs a new authorization.

Open the playbook, copy its steps into the todo list, and keep any step you skip as `skip: <reason>`.

## Standalone entry and handoff

| Mode | Handoff in | Standalone start | Handoff out |
|---|---|---|---|
| audit | None | The repo you are in | Audit report: verdict, scorecard, ranked findings, mistake classes, test-discovery rows |
| plan | Audit report | Runs a scoped audit first and says so | Target proposal, then a PR plan |
| implement | Approved plan plus authorization | Stops and offers plan mode | Branches at merge-ready, evidence per PR |
| review | Plan plus commit range | Finds the range in git and reviews against the operator's goal and the rules | Ranked fix list |

The full journey, with the operator's decisions in brackets:

audit [reads the verdict] → plan target [settles decisions] → plan PRs [authorizes implement] → implement → review [agrees on the fix list] → implement fixes → review the touched tracks → implement lock-in and close.

## Rules in every mode

1. **Stay on the operator's goal.** Restate it at the start of the mode and in the final reply. After a side question, answer it and return to the goal.
2. **Evidence, not reading.** Every finding carries a file and line and the command output that shows it. Recheck yourself the numbers a conclusion rests on. Label anything unchecked *inferred*.
3. **A guardrail counts only when it bites.** Show it failing on a real past mistake and try its obvious bypasses.
4. **One writer per tree.** Run probes, base-revision runs, and live lanes in their own worktree or scratch copy. Never edit, or run long gates, in a tree another agent is changing. When the operator says another agent is fixing an area, leave that area out of the verdict.
5. **Relay every result.** When a lane, subagent, or background job finishes, report it in the same turn.
6. **Find it yourself first.** Get the branch, the commit range, and the code location from git before asking the operator.
7. **No merges, ever.** Push or open PRs only when the authorization says so. Green CI is not verification. A gate whose evidence is missing is reported as unverified.
8. **Proposal only outside implement.** A routed skill that edits code, such as pstack `correct`, stops at its proposal.

## Choose the workflow

Run `scripts/preflight.sh` before choosing tools. It reports the preferred execution playbook and available integrations. Set `PSTACK_ROOT` to the directory containing pstack’s `skills/` to select a specific installation.

Use the pstack column first for available steps. Use the native column for missing tools and document the gap. A failed check is evidence to investigate. Never bypass a failed check by switching workflows. Both workflows observe the same permissions, verification requirements and report formats.

| Need | Native method | With pstack |
|---|---|---|
| Explorer and reviewer briefs | `references/briefs.md` | `how` explorer prompt |
| Design red flags | `references/scorecard.md` › Red flags | `architect` design red flags |
| Mistake mining | `playbooks/audit.md` step 5 | `correct`, proposal only |
| Plan format and check | `references/plan-template.md` | `poteto-mode` multi-phase plan and `check-plan.mjs` |
| Target proposal | `playbooks/plan.md` part A | `technical-writing` and `unslop` |
| PR coordination | Local branches with one owner per PR | `poteto-mode` → `autopilot-stack` |
| Building one PR | `playbooks/implement.md` › Build one PR | `poteto-mode` refactoring and bug-fix playbooks |
| Adversarial review | `playbooks/review.md` tracks | `interrogate` |
| Closing lessons | `playbooks/implement.md` › Close | `reflect` |

Resolve `<pstack>` to the reported root. In Claude Code, read its `docs/harness/claude-code.md` first if present. Read each selected skill’s SKILL.md before using it. These playbooks cannot expand the authorized scope.

When the host supports delegation and the operator permits it, run independent lanes in parallel. Otherwise run them one at a time and write each result to scratch before starting the next.

## Where output goes

- Scratch: `${TMPDIR:-/tmp}/agent-ready/<repo>/<date>/`.
- Repo documents, in plan mode or when the operator asks: the repo's existing plans or design folder, else `docs/agent-ready/`.
- Both workflows produce an HTML audit and an HTML comparison by default, following `references/html-report.md`. Keep editable plans and review fix lists in Markdown. Honor an explicit format request.

## Reply

Lead with the answer. Then give the output path, the evidence with each claim marked verified or *inferred*, and the decision the operator has to make or the next mode. No long dashes, no filler.

## Files

- `playbooks/` has one file per mode.
- `references/repo-preflight.md` lists repo facts that broke plans before, each with its check.
- `references/scorecard.md` has the agent-friendliness questions and the red flags.
- `references/test-discovery.md` covers test placement, focused runs, and migration evidence.
- `references/briefs.md` holds the explorer and reviewer brief templates.
- `references/plan-template.md` is the native PR plan skeleton and its self-check.
- `references/html-report.md` defines the shared HTML reports and rendering checks.
- `scripts/preflight.sh` reports tools and optional integrations.
- `scripts/repo-facts.sh` prints branch, CI, and lint facts. It is read-only.
- `scripts/check-test-inventory.py` compares normalized test IDs before and after a move.
