# SONAPSE-LATTICE

An editable computational spreadsheet for experiments with formulas, spiking neurons, sparse learned connections and nested modules. The workbench and CLI import the same CPU runtime. Version 0.1 is the foundational release.

![Measured workbench state](research/workbench.png)

## Start on Windows, macOS or Linux

Use Node 20 or newer. The reference run used Node 24.13.1. There are no npm runtime dependencies.

```sh
npm ci
npm run build
npm run dev
```

Open http://127.0.0.1:8786. For the portable distribution, extract the ZIP and run `node server.js` in its root. Browser edits live in memory until you export a .slat checkpoint.

## First experiment

1. The living connectome opens paused after 32 simulated ticks. Select D1 in the sheet or graph. The inspector shows the formula inputs and incoming synapses.
2. Click **Checkpoint**. Select A1, set its drive to `3`, and click **Apply**. Step forward a few ticks.
3. Select D1 and click **Compare branch**. The control replays the saved state to the current tick. **Restore** returns to the original checkpoint.
4. Open **Neural XOR**, then **Train XOR**. Each click applies 2,000 online SGD updates. The chart shows measured training loss. Export the resulting model to inspect its weights headlessly.

## Headless work

```sh
node cli.js validate examples/living-connectome.slat
node cli.js run examples/recursive-cell.slat --ticks 100
node cli.js inspect examples/graft-laboratory.slat
node cli.js compare examples/neural-xor.slat examples/neural-xor.slat
node cli.js train examples/neural-xor.slat 500
node cli.js fit experiments/affine.slat experiments/affine.json
npm test
npm run benchmark:smoke
node experiments/mechanisms.js
```

The run command prints a complete checkpoint. On PowerShell 7 use `node cli.js run examples/living-connectome.slat --ticks 100 | Set-Content -Encoding utf8NoBOM continued.slat`. Fit and train print a result object containing a checkpoint. Benchmark runs write timestamped local files in research/.

## Verification and evidence

Browser testing requires Python, Playwright and Chromium. Install with `python -m pip install playwright` and `python -m playwright install chromium`, then run `npm run test:e2e`. Native integration tests use the optional upstream Python packages described in the audit.

Read the [delivery report](docs/DELIVERY.md), [implementation status](docs/IMPLEMENTATION_STATUS.md), [architecture](docs/ARCHITECTURE.md) and [integration audit](docs/INTEGRATION_AUDIT.md). The [roadmap](docs/ROADMAP.md) gives the next implementation tasks and verification commands.
