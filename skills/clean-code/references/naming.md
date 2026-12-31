# Naming

Read the call site before the definition. Where could a plausible reading lead to a mistake?

- Does the name show the domain concept, unit, or direction? A caller might pass seconds to `timeout` when the implementation expects `timeoutMs`.
- Does a predicate make both branches clear? Check whether a double negative reverses the intended meaning.
- Does the same word mean the same thing nearby? A function named `getCached` that performs network I/O breaks a caller's expectation.

Suggest a rename only when it resolves an ambiguity. Check public consumers before proposing changes to exported names.
