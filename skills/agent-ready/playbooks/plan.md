# Plan mode

Turns audit findings into a target architecture, then a PR plan an owner runs box by box. Writes documents only. No product code changes.

**Inputs.** Use an audit report for the same HEAD, local edits and directory. Inherit its scope unless the operator selects another. For a standalone plan or a mismatched report, run audit steps 1 to 6 with the requested `--scope` and audit flags. Use those findings for the Now pane of the comparison.

For `$agent-ready plan --scope packages/editor`, name the directory and representative edit in both documents. Keep proposed files inside the directory. List necessary outside changes separately with the file, reason and verification needed. Include them in a PR boundary only when the operator explicitly expands scope. Reading shared configuration or tracing a caller grants no write access.

## Part A. Target proposal

1. Restate the goal as one rule. Example: "a change that looks right from one file is right for the whole repo".
2. For each proposed rule, show what the agent would get wrong today and how the new layout, API, type or existing check guides the same edit. Prefer removing a hidden step to adding a warning about it.
3. Sketch the target shape per layer as a folder map, one line per folder. Include the allowed import directions and where data access lives.
4. For each sampled behavior from test discovery, show where its regression test belongs. When the current layout misleads, propose the smallest change that makes the right test and its command easy to find.
5. Map each proposed change to an audit finding and the edit that gets simpler or safer. Mark deferred findings explicitly. Leave unrelated cleanup out.
6. Order the work in phases. Each phase leaves the product shippable. For a [verified dead path](../references/principles.md#verify-suspected-dead-code), name the proposed removal, evidence, file boundary and regression check. Defer uncertain candidates. Add guardrails early (lint in CI, strict mocks, generated contracts) so later phases are checked.
7. List the decisions and risks. Mark which a prototype or a measurement settles, and which only the operator can decide.
8. Use the plans folder from `SKILL.md` under Where output goes. Save `<date>-agent-ready-target.md` there. Avoid overwriting an unrelated plan from the same day.

**Gate.** The operator settles the open decisions.

## Part B. PR plan

1. Confirm the intended integration branch (trunk). Run `scripts/repo-facts.sh <trunk>` again and recheck every row of `references/repo-preflight.md`.
2. [Scope verification](../references/principles.md#scope-verification-before-choosing-a-template) for each PR first. Record the plan format and execution route separately in **How to read this**.
   - Honor a local-only request. Prefer `autopilot-stack` only if available and its verification requirements fit the scoped plan. Otherwise plan local execution. If the operator specifically requires an incompatible workflow, surface the conflict before implementation.
   - Use `references/plan-template.md` for local execution, a missing pstack template or a format that would require invented scenarios or metrics. For example, one meaningful live scenario and no performance goal cannot fill a ten-lane plan with mandatory timing. Keep the applicable principles.
   - Otherwise use `<pstack>/skills/poteto-mode/playbooks/multi-phase-plan.md` and its section names. Assign the Merge step to the operator. The plan grants no permission to publish or merge.
   - Prefer small, independently verifiable changes. Use one PR with ordered commits for a cohesive change. Give independent PRs the same target. Stack only when a child needs its parent's code. Scheduling dependencies alone do not require a stack.
   - For both templates, record the target, merge method and each PR's head, opening base and dependency. In the existing Merge or Merge-ready block, spell out the next operator action and what must change before each child can land. Follow `references/guided-shipping.md`. If nobody can maintain the stack, plan sequential PRs opened against trunk after their prerequisites land.
   - Number the PRs by track (A, B, C).
   - Give each PR a file boundary that matches its Files list exactly.
   - For a reproduced failure that would invalidate later work, schedule a verified fix on the common base before dependent PRs branch. Record the check, owner and affected PRs. Keep unrelated failures visible and preserve required gates.
3. For each PR, check four things before writing its boxes:
   - **Feasibility.** Count the sites the PR's final check must bring to zero, and make sure some PR moves every one.
   - **Rule interaction.** Two lint rules together must still leave a legal place for the code.
   - **Compatibility.** Wire names, stored data, and rows that still flow through until a later PR.
   - **Isolation.** Every live lane gets its own ports, data directory, log directory, and settings store.
4. For test moves, list runner registration, fixtures, CI, path-based probes, and verification selectors among the affected files, and plan how to compare old and new cases (`references/test-discovery.md`).
5. Show how the next agent finds the check for its edit and which omission the check catches. Separate one-off evidence from checks to keep.
6. Save `<date>-agent-ready-plan.md`. Run the self-check in `references/plan-template.md` using the chosen template’s headings. Only for the pstack format with its matching checker and Node available, run `node "<pstack>/skills/poteto-mode/scripts/check-plan.mjs" "<plan>"`. Fix real errors. Report an incompatible requirement without fabricating checks or claiming success. Record missing automated checks separately.
7. Generate `architecture-comparison-<date>.html` in scratch by default using `references/html-report.md`. Include the PR dependencies and the evidence for each proposed change.
8. **Review-note rounds.** Verify each note in code before editing. Recount, and say where a count differs. Update the plan, rerun checks and refresh the comparison.

**Gate.** Only the two Markdown documents belong in the repo during planning. Leave them unstaged. Implementation starts only on explicit authorization for this plan and the PRs in scope.

**Handoff out.** Reopen both Markdown files. Use repo-relative paths and include the commands, assertions and decisions needed to proceed without the audit thread, HTML report or temporary fixtures. Give the target and plan paths, local comparison path, rendering status, PR graph, review gates and unresolved questions. For a different checkout or device, confirm the files are available there before claiming handoff. Uncommitted files stay in this checkout unless explicitly shared.

**Reply.** The same as the handoff, plus the self-check output.
