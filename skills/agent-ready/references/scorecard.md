# Agent-friendliness scorecard

Score each question pass, partial, or fail, and back each score with a number or a file and line. The judge is an agent that sees only the files it opened, copies the nearest example, and takes the shortest path that compiles.

| [Check ID](audit-baseline.md) | Question | How to measure |
|---|---|---|
| 1. `instructions` | Are the agent instruction files true? | Check every count, path, and "X owns Y" claim in `AGENTS.md` / `CLAUDE.md` against the code: for example the command count in the registry, the files that really write each table, and paths that no longer exist. |
| 2. `examples` | Is the nearest example the right one? | For 2 or 3 common tasks (call the backend, invalidate a cache, add a field), open the file an agent would copy first. Count callers that skip the intended hook or helper. Check whether tests or stories still point agents to an obsolete implementation. |
| 3. `fail-fast` | Do wrong changes fail fast? | Is the contract generated or hand-mirrored? Is a missing registration caught at build time? What does a mock return for an unknown command? Is lint in CI, and which folders does the linter ignore? Are any checks required? |
| 4. `change-locality` | Does one change stay in one place? | Count the files you must touch to add one command or one column. Count how many places hand-list each important field, and how many cache-invalidation call sites there are. |
| 5. `single-path` | Is there one way to do each task? | Tables with two writers, entities read two ways, two clients or two implementations of the same job. |
| 6. `placement` | Can an agent tell where new code goes? | Is the folder-placement rule written down and enforced? Count the counter-examples. |
| 7. `enforcement` | Are the rules enforced by tools? | Split every rule in the instruction files into tool-enforced and prose-only. Count the prose-only rules that are already violated. |
| 8. `module-depth` | Are the modules deep? | A small interface hiding real behavior, such as an agent loop behind a trait. Note these as the parts to keep. |
| 9. `test-discovery` | Can an agent find, extend and run the test for a user-visible behavior? | Follow [Test discovery](test-discovery.md). Show the behavior, test path, assertion, focused command and actual result. Score partial when a real check is hard to locate or run. Fail a missing assertion, stale selector or silently skipped case. |

Useful counts, in any stack:
- raw data-access calls by folder, and how many of them sit in the data layer
- backend calls from UI code outside the hooks or API layer
- cache invalidation call sites, and whether one central helper exists
- registered commands or routes, compared with the count the docs claim
- files that import upward across layers

## Red flags

Screen the current shape and every proposed target against these. Tag each finding with its name.

- **Shallow module.** A large interface hiding little. Callers coordinate several calls to finish one operation.
- **Information leakage.** One internal decision, such as a wire format, schema, or policy, appears in several modules, so changing it needs coordinated edits.
- **Temporal decomposition.** Modules split by execution order (load, validate, save) instead of by the knowledge they own.
- **Pass-through method.** A layer that forwards the same arguments to a method of the same shape and adds nothing.
- **Split ownership.** More than one module writes the same state or keeps its own copy.
- **Two ways to do one task.** Agents copy whichever way they find first, so both keep gaining callers.
- **Importable internals.** Internals reachable from outside the module, so the shortest path imports them.
- **Hand-synced list.** Two or more places list the same items, and adding one means editing every list.
