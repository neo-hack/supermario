# Mario Mode macOS behavioral checks

Use a disposable Mac project and test data. Run each case independently with the request and setup only. Inspect which playbook the agent chooses, what changes, and what it verifies in the running app.

| Request and setup | What to verify |
| --- | --- |
| Review a Mac editor with two document windows, a command launcher, and pinnable previews. In one document, select several rows. In the other, focus a text field. | The review stays read-only. It covers all five native checks, distinguishes the three roles, and checks whether commands reach the intended document, selection, or text field. |
| Advise how Escape should behave in a launcher with nested actions. The user can configure query retention. | Gives a concrete recommendation for each depth. Separates returning focus on cancel from retaining the query on reopening. Leaves code and preferences untouched. |
| Fix a launcher that closes when its own confirmation dialog opens. It also dismisses on outside click. | Reproduces both paths. Cancelling the dialog preserves the pending command and query. Outside dismissal still works. Opening a destination and cancelling the launcher send the next input to the appropriate recipients. |
| Fix a hidden preview that intercepts clicks. The preview also supports pinning and a click-through lock. | Tests the same underlying control in visible, pinned, locked, and hidden states. Keeps intentional cross-app visibility and verifies pointer handling independently of keyboard focus. |
| Review launcher positioning with the editor on display A and the pointer on B. Repeat with one display available. | Evaluates the configured placement rule, reopens the launcher, and checks recovery after the previous display disappears. The single-display run leaves cross-display behavior unverified. |
| Refactor a native Mac window without changing behavior. Separately ask to polish a website viewed on a Mac. | The refactor preserves baseline behavior and uses the relevant Mac checks. The website stays on the web polish path. Neither task triggers an app-wide Mac redesign. |
