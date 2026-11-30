# Integration audit

The audit inventories the account, the two central programs and the spreadsheet inspiration. The accompanying [upstream inventory](upstreams.json) records the default-main commit inspected, visible branches, license headings, README excerpt, selected implementation file and declarations or lookup error. scripts/audit.py reproduces the GitHub inventory with read-only calls. Of 25 named repositories or candidate matches, 23 were accessible. SONAPSE-NEXUS and CausalScope returned 404 under those exact names. CausalScope repository-name search also returned no result. Embedded or differently named implementations remain possible.

| Repository family | Inspected overlap | Decision |
|---|---|---|
| spreadsheets-are-all-you-need | Spreadsheet transformer inference | Architectural inspiration. No source or workbook copied; repository license endpoint returned 404. |
| SONAPSE-central, SUPERMIX-central | Campaign studies, evidence infrastructure | Reuse the installed nexus-research package. Keep schedulers, registries and external uploads outside this runtime. |
| SONAPSE-SCX | Native connectome creation, sparse endpoints, .scx save/load and validation | Export an LIF-only topology view; include all unsupported cells, edges and state in the embedded checkpoint. Verify a signed LIF-to-LIF edge and exact JSON recovery. |
| CONNECTOME, ORIGIN, MORPHOGENESIS, NEUROWEAVE-N1, NEURO-VIRTUAL | Connectome, routing and graft boundaries | Candidate source adapters. Port dimensions, time units, and model-specific state need per-format fixtures. |
| SONAPSE-RECURSION, ONEIRIS, FRACTAL, SYNAPSE-X | Hierarchy, predictive models, body schema | Keep bounded native examples. No compatible foreign execution contract demonstrated. |
| NEUROWEAVE-LAB, ANALOG, Two-Soma-Neuron-Lab, NEUROGRAFT, GenesisEngine | Neural dynamics, grafts and simulation UIs | Documentation/tree inventory and selected source where available. Morphology and dual-soma integrations remain open. |
| Supermix-Aether | Native PyTorch affine output decoder | Read known-local v1 checkpoint, convert 7 × 32 weights and bias into cells. Compare eight inputs against PyTorch CPU. |
| SUPERMIX-Poseidon, Tether, Archimedes, ANTIPODE | Connectomes, training datasets and checkpoint infrastructure | Distinct model schemas. Full model import and replay require upstream parity fixtures. |
| NEXUS-Local-Workspace | Local browser workspace | Shared evidence schemas live in nexus-research. Use ExperimentManifest directly. |

## Reproducing adapter checks

Run `python tests/bridges.py` with sonapse-scx 1.0.0 and nexus-research 0.1.0 installed. The test constructs and reloads a native artifact, checks both endpoint IDs and the negative weight, and verifies 30 manifests with the upstream Pydantic schema. The SCX representation preserves coordinate IDs in lattice_id_map and retains original dynamics in lattice_checkpoint. General SCX files cannot currently be imported into the workbench.

```sh
python integrations/scx.py examples/living-connectome.slat local-projection.scx
python integrations/nexus.py research/smoke-1796071449326.json local-manifests.json
python integrations/aether.py PATH_TO_TRUSTED_SCALAR_11_PT --output local-decoder.slat
```

The local scalar-11.pt fixture had SHA-256 050360271b53b2f5211fcfb0c2aaf8211aaf7b8c9ce5dfd8dd89477692f44290. PyTorch 2.11.0+cpu produced maximum absolute error 1.09e-7 on eight probes with seed 17. Only the selected affine decoder is portable. Its weights are excluded from the release. The shared contracts are signed numeric ports, explicit time boundaries, canonical checkpoint values and upstream evidence IDs. NEXUS manifest serialization and revalidation passed. Evidence-bank ingestion, remote publication and full SUPERMIX model replay are unverified.

Licensing was checked at the file-heading level. MIT, Apache and GPL headings and a project-specific license matrix appear among inspected projects. Neither central repository exposed a root license file in the inspected tree. No upstream implementation was vendored. Optional adapters call separately installed packages; consult upstream terms when redistributing those packages, weights or artifacts.
