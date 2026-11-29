---
name: in-your-own-words
description: "Use when explicitly asked to restate your understanding of the user's goal and the problem they want to solve, including before work starts or when scope changes."
disable-model-invocation: true
---

# In Your Own Words

Explain, in your own words, what you understand the user wants to achieve and which problem they are trying to solve. Use the current request and conversation context. Keep the user's important constraints, distinguish assumptions from stated intent, and mention material uncertainty without inventing requirements.

Keep the response concise. This is an understanding check, not an implementation plan, a completion report, or an imitation of the user's voice. A standalone invocation ends with the restatement; if the user also asks you to proceed, continue the authorized work without adding a confirmation gate.

Pair this with [what-have-done](../what-have-done/SKILL.md): this skill aligns on the intended outcome before or during work; its companion explains the actual outcome and verification afterward. Do not automatically chain the two skills. This skill is invoked only at the user's request.
