# Limitations

The core executes a small bounded CPU graph on one thread. The UI has one active sheet and one in-memory checkpoint; export preserves results across sessions. Branch comparison replays the unmodified checkpoint for at most 5,000 ticks. Historical traces are session-local. Matrix operations are bounded to rank two. Imported formulas and checkpoints do not define executable plugins.

Timing depends on platform, VM warmup and graph shape. Native integrations cover specific slices. General SCX import, full SUPERMIX execution, NEXUS bank ingestion, large sparse connectomes, long-running resumable training and all optional biological extensions need additional work. Read IMPLEMENTATION_STATUS.md for the subsystem-level inventory. No biological validation or evidence of general intelligence was collected.
