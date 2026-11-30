# Nested computation

A nested cell declares a child lattice, an input constant and an output cell. Its parent evaluates a formula, writes the result to the child's input, advances the child once and reads its output. The child advances in an independent candidate state so a later parent failure cannot partially commit it. Open Recursive cell, select B1 and expand its JSON in the inspector.

The implementation supports finite hierarchy through three child levels and the aggregate resource caps. It clones child state per active step. That cost should be profiled before using deep hierarchies; no speedup has been established. Self-invocation, learned substitution and automatic resource allocation remain open.
