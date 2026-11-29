---
name: what-have-done
description: Use when summarizing completed work, handoff status, implementation results, or remaining verification. Default to the whole current session; explicitly requested incremental summaries compare against the last completed what-have-done report in this session.
---

# What Have Done

## Overview

Produce an evidence-based completion summary that separates what was done,
why the change should work, what was verified automatically, and what still
needs a human to check. By default, cover the whole current session, including
earlier task segments and work already reported. Use diagrams to explain
meaningful flow changes.

Its companion [in-your-own-words](../in-your-own-words/SKILL.md) is explicitly
invoked to align on the user's intended outcome before or during work. Here,
explain what was actually delivered and how it was verified against that goal.
The pairing does not automatically invoke either skill.

## Invocation

| Invocation | Mode |
| --- | --- |
| `$what-have-done` | Full session |
| `$what-have-done --args full` | Full session |
| `$what-have-done --args incremental` | Changes since the last completed report |

Read `--args` as text in the skill invocation, not as a shell command or a
host-provided CLI parser. Accept one value: `full` or `incremental`. A missing,
unknown, or conflicting value requires clarification; do not silently fall back
to full mode or establish a new report baseline.

The mode applies only to this invocation. Without `--args`, honor an explicit
natural-language mode request; otherwise default to full. Quoted or historical
mode requests do not select the current mode.

## Scope and Modes

- **Full session (default):** Summarize all work done in the current session
  through this invocation, not just the latest request, topic, or uncommitted
  diff. Include earlier committed work and relevant non-code deliverables.
  Group by outcome, reconcile later corrections or reversals, and avoid counting
  the same change twice. Do not absorb other sessions or inherited background
  history into the scope unless the user explicitly includes them.
- **Incremental (explicit):** With `--args incremental`, or a natural-language
  request for "incremental", "增量", or "since the last run", compare with the most recent successfully completed
  `what-have-done` report in this session, whether it was full or incremental.
  Report new work and changes to previously reported results, verification,
  delivery status, or risks. Omit unchanged items; if there is no supported
  change, say so. Ordinary progress updates, unrelated summaries, and interrupted
  invocations are not the baseline.
- If no previous invocation exists, state that this is the first run and produce
  a full-session report to establish the baseline. If a previous report exists
  but cannot be recovered, disclose the missing baseline instead of claiming an
  incremental diff; an available-scope summary must be labeled as such.

Use the previous report and its coverage marker as the checkpoint, together with
the underlying session evidence. Locate older context through the host's history
reader when needed. If history is incomplete or unavailable, state the coverage
gap; do not call a summary of recent turns a full-session report.

Each completed report becomes the next incremental baseline. Include a compact
scope note naming the mode, the previous report used (if any), and the last
covered turn/message reference, or a timestamp plus an unambiguous task marker.
Include relevant repository revisions and dirty state when code is involved.
Do not invent identifiers or create a separate persistent journal for this.

## Workflow

### 1. Gather Evidence

First establish the selected session range. Recover the work and verification
across that range before inspecting the repository; Git evidence does not define
the session boundary. For incremental mode, read the previous report and the
work after its coverage marker.

Inspect relevant repositories and artifacts:

```bash
git status --short
git rev-parse HEAD
git diff --stat
git diff
git diff --cached
```

When relevant, also inspect test output, screenshots, generated files, changed
docs, task-owned untracked files, or command logs across the selected range.
Read the relevant commit history using verified revision boundaries, not a fixed
number of recent commits. Do not attribute unrelated workspace changes to this
session.

Establish code comparison baselines from the actual commits or saved evidence.
Read both the baseline and current implementation before describing an old
and new flow. A clean working tree may still contain committed changes;
inspect the relevant commit or branch diff rather than concluding nothing changed.

The incremental reporting boundary is the last report, not the last commit.
An unchanged HEAD can still have new uncommitted work or new test results.
If the previous report included dirty changes, a HEAD-to-HEAD diff alone is
insufficient. Use recoverable prior file/diff evidence; otherwise report the
supported outcome changes and identify the unavailable code baseline rather
than presenting the entire current working diff as new work.

### 2. Summarize Completed Work

List only concrete changes supported by evidence. Prefer user-facing outcomes
over internal implementation details, but include important files or modules
when they help the reviewer find the work. In full mode retain earlier outcomes
at their latest supported state; in incremental mode explain what changed since
the previous report, including reversals and verification or delivery updates.

### 3. Explain the Flow and Why It Works

Include a diagram when the user asks for a diagram, or when changed branching,
cross-component interactions, or lifecycle transitions need a visual explanation.
Skip diagrams for trivial changes such as wording or a simple rename unless
the user explicitly asks for one.

Choose the form that explains the behavior:

| Change | Mermaid form |
| --- | --- |
| Steps, decisions, or retry routes | `flowchart` |
| Requests, responses, and ordering across components | `sequenceDiagram` |
| Lifecycle states and transition conditions | `stateDiagram-v2` |

Use Mermaid fenced blocks. Name nodes and arrows in the reader's terms, label
branch conditions, and preserve meaningful async boundaries and ownership.
Show the path affected by the change, including relevant error or recovery
branches; leave unrelated calls out. Link the key transitions to the relevant
files and revisions in a short caption or the explanation beside the diagram.

Show **Before** and **After** diagrams when requested or when the fix depends
on a changed route, decision, ordering, ownership, or state transition that a
single current-flow diagram would hide. Use the same triggering input, labels,
and level of detail so the important difference is visible. If the baseline
cannot be established, show only the current flow and state what evidence is
missing. Do not invent a previous flow from the intended fix.

Explain the mechanism beside the diagram: the original trigger and failure or
limitation; the specific changed decision, ordering, ownership, or state
transition; and why that change prevents the failure or enables the intended
outcome. Connect that reasoning to code reasoning, tests, or a live observation
as available, and state assumptions and unverified paths. Label an untested
mechanism as code reasoning, not as a confirmed runtime result.

These are explanatory diagrams, not formal verification. No TLA+ model or
additional rendering tool is required for this summary. Do not claim a diagram
was rendered or a model checked unless that actually ran. Diagram generation
does not move any behavior into the Verified bucket.

### 4. Separate Verification

Group verification into three clear buckets:

- `Verified`: Commands, tests, builds, screenshots, or checks that actually ran.
- `Not verified`: Checks that would be useful but were not run.
- `Needs human verification`: Product judgment, visual approval, copy tone,
  business logic confirmation, credentials, external systems, or workflows that
  require human access or intent.

Earlier results require evidence tied to the relevant revision or artifact.
Do not present a test run before later edits as verification of the final state.
In incremental mode, report changes to verification rather than replaying
unchanged test history.

### 5. Call Out Risk

Mention only realistic residual risk:

- Untested edge cases.
- Areas touched indirectly.
- Environment assumptions.
- Data, API, or integration dependencies.

Keep this short. Do not invent generic risk just to fill space.

## Output Shape

Use this structure unless the user asks for another format:

```markdown
**Scope**
<full session, or incremental since the previous completed report>
<coverage endpoint and relevant revisions/dirty state; any unavailable history>

**Completed**
- <concrete completed item>

**Flow and Why It Works**
<current flow, or before/after diagrams when needed>
<trigger, changed mechanism, why it addresses the problem, and source links>
<supporting evidence and any unverified assumptions>

**Verified**
- `<command>` passed

**Not Verified**
- <important check that was not run>

**Needs Human Verification**
- <specific check a human should perform>

**Notes**
- <optional concise risk, limitation, or follow-up>
```

Omit empty sections. Omit the flow section when it adds no explanatory value
and the user has not requested it. If nothing needs human verification, say so directly.

## Common Mistakes

| Mistake | Fix |
| --- | --- |
| Claiming tests passed from memory | Include only commands that actually ran. |
| Mixing automated and human checks | Keep `Verified` and `Needs Human Verification` separate. |
| Summarizing intentions | Summarize completed, observable changes. |
| Dumping every changed file | Mention files only when useful for review. |
| Hiding skipped checks | State important checks that were not run. |
| Drawing only the happy path | Include the changed failure, branch, or recovery path needed to explain the result. |
| Guessing the previous behavior | Read the comparison baseline; omit the Before diagram when the baseline is unavailable. |
| Saying the change works without explaining why | Identify the changed decision or transition and connect it to the result and evidence. |
| Treating a diagram as a passing test | Keep explanatory reasoning separate from tests, live observations, and model-check results. |
| Defaulting to the latest task or working diff | Full mode covers all work in this session, including earlier committed and already reported outcomes. |
| Treating the last commit as the incremental boundary | Compare against the last completed what-have-done report, including uncommitted and non-code changes. |
| Claiming a full or incremental summary with missing history | Recover the requested range or disclose exactly which coverage or baseline is unavailable. |
