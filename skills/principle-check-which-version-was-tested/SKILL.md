---
name: principle-check-which-version-was-tested
description: Decide whether a test run, CI result, or prior finding still applies after local edits, a new push, or a change of revision.
disable-model-invocation: true
---

# Check Which Version Was Tested

Identify what the check actually examined before using its result for the version under review.

- For CI, match the run to the commit it tested. A branch name can survive many pushes. For local work, include relevant staged, unstaged, and untracked inputs. Two runs at the same HEAD can exercise different code.
- If the inputs differ, trace the change through affected callers and configuration. An unaffected finding may still inform the decision. Attribute it to its original revision and never count it as a fresh run.
- If the change could affect the result or the original inputs are unknown, repeat the affected check when in scope. For reporting alone, identify the earlier result and leave the current version unverified.
