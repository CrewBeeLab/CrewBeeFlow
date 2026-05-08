# CrewBeeFlow Architecture

CrewBeeFlow is a headless orchestration and governance engine for coding-agent DAG workflows. It is independent from any GUI or desktop product: clients can use the CLI, HTTP API, or TypeScript SDK.

## Layers

```text
CLI / API / SDK
Flow Domain: FlowSpec, NodeSpec, EdgeSpec, GatePolicy, ArtifactContract
Runner: LocalRunner, scheduler, node execution, gate execution, reconciliation
Worker Backends: WorkerBackend, OpenCodeWorkerBackend, MockWorkerBackend
Execution: git worktree sandbox, environment resolution
Data: PostgreSQL-oriented StateStore, artifact refs, run events
Observability: structured logs, traces, diagnostics
```

OpenCode is the first worker host. CrewBeeFlow remains the flow state authority.
