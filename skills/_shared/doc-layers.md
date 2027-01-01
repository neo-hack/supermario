# Document layers

Each document answers one question. Write an answer in the layer that owns the question and link to it from the others.

| Layer | Document | Question it answers | Who changes it |
| --- | --- | --- | --- |
| 1 | Product principles (`principle-*` skills) | How to choose when options compete | The user |
| 2 | `GOALS.md` | How success is measured for this product | The user |
| 3 | `PRODUCT.md` | What is built, what is not, and why | The user decides. Agents propose. |
| 4 | `FEATURES.md`, `DESIGN.md`, `ARCHITECTURE.md` | When a feature is correct, how it looks, how it is built | Agents |
| 5 | Code and tests | What exists now | Agents |

Layer 1 spans every product. Layers 2 to 5 exist once per product.

## The rule

A higher layer constrains the ones below it. A lower layer may add detail and may not disagree. When two layers conflict, the higher one stands until the user changes it. Either the lower layer is stale, which an agent can fix, or the higher layer needs to change, which only its owner can do.

A measure of degree, such as how fast or how many steps, belongs in `GOALS.md`. A pass-or-fail behavior belongs in `FEATURES.md`. Scope belongs in `PRODUCT.md`, and so does the product's character: how it should feel, which products it borrows from and what it takes from each. The user approves every line of the character section. Facts about the user's own setup that the product depends on, such as where they publish, also belong in `PRODUCT.md`, so they are asked once.

The user's instructions in the current task rank above every layer.

## Outside the layers

`DECISIONS.md` is an append-only record of judgments made where the layers were silent. It constrains nothing by itself, and a past decision holds until the user reverses it. When the same kind of decision recurs, propose the principle, goal, or scope line that would settle it.

`README.md`, `CONTRIBUTING.md`, and `TUTORIAL.md` describe layer 5 for readers. They constrain nothing.
