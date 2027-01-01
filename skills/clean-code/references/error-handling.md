# Error Handling

Follow a failure to the first caller that can act on it.

- Does a catch, fallback, or sentinel turn a failed request into a valid result? Check what the caller retries, displays, or persists.
- When an error is wrapped, can the caller still identify the cause and distinguish recoverable failures?
- Are validation and recovery at a boundary that knows what to do? A check on external input can be essential even when the static type looks precise.

Compare with the documented contract and existing tests. A deliberate empty result or best-effort operation may already be correct.
