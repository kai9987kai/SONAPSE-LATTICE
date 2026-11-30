# Architecture

```mermaid
flowchart LR
    UI[Virtual sheet and graph] --> Runtime
    CLI[CLI and campaign runner] --> Runtime
    Runtime --> DSL[Formula AST and interpreter]
    Runtime --> Scheduler[Topological and delayed execution]
    Scheduler --> Cells[Numeric, neural and nested cells]
    Runtime <--> Snapshot[slat/1 checkpoint]
    Snapshot --> SCX[SCX topology projection]
    CLI --> Evidence[Per-seed JSON]
    Evidence --> NEXUS[NEXUS manifests]
```

src/runtime.js owns validation, bounded tables, incoming and outgoing sparse indexes, event queues, cell order and commit boundaries. src/runtime.d.ts defines discriminated cell types for TypeScript consumers. src/formula.js owns grammar and shape checks. src/optimization.js records a scalar reverse-mode tape. src/lab.js defines example networks and learning procedures. src/development.js proposes bounded structural changes. A nested module owns a child runtime with a scalar or tensor port on each side.

The browser uses ES modules, Canvas and virtualized DOM cells. The CLI uses native Node modules. Python bridges run in separate local processes. No browser endpoint runs imported code. To implement a trusted cell type, extend the closed type union, constructor validation, step dispatch, snapshot fields and replay tests together. Runtime plugin loading is pending.
