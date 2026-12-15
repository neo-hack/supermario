# PR plan template

The native plan format. Copy the skeleton, fill every placeholder, and keep the headings in order. One section per PR, and each PR is one change with its own evidence.

````markdown
# <Program> plan

<Under ten lines: what changes, for whom, the rule the program enforces, and the PR ids in order.>

## How to read this

One box is one unit of work. Check a box only when its evidence exists: a file, a log line, a screenshot, a test run, or a SHA. Tests alone do not verify a PR. A PR is verified only when its unit, live, and perf boxes are all checked.

Execution route: <local or autopilot-stack>. Implementation starts only on the operator's authorization naming this plan and the PR ids. The operator merges every PR.

## Program

- Trunk: <branch that holds the code>, at <SHA>, <push status>.
- PR graph: <PR id> after <PR id>. Parallel tracks: <ids>.
- File boundaries: <PR id> touches only <globs>. One line per PR, matching its Files list.
- Review-gated PRs: <ids>. Each waits for the operator's review of screenshots and a video.
- Checks already red on trunk: <check>, owned by <who>.

## <Task as a verb phrase> (<PR id>)

**Depends on.** <PR id, or None.>

**Files.**
- [ ] Edit, create, or delete `<path>`.

**Build.**
- [ ] <One change. Name the symbol and the file.>

**You see.**
- [ ] <One observable result: an exact log line, command output, or screen state.>

**Verify, unit.**
- [ ] <Test file and case.> Run `<command>`. On trunk it fails on <named past mistake>.

**Verify, live.**
- [ ] Lane 1, regression against trunk. Run <the load-bearing scenario> at trunk and head in isolated lanes. Save `<slug>.png` or `<slug>.log`. Pass when <predicate>.
- [ ] Lane <n>. <Scenario.> Save `<artifact>`. Pass when <predicate>.

**Verify, perf.**
- [ ] Metric: <what is measured at trunk and head>.
- [ ] Probe: <command, run interleaved at trunk and head>.
- [ ] Baseline: <trunk value, recorded first>.
- [ ] Rule: <the number that fails>.

**Review gate.** <None, or the screenshots and video the operator reviews.>

**Merge-ready.**
- [ ] Every box above has its evidence.
- [ ] Based on the current parent head for dependent PRs or trunk for independent PRs.
- [ ] Pushed or opened as a draft only if the authorization allows it. The operator merges.

## Appendix A. Unproven questions
<Each question, and the first Build box of the PR that settles it.>

## Appendix B. Alternatives rejected
<Each approach weighed, and why it lost.>

## Appendix C. Risks
<Each risk, the PR it lands in, and what the owner watches.>
````

Scale the live and perf blocks to the change. A docs-only PR writes `None` with a reason rather than inventing lanes.

## Self-check

Fix every "no" before handing the plan over.

- Does every PR section have all nine blocks, from Depends on to Merge-ready (Merge in pstack), in order?
- Does every file boundary line match its PR's Files list?
- Does every unit check name a past mistake it fails on at trunk?
- Does every check that must reach zero have a PR assigned to each remaining site?
- Can every lint rule be satisfied at the same time as the others?
- Does every live lane have its own ports, data, logs, and settings?
- Does the plan reserve merges for the operator and keep pushes and deployments within the authorized scope?
- Are all prose sentences free of long dashes and filler?
