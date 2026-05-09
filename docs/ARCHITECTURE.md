# CrewBeeFlow Architecture

CrewBeeFlow is CrewBeeLab's independent headless Agent DAG Workflow Engine for coding-agent workflows. It is independent from any GUI or desktop product: clients can use the CLI, HTTP API, or TypeScript SDK.

CrewBee Core remains the Agent Team asset definition layer. CrewBeeFlow is the execution control layer that turns those assets into FlowSpecs, node runs, typed artifacts, review gates, verification evidence, persisted state, and auditable events. OpenCode is the first worker host and executes agent sessions; it is not the flow control plane.

Chinese version: [ARCHITECTURE.zh-CN.md](./ARCHITECTURE.zh-CN.md). See also [STUDIO_INTEGRATION.md](./STUDIO_INTEGRATION.md).

## Layers

```text
CLI / API / SDK
Flow Domain: FlowSpec, NodeSpec, EdgeSpec, GatePolicy, ArtifactContract
Runner: LocalRunner, scheduler, node execution, gate execution, reconciliation
Worker Backends: WorkerBackend, WorkerCapability, OpenCodeWorkerBackend, MockWorkerBackend
Execution: git worktree sandbox, environment resolution
Studio Integration: FlowBridge, FlowRun, NodeRun, ArtifactRef, GateDecision, RunEventEnvelope
Data: PostgreSQL-oriented StateStore, artifact refs, run events
Observability: structured logs, traces, diagnostics
```

## Current implementation status

The current codebase is an MVP scaffold with several executable contract slices:

- `packages/flow-spec`: FlowSpec/NodeSpec/EdgeSpec types, DAG validation, ready-set calculation, upstream artifact reference checks.
- `packages/contracts`: run events, artifacts, and WorkerBackend contracts.
- `packages/contracts`: run events, artifacts, WorkerBackend, WorkerCapability, and FlowBridge contracts.
- `packages/artifact-store`: `ArtifactStore` contract plus `LocalArtifactStore` filesystem implementation and root-confined `LocalArtifactPath` layout.
- `packages/state-store`: `StateStore` contract plus non-durable `InMemoryStateStore` for local/test execution.
- `packages/runner-local`: LocalRunner skeleton that validates a FlowSpec and computes initial ready nodes.
- `packages/backend-opencode`: OpenCode backend boundary stub; real HTTP API calls are not implemented yet.
- `examples/flows/review-backed-coding-flow.v0.3.json`: project-book v0.3 flagship flow fixture with a parallel discovery wave and review-gate/fix-loop branch shape.
- `apps/cli`, `apps/api`, `apps/worker`: command/API/runner-host scaffolds, not production-complete entrypoints.

OpenCode is the first worker host. CrewBeeFlow remains the flow state authority.

## State authority

OpenCode session completion is only backend evidence. A CrewBeeFlow node reaches `completed` only after the runner has collected declared artifacts, validated required contracts, evaluated blocking gates, and written the terminal node state. Flow-level completion requires all required terminal nodes and outputs to satisfy their policies.

Today this is the architectural contract. The current LocalRunner implementation only validates a flow and returns a created run handle; full node execution, artifact collection, gate execution, and reconciliation are later MVP milestones.

## MVP dependency model

`dependsOn` and incoming `edges` are both treated as executable dependencies for DAG validation and cycle detection. The current completed-only ready-set schedules success/always paths; failure-edge activation belongs to the later node state projection that can observe failed upstream nodes. The FlowSpec validator checks missing node references, cycles across both dependency forms, duplicate node/output declarations, and artifact inputs or gate requirements that do not match declared upstream outputs.

## Non-goals

The MVP intentionally excludes GUI/Desktop coupling, a second production graph runtime, VM sandboxing, mature cloud multi-tenancy, marketplace features, and a full automatic merge engine. Future durable runners and additional worker backends must attach behind the existing runner/backend contracts.

## Studio and Worker Layer boundary

Flow is headless. Studio visualizes and controls Flow through the `FlowBridge` contract and consumes normalized `RunEventEnvelope` records. Worker backends expose a `WorkerCapability` matrix so Flow can stay OpenCode-first without becoming OpenCode-only.

## Validation commands

The repository currently uses lightweight checks:

```bash
npm run diagnostics
npm test
npm run build
```

`npm run build` is a repository build-check script, not a full TypeScript compiler invocation. A real `typecheck` command should be added when the TypeScript build chain is installed.
