# PR plan template

The native plan format. [Scope verification](principles.md#scope-verification-before-choosing-a-template) first. Keep the headings in order. For each inapplicable live or perf block, replace its entire list with one plain `skip: <reason>` line. Give each PR its own evidence.

````markdown
# <Program> plan

<Under ten lines: what changes, for whom, the rule the program enforces, and the PR ids in order.>

## How to read this

Check a box only when the evidence exists. Verification requires every applicable check to pass on the final head. A reasoned skip marks an inapplicable block. A missing result stays open.

This plan uses the native format and <local or autopilot-stack> execution. Implementation starts only on the operator's authorization naming this plan and the PR ids. The operator merges every PR.

## Program

- Audit scope and representative edit. <Whole repo or exact directory, edit and any approved outside files.>
- Trunk: <branch that holds the code>, at <SHA>, <push status>.
- Target design: <relative path to the companion Markdown file>. <Key decisions and any setup needed to reproduce the checks.>
- Delivery: <single PR, independent PRs or dependent chains>. <Merge method and who maintains the branches>.
- PR graph: <PR id> after <PR id>. Parallel tracks: <ids>.
- File boundaries: <PR id> touches only <globs>. One line per PR, matching its Files list.
- Review-gated PRs: <ids>. Each waits for the operator's review of screenshots and a video.
- Checks already red on trunk: <check at SHA>, owned by <who>. <Which PRs need the fix and how to verify it on their base.>

## <Task as a verb phrase> (<PR id>)

**Depends on.** <PR id and why its code is needed, or None.> Open <head> against <initial base>. Land on <trunk>.

**Files.**
- [ ] Edit, create, or delete `<path>`.

**Build.**
- [ ] <One change. Name the symbol and the file.>

**You see.**
- [ ] <One observable result: an exact log line, command output, or screen state.>

**Verify, unit.**
- [ ] <Existing or new check.> Run `<command>`. It catches <concrete failure>.

**Verify, live.**
- [ ] Run <consumer scenario> in isolation. Save `<artifact>`. Pass when <observable result>. <One-off, CI or release.>

**Verify, perf.**
- [ ] Metric: <what is measured and which decision the result changes>.
- [ ] Probe: <command, run interleaved at trunk and head>.
- [ ] Baseline: <trunk value, recorded first>.
- [ ] Rule: <the number that fails>.

**Review gate.** <None, or the screenshots and video the operator reviews.>

**Merge-ready.**
- [ ] Every box above has its evidence.
- [ ] For dependent PRs, wait for <parent> to land on <trunk>. Confirm the base changed from <parent branch> to <trunk>, restack if needed and recheck the diff and CI.
- [ ] Verify <head> against <trunk> with the current evidence. Publish only as authorized. The operator merges this PR.
- [ ] Confirm <expected change> on <trunk> before advancing to <direct child or end>.

## Appendix A. Unproven questions
<Each question, and the first Build box of the PR that settles it.>

## Appendix B. Alternatives rejected
<Each approach weighed, and why it lost.>

## Appendix C. Risks
<Each risk, the PR it lands in, and what the owner watches.>
````

Example for a packaging fix with no performance risk or budget:

```markdown
**Verify, live.**
- [ ] Install the generated package in a clean fixture and import its public entry point. Pass when the helper resolves without the workspace. Save `import.log` as one-off evidence.

**Verify, perf.**
skip: Only the list of shipped files changes. No runtime path or performance budget is affected.
```

## Self-check

Fix every "no" before handing the plan over.

- Does every PR section have all nine blocks, from Depends on to Merge-ready (Merge in pstack), in order?
- Does every file boundary line match its PR's Files list?
- Can another agent run the plan from the two Markdown files and the repo alone, without temporary files from this session?
- Can the operator identify the first PR, the target branch and the action after each merge, even when the parent branch survives?
- Does every unit check name a concrete failure?
- Does each live or perf block list relevant checks or give a specific reason it does not apply? Is every required check preserved?
- Does the plan verify affected artifacts through a consumer and distinguish permanent checks from one-off evidence?
- Does every check that must reach zero have a PR assigned to each remaining site?
- Can every lint rule be satisfied at the same time as the others?
- Does every live lane have its own ports, data, logs, and settings?
- Does the plan reserve merges for the operator and keep pushes and deployments within the authorized scope?
- Are all prose sentences free of long dashes and filler?
