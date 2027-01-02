# Shared HTML reports

Use these defaults with pstack and with the local workflow. Both pages work as local files without a network connection, a plugin or a publishing service.

Name the audited directory or whole repo in each header. In a directory report, show outside callers and integration risks separately from the directory verdict. Use the scoped scratch path from `SKILL.md`.

| Mode | Default output | Location |
|---|---|---|
| Audit | `architecture-review-<date>.html` | Scratch, unless the operator requests a repo copy |
| Plan | `architecture-comparison-<date>.html` | Scratch, unless the operator requests a repo copy |

Use the repo's terminology. Trace a real user action across its boundaries. For a CLI this might follow a command to storage, for a library a public call to its result. Omit inapplicable sections and flag gaps in evidence. Escape source snippets, paths and other repository data before inserting them into HTML. Keep credentials and private payloads out of the page. Return the local path and check result. Publish only on explicit request.

## Audit report

Sections, in order:
1. A header with the verdict in two sentences, the audited SHA, local changes, the date, the selected mode and any fallback reason.
2. The nine-question scorecard and the key numbers behind the verdict. On repeat runs show previous and current scores, each row's verification SHA, and whether it was rechecked, reused or blocked. Highlight new problems, regressions and confirmed fixes. Label any unavailable details from earlier local reports.
   When changes were traced, show the route used, the changed contract, affected callers outside the diff, the probe result and any unresolved risk.
3. The layer stack: one row per folder, with a state pill (clean, leaky, thick, split owner).
4. Diagrams:
   - which modules own each resource or interface and where ownership overlaps
   - one request from end to end, as a sequence diagram
   - adding one command or field: every file to edit, with a dotted "forgot" edge to what happens
   - the nearest example and whether copying it is safe
5. What holds up.
6. Problems ranked by how badly they mislead an agent. Include repeated mistakes, supporting occurrences and the probes that expose them.
7. An evidence table, including the sampled user action, test path, focused command, actual case result, and any coverage gap.
8. Two target shapes with a recommendation.
9. The order, cheapest first.

## Comparison page

Merge the audit and the target into one page with a sticky **Both / Now / Target** toggle (`main[data-view]` plus `.is-now` and `.is-target` classes). Every section pairs a Now pane with a Target pane. The layer table gets the columns Now, Target, and PR. Give each diagram a matching target version. End with the rules, the PR graph (scrolling sideways when wide), and the open questions.

## Layout and verification

- Use one file per page with inline CSS and local interactions. Render diagrams as inline SVG or semantic HTML. If using Mermaid, render it locally to static SVG before delivery. Provide a text explanation for every diagram.
- Keep the verdict and evidence readable without scripts. Scope horizontal scrolling to wide tables and diagrams. Use accessible buttons for the comparison switch and show both panes initially.
- Open the file offline in a browser when available. Check narrow and wide layouts, count the rendered diagrams, and exercise Both, Now and Target. Confirm the toggle preserves access to the evidence. Fix clipped labels, missing diagrams and script errors.
- If no browser is available, still generate the HTML. Report which rendering checks remain unverified.
