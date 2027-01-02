# pstack in T3 Code

pstack skills use Cursor names. Read this file once per T3 Code session, then map each Cursor action and field with the sections below.

## Detection and scope

This adapter applies when the session instructions name T3 Code and `orchestrator_capabilities` responds. `T3CODE_THREAD_ID` only corroborates that check.

T3 Code is the orchestration layer on top of the active runtime, such as Claude Code, Codex, Antigravity, OpenCode, or others. T3 Code owns cross-provider delegation, worktree isolation, PR linking and watching, schedules, browser or device previews, and secret prompts. The active runtime still owns local skill loading, ordinary coding tasks, and same-provider default subagents.

Some T3 Code tools are deferred and do not appear in the initial tool list. Call `tool_search` to load a schema and `tool_call({ name, arguments })` to run deferred tools such as `preview_*`, `device_*`, `html_preview`, `html_render`, `t3_thread_*`, `t3_worktree_*`, `pull_request_*`, `schedule_task`, and `request_secret`. Try a tool name once before treating it as absent. If T3 Code MCP tools are absent and `T3_ACP_MCP_NODE` or `T3_ACP_MCP_CALL` on Windows is set, use the session's ACP CLI fallback.

## Tools

| Cursor or pstack action | T3 Code tool and rule |
| --- | --- |
| `Task` (same provider, a model it offers, default settings, foreground) | Use the runtime's native subagent tool. In Claude Code use `Agent` with `run_in_background: false`. In Codex use `spawn_agent`. In Antigravity use `invoke_subagent`. |
| `Task` (another provider, explicit model or options, `isolation: "worktree"`, background agent, or multi-model panels in `arena`, `interrogate`, or `swarm`) | Use `delegate_task`. Call `orchestrator_capabilities` once per thread before the first `delegate_task`, and call it again only after an error or a user-named provider change. Never shell out to background provider CLIs (`agy`, `codex`, `claude`) instead of `delegate_task`. |
| Waiting on a running delegate | Follow the `next` instruction returned by the delegate call. Never poll with `task_status`, `sleep`, loops, or `schedule_task`. Stop or replace a delegate with `task_cancel`, never `t3_thread_interrupt` on a `childThreadId`. |
| New review or re-check round | Launch a new `delegate_task` with the brief, findings, and objections. Never use `t3_thread_send` for a new review round. Fix small review findings yourself instead of starting a delegate. |
| `environment: "cloud"` or isolated writer checkout | Use `delegate_task` with `isolation: "worktree"`. Never create a child checkout in the shell or inside `task`. Use `t3_thread_launch` or `create_threads` with `workspaceStrategy` only when the user explicitly asks for a new top-level thread. |
| `/loop` or recurring audits | Use `schedule_task`, `list_scheduled_tasks`, `update_scheduled_task`, and `delete_scheduled_task`. Never use shell `sleep` loops. When asked only to schedule a task, call `schedule_task` without running its prompt. |
| PR open, read, review, merge, and CI (`babysit`, `opening-a-pr`, `shipping`, `scripts/watch-pr`) | Use `pull_request_create`, `pull_request_list`, `pull_request_read`, `pull_request_update`, `pull_request_review`, `pull_request_respond`, `pull_request_merge`, `ci_logs`, and `ci_rerun`. Call `link_pull_request` or `link_pull_requests` with the full URL for every PR created, taken over, or pushed. Call `watch_pull_request` to wait on checks or reviews and end the turn. Call `unwatch_pull_request` before handback. Delegated children never call `watch_pull_request`. |
| `control-ui` or browser and device verification | Use `preview_status`, `preview_open`, `preview_snapshot`, `preview_click`, `preview_type`, `preview_press`, `preview_scroll`, `preview_wait_for`, `preview_recording_start`, `preview_recording_stop`, and `device_*`. Use them only when the current request asks for browser or UI work or names a page or tab. Never open a preview unasked to verify your own edit. Close tabs you opened unless the user asked for or uses them. |
| Visuals and charts | Use `html_preview` then `html_render`. Never start a local server for visuals or charts. When asked for a shareable image file, write a `.png` file and return its path. |
| Transcripts and referenced threads | Call `t3_thread_read` before answering about a thread ID. Call `t3_thread_organize` when asked to settle a thread. Mention threads by their verbatim `link`, never by a bare ID or plain title. |
| Remote machines | Use `t3_environment_links`, `t3_thread_handoff`, and `t3_environment_link` with a hint from the user's words. Never put a pairing code in chat. |
| Threads on another machine | Pass that machine's `environmentId` to `t3_thread_read` and `t3_thread_send`. A send fails with `runtime_mode_escalation_denied` when the link's access is lower than the target thread's runtime mode. Report it and let the user raise the link's access. Never raise it yourself. |
| Message another agent's thread | Use `t3_thread_send`. Use `queue` for a stopped thread and `steer` to correct a running one. Do not message a thread while the user is talking with its agent. |
| Secrets (`SendToUser`, logins, tokens, PINs, sudo passwords) | Use `request_secret`, and pass `delivery: "file"` for sudo passwords. Never ask for secrets in chat. |
| MCP server configuration | Use `t3_mcp_server_update`. Never edit `settings.json` directly. |

## Subagent fields

- **`readonly: true`.** T3 Code does not enforce a read-only lock on `delegate_task`. Write `Do not edit files.` in the brief, record the lane as advisory read-only, and check `git status` afterward.
- **`poteto-agent` and `worker.md`.** Start every delegated brief with `Read <abs-path-to-skills/poteto-mode>/worker.md before anything else.` Include the absolute path to `skills/poteto-mode/SKILL.md` when full poteto-mode rules apply. Every brief must stand alone because child tasks do not inherit parent conversation history.
- **Child rule.** A delegated child does the work itself and starts no subagents unless its brief explicitly instructs it to.
- **Unavailable provider or model.** Report the unavailability and stop. Never switch providers silently or fall back to native tools, workflows, or external CLIs.

## Models

In T3 Code, check the active runtime's own model sheet first; if it does not exist, fall back to the shared sheet `~/.agents/pstack-models.md` (do not merge across files):

- Claude Code: `~/.claude/rules/pstack-models.md`
- Codex: `${CODEX_HOME:-~/.codex}/pstack-models.md`
- Antigravity: `~/.gemini/config/pstack-models.md`
- Shared fallback: `~/.agents/pstack-models.md`

Read configured `providerInstanceId`, `driverKind`, available `models`, and per-model option IDs from `orchestrator_capabilities`.

Confirm reasoning effort keys in `target.options` against the `orchestrator_capabilities` snapshot, because option keys can vary even across models on the same provider instance. Common keys are:

- `claudeAgent` uses `effort`.
- `codex` and `muse` use `reasoningEffort`.
- `antigravity` uses `thought_level`.
- `cursor` uses `reasoning_effort` or `effort`, depending on the model.
- `opencode` uses `variant`.
- `acpRegistry` (such as Kimi Code) uses `thinking`.

Always take `providerInstanceId` verbatim from `orchestrator_capabilities` instead of guessing from a model vendor name. For example, a `cursor` instance can host `grok-*` models.

Write settings lines as `<providerInstanceId>/<modelId> <optionId>=<value>`. Split on the first `/` so model IDs containing `/` stay intact. Omit `<optionId>=<value>` when no option override is needed. Entries set to `inherit-parent` or `auto` omit `target` on `delegate_task`.

For multi-vendor panels in `arena` and `interrogate`, select entries from distinct vendors reported by `orchestrator_capabilities`. If only one vendor is available, report that limitation and skip vendor-dependent cross-judging.

## setup-pstack

- **Settings path.** Write `~/.agents/pstack-models.md` as the shared default across T3 Code runtimes, or write to the active runtime's own path (`~/.claude/rules/pstack-models.md`, `${CODEX_HOME:-~/.codex}/pstack-models.md`, or `~/.gemini/config/pstack-models.md`) when the user wants per-runtime role overrides. Omit YAML frontmatter.
- **Detect.** Call `orchestrator_capabilities` once and list each configured `providerInstanceId`, its listed `models`, and each model's effort option ID and allowed values.
- **Map and validate.** Format each role entry as `<providerInstanceId>/<modelId> <optionId>=<value>`, `inherit-parent`, or `auto`. Validate every entry against the `orchestrator_capabilities` snapshot. Never write raw Cursor slugs such as `claude-opus-5-5-xhigh-fast` or unconfirmed model IDs.
- **Write.** Keep `# defaults: 3` and `# budget: <label> (<effort>)`, and add a header comment stating that `<providerInstanceId>/<modelId> <optionId>=<value>` maps onto `delegate_task`'s `target`.

## Cursor-only features

- **Cursor Automations and Bugbot setup.** Skip steps that start or configure Cursor Automations or Bugbot, print `Skipped in T3 Code: <step>. <reason>.`, and continue. Existing Bugbot comments on a PR are normal review threads handled through `pull_request_read` and `pull_request_respond`.
- **`deslop`, `control-cli`, and `create-skill`.** Review diffs directly before commit, run interactive CLIs through shell or PTY tools, and author skills in the repository's Agent Skills format (`skills/<name>/SKILL.md` and `agents/openai.yaml`).
