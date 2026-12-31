---
name: principle-diagrams-must-match-code
description: Use when drawing or reviewing a diagram of an implemented system to check that its arrows, ordering, and branches match the source.
disable-model-invocation: true
---

# Diagrams Must Match Code

For each arrow, find the code or configuration that establishes the relationship it claims. An import establishes a dependency. A call, event subscription, or state transition needs its own evidence. Leave out unsupported arrows and flag any gap that affects the explanation.

- Follow the relevant input through the implementation. Show who initiates the work, who waits, and where control returns. Include failure, cancellation, or recovery paths that change the outcome.
- For example, if a handler queues a job and returns immediately, draw the acknowledgement separately from the worker finishing the job.
- For a comparison, trace the same input in both versions. If the old path is unavailable, show the current path and identify the missing evidence.

Keep runtime claims separate. A diagram can explain how a path works without showing that it ran.
