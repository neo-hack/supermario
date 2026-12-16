# Plan mode

Turns audit findings into a target architecture, then a stacked PR plan an owner runs box by box. Writes documents only. No product code changes.

**Inputs.** Handoff in: the audit report. For a standalone plan, run audit steps 2 to 6 in scope. Use those findings for the Now pane of the comparison.

## Part A. Target proposal

1. Restate the goal as one rule. Example: "a change that looks right from one file is right for the whole repo".
2. Write 5 to 8 design rules in a table with three columns: the rule, why an agent needs it, and the machine check that enforces it. A rule only prose enforces does not count.
3. Sketch the target shape per layer as a folder map, one line per folder. Include the allowed import directions and where data access lives.
4. For each sampled behavior from test discovery, show where its regression test belongs. When the current layout misleads, propose the smallest change that makes the right test and its command easy to find.
5. Map every audit finding to the change that removes it.
6. Order the work in phases. Each phase leaves the product shippable. Delete dead code and stubs first. Add guardrails early (lint in CI, strict mocks, generated contracts) so later phases are checked.
7. List the decisions and risks. Mark which a prototype or a measurement settles, and which only the operator can decide.
8. Save it to the plans folder (`SKILL.md` › Where output goes) as `<date>-agent-ready-target.md`.

**Gate.** The operator settles the open decisions.

## Part B. PR plan

1. Run `scripts/repo-facts.sh` again and recheck every row of `references/repo-preflight.md`. Each one broke a real plan once.
2. Record the execution route in **How to read this**. Prefer `autopilot-stack` when preflight selects it. Honor a local-only request.
   - For pstack, use `<pstack>/skills/poteto-mode/playbooks/multi-phase-plan.md` and its section names. Assign the Merge step to the operator. The plan grants no permission to publish or merge.
   - For local execution or a missing pstack template, use `references/plan-template.md`.
   - Name the trunk that holds the code.
   - Number the PRs by track (A, B, C).
   - Give each PR a file boundary that matches its Files list exactly.
3. For each PR, check four things before writing its boxes:
   - **Feasibility.** Count the sites the PR's final check must bring to zero, and make sure some PR moves every one.
   - **Rule interaction.** Two lint rules together must still leave a legal place for the code.
   - **Compatibility.** Wire names, stored data, and rows that still flow through until a later PR.
   - **Isolation.** Every live lane gets its own ports, data directory, log directory, and settings store.
4. For test moves, list runner registration, fixtures, CI, path-based probes, and verification selectors among the affected files, and plan how to compare old and new cases (`references/test-discovery.md`).
5. Every unit check names the past mistake it fails on at trunk.
6. Save `<date>-agent-ready-plan.md`. Run the self-check in `references/plan-template.md` using the chosen template’s headings. Only for a pstack plan with its matching checker and Node available, run `node "<pstack>/skills/poteto-mode/scripts/check-plan.mjs" "<plan>"` and fix all reported problems. Record missing automated checks separately.
7. Generate `architecture-comparison-<date>.html` beside the plan by default using `references/html-report.md`. Include the PR dependencies and the evidence for each proposed change.
8. **Review-note rounds.** Verify each note in code before editing. Recount, and say where a count differs. Update the plan, rerun checks and refresh the comparison.

**Gate.** Nothing outside the plans folder changes. Implementation starts only on explicit authorization for this plan and the PRs in scope. Keep work local by default.

**Handoff out.** The plan and comparison paths, rendering status, the PR graph, the review-gated PRs, and the unproven questions with the PR that settles each.

**Reply.** The same as the handoff, plus the self-check output.
