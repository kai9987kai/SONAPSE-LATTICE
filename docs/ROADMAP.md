# Resume development

1. Extend graph conformance with typed input/output declarations, cross-sheet references, stable IDs independent of addresses and rename/move transactions. Add a replay fixture for moving a referenced cell.
2. Add optimizer-state serialization and campaign resume keyed by source/configuration hashes. Test interruption after a seed and mid-epoch.
3. Implement STDP with timestamped spike histories and configurable synaptic delays. Test simultaneous and delayed spikes against analytical expectations.
4. Add named checkpoint branches, replayable interventions, nested navigation, worker cancellation and measured operation budgets. Verify browser parity on Firefox and WebKit.
5. Implement broader SCX import with loss reports and fixture coverage; add a second SUPERMIX layer only after validating upstream execution parity. Verify NEXUS bank ingestion using a local isolated bank.
6. Extend scientific evaluation with preregistered damage-recovery tasks, an oracle polynomial baseline, capacity-controlled growth controls, learned surrogates and matched-cost planning.

Run npm ci, npm run build, npm test and npm run test:e2e before changing runtime semantics. Run python tests/bridges.py with the optional research packages. See EXPERIMENTAL_PROTOCOLS.md for the two campaign commands.
