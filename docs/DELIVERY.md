# SONAPSE-LATTICE 0.1 delivery report

The local release delivers an editable computational graph, ten executable examples, a shared browser/CLI CPU engine and two completed synthetic campaigns. The full master specification remains a longer research program. [Implementation tracker](IMPLEMENTATION_STATUS.md) · [Remaining tasks](ROADMAP.md)

## Implemented functionality

Cell edits affect the graph used by the scheduler, trainer and exporter. The runtime validates references, dimensions and resource limits, rejects instantaneous cycles, commits ticks atomically and can replay a saved state. Immediate formula connections, one-tick synapses, multi-rate updates, queued external events and recurrent state have explicit semantics. Cells can embed child graphs. The workbench provides numerical inspection, live traces, editable formulas, graph wiring, structural interventions, checkpoints, matched-tick branch comparison and JSON import/export.

The ten examples cover neural XOR, living connectome, formula discovery, developmental network, graft laboratory, recursive cell, neural time machine, heterogeneous agent, computational imagination and transformer transparency. The last is a two-token one-head encoder block with residuals, feed-forward computation and normalization. The demos use small CPU-compatible models.

## Scientific experiments

Two campaigns executed 65 variant/seed runs total, using seeds 1–5. All 65 completed. Individual values and sample standard deviations are in [per-seed results](SEED_RESULTS.md); configurations and matching limitations are in [experimental protocols](EXPERIMENTAL_PROTOCOLS.md). The native evidence is [the 30-run campaign](../research/smoke-1796071449326.json) and [the 35-run campaign](../research/mechanisms-1796071449843.json). Earlier execution artifacts are retained separately.

| Paired comparison | Budget per seed | Observed outcome |
|---|---|---|
| XOR, initialized vs trained tanh network | 500 epochs, 2,000 SGD updates | Mean truth-table accuracy rose from 50% to 95%. Four trained models fit every row; seed 3 fit three. |
| Polynomial discovery, selected mutations vs random walk | 96 proposals, 24 train / 24 validation / 48 test samples | Selected search reached numerical zero test error in 5/5 seeds. Random walk did so in 2/5. Mean MSE was 2.13e-32 vs 0.8569. |
| Hebbian vs frozen connections | 1,000 ticks per arm | Mean spikes 465.2 vs 464.2. The count difference provides no functional performance criterion. |
| Direct vs rate-coded vs hybrid graft regression | 256 training updates, 64 held-out samples, 16 carrier ticks/sample | Mean MSE 0.0000595, 0.05567 and 0.06645 respectively. The direct representation retained both coordinates of the linear target. |
| Learned one-step planning vs reactive control | 16 observed steps per arm | Mean reward −31.8 vs −21.0. Both reached the goal. A cold-start directional error delayed the planner on the two negative-goal cases. |
| Development vs fixed seed graph | 128 ticks, eight development windows | Mean spikes 58.2 vs 30.6. The adaptive graph ended with 14 cells and eight edges, while the control retained eight cells and zero edges. |

The formula result gives preliminary evidence for selection on this grammar and target. Graft learning successfully transmitted a linear signal; the hybrid representation and internal planning gave no advantage on their tested tasks. Growth increased activity and compute. Functional benefit, transfer, biological fidelity and generalized adaptive intelligence remain unestablished.

## Technical validation

- npm ci and npm run build completed on Windows with Node 24.13.1. The build loads and steps all ten projects before emitting them.
- 30 Node tests passed. These cover AST behavior, rank and shape checks, numerical errors, finite-difference gradients, all three optimizers, analytical membrane dynamics, refractory intervals, events, delayed and multi-rate execution, structural changes, rollback, resource limits and all ten 100-tick checkpoint continuations.
- The Playwright workflow passed in Chromium 159.0.8154.6. It exercised new lattice creation, adding and wiring cells, entering formulas, stepping, training, branching, checkpoint restore, export/import and a narrow viewport. The cross-engine comparison initially required exact equality. Transcendental output differed at floating-point precision; final parity passed with relative and absolute tolerance 1e-12. Same-engine replay tests use exact state comparison. Firefox and WebKit remain untested.
- The transformer output and attention weights matched an independent array implementation within 1e-12 for the supplied fixture. This verifies the toy encoder configuration.
- [Workbench screenshot](../research/workbench.png) · [Training screenshot](../research/training.png) · [Timing measurements](PERFORMANCE.md).

## Integration status

The SCX bridge round-tripped a signed LIF-to-LIF synapse, the ID map and the exact embedded lattice. NEXUS validated 30 local ExperimentManifest records. The Aether bridge converted one real 7 × 32 decoder layer and matched PyTorch within 1.09e-7 on eight seeded inputs. The checks cover projection, schema interchange and one affine layer respectively. Full foreign connectome execution, generic model import and shared-bank ingestion remain open. [Repository and licensing audit](INTEGRATION_AUDIT.md)

## Resume

Start with npm run dev for the workbench, npm test for deterministic conformance and npm run benchmark:smoke for the paired seed campaign. The prioritized [roadmap](ROADMAP.md) lists unfinished features and validation criteria. The release ZIP contains the source, documentation, tests, examples and evidence. Its local server and headless CLI require only Node.
