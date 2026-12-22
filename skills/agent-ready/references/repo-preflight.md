# Repo facts that break plans

Each row comes from a real plan that had to be revised. Check every row before drafting a plan, and again before reviewing an implementation. `scripts/repo-facts.sh` covers the rows marked with a star. Skip a row whose stack does not apply, and say so.

| Fact | Why it matters | Check |
|---|---|---|
| ★ Which branch holds the code, and whether it is pushed | The default branch may hold an older app, and a stack based on the wrong trunk is useless. | `git branch -a`, `git rev-list --count origin/<b>..<b>`, and compare top-level folders. |
| ★ CI pull-request branch filters | Stacked PRs based on a feature branch can run no CI at all. | Read the trigger blocks in the CI config. |
| ★ How dependent PRs reach the target | A parent merge can leave a child targeting an intermediate branch. Squash and rebase can change commit identities. | Check the repository's merge options against the target's rules. Record the chosen method, deletion policy, unknowns and who can retarget and restack. Always read the child's actual base after a merge. |
| ★ Whether any check is required | A failing check may be advisory. | Inspect branch protection and applicable rulesets. If access fails, report required checks as unknown. |
| ★ Which checks already fail on trunk | A fix in a separate worktree leaves the branch point broken. | Rerun failures at the base SHA. Identify affected PRs and verify their actual branch point contains the fix. |
| ★ Folders the linter ignores | A shared config can ignore a whole folder name such as `**/lib`, so layer rules never run there. | Ask the linter whether a probe path in each source folder is ignored. |
| Test discovery and selection | A passing command can run zero tests or quietly drop a renamed case. | Identify the runner targets, feature maps, and CI filters. Before a test move, save the base inventory and skip state in scratch. See [Test discovery](test-discovery.md). |
| Harness names and singletons | Seed names, scenario scripts, debugger and dev-server ports, and session directories are often fixed, so parallel lanes collide. | Read the QA harness config and scripts. |
| Where the app stores state | The database, logs, settings, and browser storage each need their own override, or test lanes write the operator's real data. | Search for the app data directory, the log directory, and settings stores. |
| Raw rows crossing a boundary | Renaming wire fields while some reader still gets raw database rows compiles and reads `undefined`. | List every raw-row reader before any rename. |
| Data stored as serialized JSON | Renaming the fields of a stored structure breaks records already written. | Find serialize-into-column calls, and add round-trip tests against old records. |
| Logic already in the schema | Triggers, cascades, and constraints may already enforce a guard the plan wants to add in code. | Read the migrations before planning a guard. |
| Lint rules that block each other | A type-import ban plus a layer ban can leave no legal home for shared types. | Allow type-only imports from generated contracts everywhere. |
| Feasibility of every "goes to zero" check | A budget set to zero fails if no PR moves the last sites. | Count the remaining sites by file, and assign each to a PR. |
| Two-parent PRs and shared files | Parallel PRs that edit the same file conflict. | Order them, or give them disjoint file boundaries. |
| Environment variables | Scattered environment reads drift from the documented list. | Keep one list and a check that fails on missing or unused names. |
| Transaction mode on moved writes | A read-then-write moved into a deferred transaction can fail with "database is locked" under concurrent writers, for example SQLite in WAL mode. | Use an immediate or locking transaction for read-first writes. |
| Error mapping in a new client | A new SDK can turn 401 and 429 into parse errors and drop retries. | Diff the error types, test non-standard error bodies, and compare retry behavior. |
