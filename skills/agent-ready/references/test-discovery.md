# Test discovery and migration

## Audit a feature from the outside in

Start with a user action from the product contract, a recent fix or a public entry point. Prefer a behavior that crosses a boundary, such as changing a setting and using it in the next session. If the repository has a verification skill, try its documented route first.

1. Starting from the feature name, locate the test an agent would copy. Record the file, runner target and full test ID. Check how the runner discovers it and whether the relevant CI job selects it.
2. Read the assertion and the fixture. A success message for a setting proves acknowledgment. To prove the setting took effect, inspect the next operation at the receiving boundary. Record which parts run for real and which are simulated.
3. Run the narrowest safe command from its documented directory with isolated state. Match the intended IDs against cases that actually passed. Separate skipped, filtered, failed and unobserved cases. If a prerequisite is unavailable, report the exact gap and leave execution unverified.
4. Report one row per sampled behavior. Include its entry point, nearest example, assertion, command, result and where the next regression case belongs. Distinguish a missing behavior check from a working check hidden in an unrelated suite. Score the sample only.

## Decide whether to reorganize

Look for unrelated behaviors hidden under one historical name, duplicated setup that has diverged, helper files discovered as test targets, and cases absent from the runner or a feature map. Show a concrete consequence, such as the documented model command missing a model test buried in cancellation. File length alone cannot establish a defect.

Prefer fixing a stale command or registration when that solves the problem. For mixed suites, group cases by behavior within the project's runner conventions. Keep private unit tests near the implementation. Share setup where the same lifecycle and isolation rules apply. Keep independent suites when they need different binaries, credentials or runtime isolation.

For Cargo, a package can use `tests/integration/main.rs` with `mod models;` and `tests/integration/models.rs`. Confirm the target with `cargo test --test integration -- --list`, then run `cargo test --test integration models::` from the owning package. Qualify the package with `-p` in workspaces. Multiple top-level targets may be appropriate. Check runtime and shared-resource contention before combining them.

## Preserve coverage when tests move

- Capture runner inventories on both revisions with the same features, platform and filters. Qualify IDs by package, target, module and parameterization. Record ignored cases separately. For local edits, include relevant untracked inputs in the snapshot.
- Map old IDs to new IDs from the actual diff. Compare assertions, inputs, fixtures, timeouts and skip conditions. Check setup and teardown under the new execution order. Account separately for any intentional new, removed, split or merged cases.
- Search for old paths and selectors in build scripts, probes, CI, active docs and project-local skills. Update affected references in the same change. Keep historical reports accurate to their revision.
- Rerun the focused command, affected verification recipes and the repository gate. For a selector guard, try one valid and one stale name together in scratch space. A guard that only catches zero matches can miss partial coverage loss.

### Optional inventory helper

Use native runner reports when they already compare identities. Otherwise, with Python 3, export one unique, fully qualified ID per line in UTF-8. Exclude runner summaries. Keep the raw reports for review. From the skill directory run the following with scratch paths set by the caller.

~~~sh
python3 scripts/check-test-inventory.py "$before" "$after" --moves "$moves"
python3 scripts/check-test-inventory.py "$expected" "$passed"
~~~

The optional moves file contains two tab-separated IDs per line, old then new. Include only one-to-one renames. The second command compares the expected IDs for a focused selection with the passing IDs for that selection. The helper checks identity only. Compare skip states and assertion behavior separately.
