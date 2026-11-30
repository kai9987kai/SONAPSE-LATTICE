# Performance

Node 24.13.1, Windows CPU, 1,000 tick samples on an eight-cell graph with three synapses. Across five seeds, mean elapsed time including graph construction was 7.37 ms with Hebbian updates and 5.48 ms with frozen weights. Individual plastic runs ranged from about 81,000 to 200,000 ticks/s. The short samples include warmup and runtime noise. The workbench's Run button deliberately advances roughly eight ticks per second for inspection.

Four examples per epoch for 500 XOR epochs took a mean 19.97 ms per seed, including model initialization and final scoring. These measurements describe these small graphs. Every tick traverses the topological order and sparse edge lists; constructing a nested candidate also clones its child state. There is no dense adjacency allocation. The sheet renders visible rows and columns; graph Canvas still draws every cell and connection. Peak RSS, sustained throughput, GPU behavior and large-network scaling were not measured.

Reproduce with npm run benchmark:smoke. The underlying timing for each row is in research/smoke-1796071449326.json.
