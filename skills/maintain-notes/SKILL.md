---
name: maintain-notes
description: Maintain a repository's engineering notes directory, such as docs/notes/. Use when asked to write down a note, to tidy, trim, merge, or clean up notes, or to check whether existing notes are still valid, and before writing any new file into the notes directory.
---

# Maintain Notes

Keep a repository's engineering notes few, current, and trusted. Every surviving entry has been checked against the code as it is today. Everything else is deleted, because git already keeps the history.

Notes hold three kinds of content, one file each:

| File | Holds | Reference |
| --- | --- | --- |
| `decisions.md` | Implementation choices that look wrong but are deliberate | `references/decisions.md` |
| `followups.md` | Small to-dos and known gaps that still hold | `references/followups.md` |
| `directions.md` | Unscheduled larger directions: decisions already made and questions to settle before starting | `references/directions.md` |

Read the matching reference before writing or rewriting an entry.

## When NOT to Use

- Stable architecture constraints belong in `ARCHITECTURE.md`, and product scope and direction belong in `PRODUCT.md`. Use `maintain-docs` for both.
- Code comments: use `docs-code`.
- Scheduled work with an owner belongs in the issue tracker or a plan, not in notes.

## Baseline Failures This Skill Prevents

In one real cleanup, 41 notes and about 1,600 lines shrank to 4 files and 220 lines once each note was checked against the code. Agents without this skill tend to:

- Trust a note's own status. One note said "not implemented" for code that had shipped. Another described a "current state" that never existed in the code.
- Keep notes whose file paths died in a later rewrite. About a third of the notes pointed at missing files.
- Write one file per topic plus index notes, so the file count grows and the indexes link to files that are gone.
- Keep resolved notes as history that git already records.
- Delete or rename a note while code comments and `AGENTS.md` still cite its filename.
- Leave architecture constraints and product scope parked in notes for months.

Treat those as red flags. Read the code first.

## Hard Rules

- Do not add a status field, a "last verified" date, frontmatter, or any other metadata that someone must keep updating. That mechanism is the one that failed. An entry is in the file because it holds. When it stops holding, delete it.
- Do not create index notes. Three files need no index.
- Do not keep an entry because verifying it was hard. Say that it is unverified.

## Workflow

Pick the mode from the request:

- **Add**: the user wants one thing written down, or you are about to write a note yourself. Run Phase 1, then go to Phase 4.
- **Tidy**: the user wants the notes trimmed, merged, or cleaned. Run every phase.
- **Check**: the user asks whether the notes are still valid. Run Phases 1, 2, and 7 and change no files.

### Phase 1: Find the Notes and Their Conventions

Do not assume `docs/notes/`. Find the directory the repository uses:

```bash
git ls-files | rg -i '(^|/)(notes?|dev-notes|engineering-notes|decisions|adr)/' | sed 's|/[^/]*$||' | sort | uniq -c
rg -n -i 'notes?/' AGENTS.md CLAUDE.md CONTRIBUTING.md README.md 2>/dev/null
```

Existing conventions win over this skill's defaults:

- Keep the directory's location and filename casing. Write in the language most of the existing notes use.
- If files already play the three roles under other names, keep those names.
- If the repository documents a notes convention that conflicts with the three-file shape, such as required one-note-per-file, tell the user and get a decision before restructuring.
- If there is no notes directory, ask where to create one, or use `docs/notes/` when the user leaves the choice to you.

For Tidy, record the starting point: the file count, the total line count, and the current commit hash. If the notes directory has uncommitted changes or untracked files, stop and ask the user to commit them first. When nobody can answer, stop and report that. Deletion is safe only when git can restore the files.

### Phase 2: Verify Every Note Against the Code

Split each note into its separate claims. A note with five follow-ups is five claims. Rows in an index note that appear in no other note are claims too. For each claim:

1. Check that every path it cites exists: `git ls-files --error-unmatch '<path>'`. Match the full path. A file with the same basename elsewhere is a different file until you have read it.
2. Check that every symbol, flag, command, and setting it names still exists: `rg -n -F '<symbol>' .`.
3. Read the code it points at and compare the behavior with what the claim says. A path that exists proves little. The behavior decides.
4. If a path disappeared or a workaround looks obsolete, use [`why`](references/pstack-adapter.md) to recover the decision. Locally, check `git log --oneline --diff-filter=DR -- '<path>'` and the introducing diff. Read the replacement code before assigning a verdict.

Ignore the note's own status, its tags, and words such as "open", "done", or "superseded". They are claims to check, not evidence.

Give each claim one verdict:

| Verdict | Meaning |
| --- | --- |
| Holds | The code still behaves as the claim says. For a direction: it is not built, and the code it would touch exists. |
| Resolved | The gap was fixed or the idea was built. |
| Superseded | A later change or note replaced it. |
| Code gone | The code it describes no longer exists. |
| Misfiled | It is true, but it is an architecture constraint or product scope. |
| Unverified | You could not confirm it either way from the repository. State what you checked and what is missing. |

Many claims are partly true: half the gap is fixed, the gap is real but the note's description of today's behavior is wrong, or the claim holds but its paths have moved. Give these Holds, rewrite the entry to what the code does now, and report what changed.

Keep the evidence for each verdict: the file and symbol you read, or the search that returned nothing. You need it for the report.

For independent batches, use [`swarm`](references/pstack-adapter.md) in partition mode when delegation is permitted. Keep workers read-only. Otherwise verify each batch locally. Require a verdict and evidence for every claim. Missing evidence leaves a claim Unverified. Only the coordinator edits notes.

### Phase 3: Delete, Merge, or Move

Apply the verdicts:

- **Holds**: rewrite the claim as an entry in the matching file, using the reference template. Merge claims about the same code into one entry.
- **Resolved, Superseded, Code gone**: delete. Do not keep them as history, and do not move them to an archive folder. The exception is a claim that records why something is deliberately the way it is. That one becomes a `decisions.md` entry even when its original problem is solved. The exception does not apply when a test, a lint rule, or a comment beside the code already states the reason. Then the code carries it, and the note is deleted.
- **Misfiled**: move it into `ARCHITECTURE.md` or `PRODUCT.md` with `maintain-docs` only when the user asked for that. Otherwise keep it as an entry in the closest of the three files, usually `decisions.md`, and name it in the report as misfiled with the document it belongs in. Never drop it before it lives in its new home.
- **Unverified**: do not silently keep or silently delete. Keep the entry, name it in the report as unverified, and let the user decide. When only one sentence of an entry cannot be checked, such as a claim about an external library, keep the verified part, restate the rest as an open question, and report it.

To tell a decision from a misfiled architecture constraint: a decision explains why specific named code looks odd, and a reader meets it while editing that code. An architecture constraint describes boundaries or responsibilities across the system and names no single place.

A claim that holds but seems too minor to keep still stays. List it in the report as a candidate to drop and let the user choose.

A single direction may stay as its own file with a dated name, such as `2026-03-01-offline-sync.md`, when it still applies to the current code and holds material that will not reduce to a few lines, such as a data model or a diagram. Link it from `directions.md` in one line. Length alone is not a reason.

Delete each source note with `git rm` once its claims are placed or dropped. Finish Phase 5's reference search for a file before deleting or renaming it.

### Phase 4: Add a Note

Before writing anything new:

1. Decide which of the three kinds the content is. If it is none of them, it does not belong in notes. See When NOT to Use.
2. Search the three files for an entry about the same code or topic: `rg -n -i '<symbol or keyword>' <notes-dir>`.
3. If one exists, update that entry. Create a new entry only when none does.
4. Verify what you write as in Phase 2. A new entry must name paths and symbols that exist now.

Do not create a new file for a new note unless it is a standalone direction.

### Phase 5: Fix References

Before deleting or renaming a note file, search the whole repository for its name, with and without the extension. Wikilinks such as `[[2026-03-01-offline-sync]]` omit it.

```bash
rg -n --hidden -g '!.git' -F '<note-filename-without-extension>' .
```

Keep the trailing `.`. Inside a loop or pipe, `rg` without a path reads standard input and reports no matches.

Check code comments, `AGENTS.md`, `CLAUDE.md`, and other docs. Point each reference at the entry that replaced the note, or remove the reference when the note was deleted with no replacement. A reference that guards live behavior, such as an `AGENTS.md` rule citing a note, means the claim probably belongs in `decisions.md`. Check it again before you drop it.

When fixing a reference in a document this skill does not own, such as `PRODUCT.md`, change only the pointer. If the sentence around it is now false, report it for `maintain-docs` and do not rewrite it.

Leave references inside changelogs, dated decision logs, and generated or snapshot reports as they are, and list them in the report. They record what was true on their date.

### Phase 6: Self-Check

Before finishing, check:

- Every relative link and cited note filename inside the notes directory resolves to a file that exists.
- A repository-wide search for each deleted or renamed filename returns only the historical records you chose to leave.
- Every path and symbol named in the surviving entries exists.
- No entry carries a status field, a verification date, or frontmatter.
- No index note remains.
- Each entry follows its reference template. A file may open with one sentence saying what it holds, and nothing else outside entries.

### Phase 7: Report

In the final response, say:

- The file count and line count before and after, and the commit hash from before the change.
- Each claim's verdict and its evidence, grouped by kept and deleted. One line each is enough. For a long note, give one line per section, not per sentence.
- Entries rewritten because the note was only partly true, and what changed.
- Claims that hold but are candidates to drop.
- Every file changed outside the notes directory, and why.
- Every claim left unverified, what was checked, and what would settle it.
- Misfiled content and the document it belongs in.
- **The largest loss.** When long notes were compressed to a few paragraphs, name the one note that lost the most, say what detail is gone, and give the command that restores it, such as `git show <commit>:<path>`. The user decides whether to bring it back.

For Check mode, report the verdicts and say that no file changed.

## Common Mistakes

| Mistake | Fix |
| --- | --- |
| Keeping a note because its status says "open" | Read the code. The status is a claim, not evidence. |
| Deleting a note because its status says "done" | Check whether it explains a deliberate choice. If so, it becomes a decision. |
| Marking a claim as holding because its file path exists | Read the code at that path and compare the behavior. |
| Writing a new file for each new note | Update or add an entry in one of the three files. |
| Moving resolved notes to an `archive/` folder | Delete them. Git history is the archive. |
| Adding `Status:` or `Last verified:` to entries | Remove them. Nobody will keep them current. |
| Deleting a note file without searching for its name | Search the whole repository first and fix each reference. |
| Hardcoding `docs/notes/` | Detect the repository's notes directory and conventions. |
| Parking an architecture constraint in `decisions.md` without saying so | Name it in the report as misfiled, with the document it belongs in. |
| Keeping a "why" note for a reason the code comment or test already states | Delete the note. The code carries the reason. |
| Running the reference search without a path inside a loop | Pass `.` so `rg` searches the tree, not standard input. |
| Reporting only "notes cleaned up" | Give counts, verdicts with evidence, outside edits, unverified claims, and the largest loss. |
