# Functions

Trace the main path and identify who owns each decision or side effect.

- Can a caller tell which effects will run and in what order? Check flags that quietly switch between a preview and a write.
- Does low-level parsing or I/O obscure a business rule? Would a named operation let the reader follow that rule in one place?
- Would a guard clause keep the main path visible without skipping validation, cleanup, or a required write?

A long but coherent operation can stay together. Flag a split only when the boundary makes a specific decision easier to check.
