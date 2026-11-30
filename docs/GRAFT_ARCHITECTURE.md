# Graft architecture

A graft projects a bounded vector onto a scalar using explicit weights. Connect this output to a LIF cell to create a spike encoder. In the demo, D1 decodes the resulting spike train using a first-order rate estimate. Every intermediate is a selectable cell.

The reconstruction campaign trains two decoder coefficients with SGD for 256 independent samples, then freezes them for 64 fresh samples. The direct variant observes two dense coordinates. The pulse variant observes the 16-tick firing rate plus a bias. The hybrid observes the first dense coordinate plus the rate. All arms execute the same carrier for accounting, including the direct control. These are rate-code feature comparisons. Spatial pulse-wave propagation and injury experiments remain open.
