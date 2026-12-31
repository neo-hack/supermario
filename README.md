# Supermario

[![skills.sh](https://skills.sh/b/neo-hack/supermario)](https://skills.sh/neo-hack/supermario)

A collection of agent skills for documentation, code annotation, visual mockups, and development workflows.

## Skills

| Skill | Description | Gitmoji | Status |
| --- | --- | --- | --- |
| [agent-ready](skills/agent-ready/SKILL.md) | Follow a common edit to find misleading examples, hidden dependencies and hard-to-find tests. Plan structural improvements and check that the next agent can make the edit safely. Supports [repeat audits](skills/agent-ready/references/audit-baseline.md) and optional [pstack principles](skills/agent-ready/references/principles.md). Invoke explicitly. | `:building_construction:` | ✅ Available |
| [changeset](skills/changeset/SKILL.md) | Create Changesets release notes from package metadata and the diff. Invoke explicitly. | `:memo:` | ✅ Available |
| [ci](skills/ci/SKILL.md) | Set up developer tooling including ESLint, Changesets, Husky, lint-staged, GitHub workflows, templates, and commitizen. | `:construction_worker:` | ✅ Available |
| [clean-code](skills/clean-code/SKILL.md) | Simplify live code in successive Clean Code passes without changing behavior. | `:recycle:` | ✅ Available |
| [codemermaid](skills/codemermaid/SKILL.md) | Generate interactive multi-page HTML codebase courses with Mermaid diagrams, architecture walkthroughs, and module dependency tutorials. | `:memo:` | ✅ Available |
| [create-mr](skills/create-mr/SKILL.md) | Create a GitHub pull request from the current branch, respecting project PR templates. | `:twisted_rightwards_arrows:` | ✅ Available |
| [create-tone](skills/create-tone/SKILL.md) | Learn your voice from your own conversation history and create a personal tone.md for multilingual rewriting. | `:speech_balloon:` | ✅ Available |
| [docs-code](skills/docs-code/SKILL.md) | Maintain code comments with scoped structural improvements, preserving useful contracts and constraints. | `:bulb:` | ✅ Available |
| [fast-commit](skills/fast-commit/SKILL.md) | Stage all changes and commit with an automatically selected message. | `:wrench:` | ✅ Available |
| [fire](skills/fire/SKILL.md) | Investigate dead code and report duplicates. Use [optional pstack guidance](skills/fire/references/dead-code-risk.md) for uncertain cases and [swarm](skills/fire/references/parallel-analysis.md) for parallel checks across packages. Read-only by default. | `:fire:` | ✅ Available |
| [in-your-own-words](skills/in-your-own-words/SKILL.md) | Restate the user's goal and problem when it helps align on the intended outcome. | `:speech_balloon:` | ✅ Available |
| [maintain-docs](skills/maintain-docs/SKILL.md) | Maintain README, PRODUCT, FEATURES, ARCHITECTURE, CONTRIBUTING, and TUTORIAL from repository facts. | `:memo:` | ✅ Available |
| [maintain-notes](skills/maintain-notes/SKILL.md) | Verify engineering notes against the code, delete what no longer holds, and merge the rest into decisions, follow-ups, and directions. | `:memo:` | ✅ Available |
| [mario-mode](skills/mario-mode/SKILL.md) | Build, polish, refactor, redesign, or match a reference across web, Expo, and SwiftUI, including motion and gesture checks. | `:art:` | ✅ Available |
| [mockup](skills/mockup/SKILL.md) | Create framed PNG screenshot mockups from images, URLs, or local HTML in Chrome, Safari, iPhone, or iPad frames. | `:camera_flash:` | 🚧 WIP |
| [principle-less-is-more](skills/principle-less-is-more/SKILL.md) | Prefer the smallest sufficient product, UI, code, or prompt surface, with every added element serving a demonstrated need. Invoke explicitly. | `:bulb:` | ✅ Available |
| [principle-prove-code-is-unused](skills/principle-prove-code-is-unused/SKILL.md) | Check whether a supported input or consumer still needs the code. Shared by `fire`, `agent-ready` and `clean-code`. | `:mag:` | ✅ Available |
| [qa](skills/qa/SKILL.md) | Systematically QA test a web page with agent-browser, record evidence, and produce Markdown and HTML reports. | `:mag:` | 🚧 WIP |
| [request-plan-review](skills/request-plan-review/SKILL.md) | Convert markdown plan/spec files into styled HTML review pages with code highlighting, Mermaid diagrams, inline comments, and a theme toggle. | `:mag:` | ✅ Available |
| [use-my-tone](skills/use-my-tone/SKILL.md) | Rewrite or translate text in your voice using your existing personal tone.md. | `:speech_balloon:` | ✅ Available |
| [ux-explore](skills/ux-explore/SKILL.md) | Systematically explore a web page's interactive elements, record interactions, and produce a UX audit report. | `:compass:` | 🚧 WIP |
| [what-have-done](skills/what-have-done/SKILL.md) | Summarize the full session by default, or changes since its last completed report when incremental mode is requested. | `:memo:` | ✅ Available |

Mario Mode includes its seven UI playbooks and the Less Is More principle. It looks up optional design skills such as `emil-design-eng` by name through your agent. For engineering guidance, see [Optional pstack integration](#optional-pstack-integration).

## Quick Start

### Claude Code plugin

Add this repository as a local Claude Code plugin marketplace, then install the
Supermario plugin into the current project scope:

```bash
claude plugin marketplace add ./ --scope project
claude plugin install supermario@supermario-marketplace --scope project
```

Validate the plugin manifest:

```bash
pnpm plugin:validate
```

After restarting Claude Code, Supermario skills are available as namespaced
plugin skills, for example:

```text
/supermario:mockup
```

The marketplace installs `plugins/supermario`, a lightweight plugin wrapper
around the repository's `skills/` directory.

### skills.sh

Install all skills into your agent environment:

```bash
npx skills add neo-hack/supermario
```

Then ask your agent to use a skill:

```text
Use the mockup skill to wrap this screenshot in a Chrome frame.
```

Review skills before installing. The skills.sh ecosystem runs routine security audits, but cannot guarantee the quality or security of every skill.

### Optional pstack integration

Run the same Supermario commands with or without pstack. Skills with a matching guide read it when the decision comes up. If the guide is missing, they use local instructions. Supermario bundles synced pstack skills directly in `skills/` (with a converged T3 Code adapter in [skills/_shared/t3-adapter.md](skills/_shared/t3-adapter.md)), so full installations find sibling pstack guides with no setup. Standalone single-skill installs fall back to `~/.agents/skills`, and `PSTACK_ROOT` overrides both.

| Task | What pstack contributes | What Supermario keeps |
| --- | --- | --- |
| Write docs or release notes | `technical-writing` and `unslop` | Project facts, document structure, package names, and release impact |
| Prepare a PR or diagnose CI | The PR outline and bug reproduction steps | Repository templates, check status for the current commit, and authorization to publish or repair |
| Refactor or explain code | Reader load, `how`, and `why` | Edit boundaries, rollback, and source evidence |
| Build or change UI with `mario-mode` | Feature planning, refactoring, pixel comparisons, and `blast-radius` | Playbook selection, design approvals, and checks on the target platform |
| Split independent work | `swarm` for modules, reviewers, or batches of notes | File ownership, coverage checks, and the final report |
| Check a user journey | Behavior and verification principles | Browser evidence, supplied scenarios, and scoring |

The [shared adapter](skills/_shared/pstack-adapter.md) explains how to use an installed guide within the current host's permissions. A guide cannot authorize a push, a provider change, or new access to user history.

## Development

Skills are authored in `skills/<name>/SKILL.md` and mirrored into `.agents/skills/` for local agent consumption.

Clone and explore:

```bash
git clone git@github.com:neo-hack/supermario.git
```

Each skill directory contains its own `SKILL.md` with usage instructions, workflow steps, and examples.

### Reusing pstack guides

Link the adapter into the skill that needs it. Keep the trigger, expected result, and local fallback beside the decision.

```bash
skill=skills/my-skill
mkdir -p "$skill/references"
ln -s ../../_shared/pstack-adapter.md "$skill/references/pstack-adapter.md"
```

In `SKILL.md`, use the pstack skill name or the file path relative to its `skills/` directory as the link label.

```markdown
For disputed design intent, use [`why`](references/pstack-adapter.md).
If unavailable, inspect the introducing diff and label any inference.
```

Run `node --test tests/skills/shared-guides.test.js` to check links and standalone copies. Set `PSTACK_TEST_ROOT` to a full pstack checkout to check named links against the installed files too.

`skills add` copies the linked Markdown file into individual skill installations. For a manual copy, use `cp -RL` to include the file. Refresh copied skills after changing the adapter.

## Contributing

Open an issue or pull request at [github.com/neo-hack/supermario](https://github.com/neo-hack/supermario).

---

Built with love ฅ(=｀ω´=)ฅ
