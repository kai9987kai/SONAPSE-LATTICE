# Experimental protocols

Run npm run benchmark:smoke and node experiments/mechanisms.js. Each campaign uses seeds 1–5, with one row per seed and variant. Elapsed milliseconds include in-process setup and vary with JIT warmup. Raw files keep curves, candidate lineage where applicable, metrics and failure status. The smoke file also identifies the source hashes and Node version. Repeat files get new timestamps.

- XOR pairs identical seeded weights before and after 500 epochs, four online examples per epoch, rate .08. Accuracy measures the complete training truth table. The untrained arm measures initialization. A convergence result does not measure generalization.
- Formula search draws 24 training, 24 validation and 48 test samples uniformly on [-2,2] for y = x²+x. The training criterion guides the parent, validation selects the final expression, and the test set scores it once. Random walk retains unselected parents; both variants have 96 proposal slots and an 80-character limit. Accepted evaluation counts and FLOPs can differ.
- Hebbian ablation changes only learning rates; baseline rates are zero. Both arms take 1,000 ticks at seed-dependent tonic drive. Spike count and last readout are descriptive.
- Graft reconstruction uses identical rows, target, carrier ticks, training updates and two parameter slots. The direct representation contains the sufficient input. Timing includes redundant carrier work in the direct control.
- Navigation compares real cumulative negative squared goal distance and first arrival over 16 ticks. Goal direction and distance vary with seed. The learned one-step planner starts with a zero displacement estimate. Extra planning arithmetic is unmatched.
- Development compares fixed and regulated seed networks over 128 ticks. Activity is aggregated per neuron and 16-tick window. The adaptive arm can add cells, so total spikes and operation budgets diverge.

The five seeds are descriptive. No hyperparameter search, confidence claim, statistical significance test, hardware-general latency estimate or broad model ranking is implied.
