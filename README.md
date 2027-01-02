# Supermario

[![skills.sh](https://skills.sh/b/neo-hack/supermario)](https://skills.sh/neo-hack/supermario)

A collection of agent skills for documentation, code annotation, visual mockups, and development workflows.

## Skills

| Skill | Description | Gitmoji | Status |
| --- | --- | --- | --- |
| [agent-ready](skills/agent-ready/SKILL.md) | Follow a common edit to find misleading examples, hidden dependencies and hard-to-find tests. Plan structural improvements and check that the next agent can make the edit safely. Supports [repeat audits](skills/agent-ready/references/audit-baseline.md) and optional [pstack principles](skills/agent-ready/references/principles.md). Invoke explicitly. | `:building_construction:` | ✅ Available |
| [changeset](skills/changeset/SKILL.md) | Create Changesets release notes from package metadata and the diff. Invoke explicitly. | `:memo:` | ✅ Available |
| [ci](skills/ci/SKILL.md) | Set up developer tooling including ESLint, Changesets, Husky, lint-staged, GitHub workflows, templates, and commitizen. | `:construction_worker:` | ✅ Available |
| [clean-code](skills/clean-code/SKILL.md) | Self-review changes for behavior, readability, error handling, and AI-generated noise before handoff. Standalone reviews are read-only by default. | `:recycle:` | ✅ Available |
| [codemermaid](skills/codemermaid/SKILL.md) | Generate interactive multi-page HTML codebase courses with Mermaid diagrams, architecture walkthroughs, and module dependency tutorials. | `:memo:` | ✅ Available |
| [create-mr](skills/create-mr/SKILL.md) | Create a GitHub pull request from the current branch, respecting project PR templates. | `:twisted_rightwards_arrows:` | ✅ Available |
| [create-tone](skills/create-tone/SKILL.md) | Learn your voice from your own conversation history and create a personal tone.md for multilingual rewriting. | `:speech_balloon:` | ✅ Available |
| [design-inspiration](skills/design-inspiration/SKILL.md) | Find and analyze design references on recent.design and posts.design, then return a direction with concrete moves to borrow. Invoke explicitly. | `:art:` | ✅ Available |
| [docs-code](skills/docs-code/SKILL.md) | Refactor confusing code before adding comments. Keep public contracts and reasons the code cannot express. Defaults to the current diff. | `:bulb:` | ✅ Available |
| [fast-commit](skills/fast-commit/SKILL.md) | Stage all changes and commit with an automatically selected message. | `:wrench:` | ✅ Available |
| [fire](skills/fire/SKILL.md) | Investigate dead code and report duplicates. Use [optional pstack guidance](skills/fire/references/dead-code-risk.md) for uncertain cases and [swarm](skills/fire/references/parallel-analysis.md) for parallel checks across packages. Read-only by default. | `:fire:` | ✅ Available |
| [in-your-own-words](skills/in-your-own-words/SKILL.md) | Restate the user's goal and problem when it helps align on the intended outcome. | `:speech_balloon:` | ✅ Available |
| [jobs-mode](skills/jobs-mode/SKILL.md) | Stand in as product lead at an agent's checkpoint: settle what the principles and goals settle, and queue what only the user can decide. Invoke explicitly. | `:necktie:` | ✅ Available |
| [maintain-docs](skills/maintain-docs/SKILL.md) | Maintain README, PRODUCT, FEATURES, ARCHITECTURE, CONTRIBUTING, and TUTORIAL from repository facts. | `:memo:` | ✅ Available |
| [maintain-notes](skills/maintain-notes/SKILL.md) | Verify engineering notes against the code, delete what no longer holds, and merge the rest into decisions, follow-ups, and directions. | `:memo:` | ✅ Available |
| [mario-mode](skills/mario-mode/SKILL.md) | Build, review, polish, refactor, redesign, or match a reference across web, Expo, iOS, and macOS, including motion and gesture checks. | `:art:` | ✅ Available |
| [mockup](skills/mockup/SKILL.md) | Create framed PNG screenshot mockups from images, URLs, or local HTML in Chrome, Safari, iPhone, or iPad frames. | `:camera_flash:` | 🚧 WIP |
| [qa](skills/qa/SKILL.md) | Systematically QA test a web page with agent-browser, record evidence, and produce Markdown and HTML reports. | `:mag:` | 🚧 WIP |
| [request-plan-review](skills/request-plan-review/SKILL.md) | Convert markdown plan/spec files into styled HTML review pages with code highlighting, Mermaid diagrams, inline comments, and a theme toggle. | `:mag:` | ✅ Available |
| [use-my-tone](skills/use-my-tone/SKILL.md) | Rewrite or translate text in your voice using your existing personal tone.md. | `:speech_balloon:` | ✅ Available |
| [ux-explore](skills/ux-explore/SKILL.md) | Systematically explore a web page's interactive elements, record interactions, and produce a UX audit report. | `:compass:` | 🚧 WIP |
| [what-have-done](skills/what-have-done/SKILL.md) | Summarize the full session by default, or changes since its last completed report when incremental mode is requested. | `:memo:` | ✅ Available |

During implementation, `clean-code` reviews the task's changes once and can fix confirmed issues in scope. It uses `deslop` from `cursor-team-kit` for AI-generated noise and `docs-code` for questionable comments when available. Both checks also work locally without those skills.

Mario Mode picks one playbook per phase by outcome. [Review](skills/mario-mode/playbooks/review.md) and [Research](skills/mario-mode/playbooks/research.md) are read-only: Review audits existing UI, while Research combines `design-inspiration` for visual direction and `ui-research` for interaction evidence. Changes use [Refactor](skills/mario-mode/playbooks/refactor.md), [Redesign](skills/mario-mode/playbooks/redesign.md), [Build](skills/mario-mode/playbooks/build.md), [Modify](skills/mario-mode/playbooks/modify.md), or [Polish](skills/mario-mode/playbooks/polish.md). An app-wide motion audit uses Review, while a requested motion cleanup uses Polish.

The [iOS](skills/mario-mode/platforms/ios.md), [macOS](skills/mario-mode/platforms/macos.md), and [mobile](skills/mario-mode/platforms/mobile.md) guides add platform checks without changing the playbook or its permissions. The iOS guide covers native iOS architecture, iPhone-framed HTML prototypes, and translating HTML prototypes or web references into native iOS controls; the Mac guide covers workspaces, launchers, and overlays.

Mario Mode links to shared copies of Less Is More, Fewest Steps, Follow the System, and the [pstack adapter](skills/_shared/pstack-adapter.md). Standalone installs include those local documents. The agent resolves optional skills such as `macos-design`, `emil-design-eng`, `improve-animations`, `ui-research`, and `design-inspiration` by name. See [Optional pstack integration](#optional-pstack-integration).

Use `$mario-mode Review the native macOS experience` for a read-only review. For a targeted fix, try `$mario-mode Restore the original text insertion point when I cancel the launcher.`

For a playful bounce, opt into [Playful Spring](skills/mario-mode/presets/playful-spring.md) with a prompt like `$mario-mode Use playful-spring for the first save to a collection.` Asking for a spring curve or React Spring alone keeps the default motion guidance.

## Principles

Each principle answers one question. Invoke it directly or let a workflow read it when the question comes up. Only `principle-prove-code-is-unused` also allows automatic selection. The workflows below bundle these local principles and work without pstack.

| Principle | Question | Used by |
| --- | --- | --- |
| [principle-check-which-version-was-tested](skills/principle-check-which-version-was-tested/SKILL.md) | Does this result still apply after the latest edits or push? | `agent-ready`, `create-mr`, `fire`, `fix-ci`, `what-have-done` |
| [principle-diagrams-must-match-code](skills/principle-diagrams-must-match-code/SKILL.md) | What in the implementation supports each arrow? | `codemermaid`, `create-mr`, `maintain-docs`, `what-have-done` |
| [principle-fewest-steps](skills/principle-fewest-steps/SKILL.md) | How many actions does the most frequent task take? | `jobs-mode`, `mario-mode` |
| [principle-follow-the-system](skills/principle-follow-the-system/SKILL.md) | Does the app behave like the platform it runs on? | `jobs-mode`, `mario-mode` |
| [principle-keep-the-reason-behind-the-code](skills/principle-keep-the-reason-behind-the-code/SKILL.md) | If we remove this explanation, will the next maintainer know why the constraint exists? | `clean-code`, `docs-code`, `maintain-notes` |
| [principle-less-is-more](skills/principle-less-is-more/SKILL.md) | Does this flow need every mode and branch it has? Ask before cutting. | `jobs-mode`, `mario-mode` |
| [principle-prove-code-is-unused](skills/principle-prove-code-is-unused/SKILL.md) | Could a supported input or consumer still need this code? | `agent-ready`, `clean-code`, `fire` |
| [principle-put-an-expert-in-the-tool](skills/principle-put-an-expert-in-the-tool/SKILL.md) | Whose judgment does this feature build in? | `jobs-mode` |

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
| Review, refactor, or explain code | Reader load, `how`, `why`, and the refactoring guidance from `no-comments` | Review scope, edit permissions, and which explanations to keep |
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

### Sharing a principle

Write the rule once in `skills/principle-<name>/SKILL.md`. Link it as `references/<name>.md` in each consuming skill and reference it at the decision point. Keep commands, permissions, and output formats in the workflow. List the workflows in [Principles](#principles).

```bash
mkdir -p skills/my-skill/references
ln -s ../../principle-diagrams-must-match-code/SKILL.md skills/my-skill/references/diagrams-must-match-code.md
```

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
