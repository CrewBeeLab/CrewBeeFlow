# CrewBeeFlow Architecture

CrewBeeFlow is a headless orchestration and governance engine for coding-agent DAG workflows. It is independent from any GUI or desktop product: clients can use the CLI, HTTP API, or TypeScript SDK.

CrewBee Core remains the Agent Team asset definition layer. CrewBeeFlow is the execution control layer that turns those assets into FlowSpecs, node runs, typed artifacts, review gates, verification evidence, persisted state, and auditable events. OpenCode is the first worker host and executes agent sessions; it is not the flow control plane.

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

## State authority

OpenCode session completion is only backend evidence. A CrewBeeFlow node reaches `completed` only after the runner has collected declared artifacts, validated required contracts, evaluated blocking gates, and written the terminal node state. Flow-level completion requires all required terminal nodes and outputs to satisfy their policies.

## MVP dependency model

`dependsOn` and incoming `edges` are both treated as executable dependencies for DAG validation and cycle detection. The current completed-only ready-set schedules success/always paths; failure-edge activation belongs to the later node state projection that can observe failed upstream nodes. The FlowSpec validator checks missing node references, cycles across both dependency forms, duplicate node/output declarations, and artifact inputs or gate requirements that do not match declared upstream outputs.

## Non-goals

The MVP intentionally excludes GUI/Desktop coupling, a second production graph runtime, VM sandboxing, mature cloud multi-tenancy, marketplace features, and a full automatic merge engine. Future durable runners and additional worker backends must attach behind the existing runner/backend contracts.
