# Execution semantics

A checkpoint at tick t holds committed outputs and state. A step delivers events timestamped t+1 in insertion order, sums equal destinations, evaluates formula references topologically, then commits proposed outputs, membrane variables, refractory counters, child states, pending events and synaptic weights together. Immediate cycles are rejected. PREVIOUS and every explicit synapse read committed t values. Initial constants expose their configured values; other outputs default to zero.

Cells with period p compute when t modulo p is zero and otherwise hold their prior output. A LIF activation advances its local equation by one model time unit. Rest and reset are zero in normalized voltage units; tau is in active updates. Optional refractoryTicks counts subsequent active updates. Edges learn after evaluation using clipped w + rate × previous_pre × new_post, including held samples in a multi-rate graph.

A structural edit constructs and validates a new graph, including a trial tick on a disposable branch. It enters at a tick boundary. In the browser Apply changes the definition, while Step computes the edited graph. Checkpoint replay is deterministic in the same engine. Compare browser and Node transcendental results with absolute and relative tolerance 1e-12.
