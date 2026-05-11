# CrewBeeFlow Architecture

CrewBeeFlow remains CrewBeeLab's independent headless Agent DAG Workflow Engine. v0.1 is not a full workflow platform; it is the Flow Kernel slice needed to prove review-backed coding can be enforced by runtime contracts.

Chinese version: [ARCHITECTURE.zh-CN.md](./ARCHITECTURE.zh-CN.md). See also [STUDIO_INTEGRATION.md](./STUDIO_INTEGRATION.md).

## Product layers

```text
Vision Layer   = independent Agent DAG Workflow Engine, durable runners, Studio Cockpit later
Contract Layer = FlowSpec v0, NodeSpec v0, ArtifactRef v0, RunEventEnvelope v0, WorkerBackend v0, GateDecision v0
MVP Layer      = Flow Kernel: LocalRunner + MockWorker + OpenCode prototype + one lite flow
```

## v0.1 runtime shape

```text
CrewBeeFlow CLI
  └─ FlowKernel Library
      ├─ FlowSpec parser / validator
      ├─ LocalRunner
      │   ├─ Static DAG resolver
      │   ├─ Parallel wave scheduler
      │   ├─ Node executor
      │   ├─ Gate executor
      │   └─ Event emitter
      ├─ WorkerBackend
      │   ├─ MockWorkerBackend
      │   └─ OpenCodeWorkerBackend prototype
      ├─ Artifact system
      │   ├─ ArtifactManifest
      │   ├─ ArtifactRef
      │   ├─ Schema validator
      │   └─ Local artifact store
      ├─ State store
      │   ├─ SQLiteStateStore (target)
      │   └─ InMemoryStateStore (test)
      └─ Example flow
          └─ review-backed-coding-flow-lite
```

## Node state machine

```text
pending → ready → running → completed
                         → waiting_gate
                         → failed
                         → skipped
                         → canceled
```

## Current implementation status

- `packages/flow-spec`: v0 FlowSpec / NodeSpec types with nested AgentNodeSpec, VerificationNodeSpec, JoinNodeSpec, GateNodeSpec; ArtifactContract outputs; ArtifactInputRef inputs; DAG validation; ready-set calculation; upstream artifact requirement checks.
- `packages/contracts`: v0 `ArtifactRef`, `ArtifactManifest`, `RunEventEnvelope`, `WorkerBackend`, `BackendEvent`, `GateDecision`, `GateDecisionRecord`, and `ReviewVerdictArtifact` contracts.
- `packages/flow-kernel`: Kernel creation entry point that wires LocalRunner with StateStore and WorkerBackend.
- `packages/runner-local`: LocalRunner implementing the FlowRunner interface (start, getRun, subscribe, cancel).
- `packages/backend-mock`: MockWorkerBackend entrypoint for deterministic tests and golden runs.
- `packages/backend-opencode`: OpenCode WorkerBackend prototype boundary, not a complete HTTP integration yet.
- `packages/artifact-store`: Local artifact store with manifest validation, path security, and SHA-256 content hashing.
- `packages/state-store`: InMemoryStateStore for tests; SQLite target for real runs.
- `packages/gate-engine`: ArtifactRequiredGate and ReviewVerdictGate evaluators.
- `packages/testkit`: FakeWorkerBackend for test fixtures.
- `examples/flows/review-backed-coding-flow-lite.yaml`: the single active v0.1 flagship flow, with a JSON mirror for current tests.

## Explicit v0.1 non-goals

No TemporalRunner, Workflow Builder, dynamic DAG, mature multi-harness, full Studio Cockpit, full artifact provenance, cost dashboard, human approval center, enterprise sandbox, cloud sync, marketplace, or merge automation.

## Studio and Worker boundary

Flow is headless. Studio should only preview or visualize Flow Kernel runs in early phases; it must not become the runtime. WorkerBackend stays OpenCode-first but not OpenCode-only.

## Validation commands

```bash
npm run diagnostics
npm test
npm run build
```

`npm run build` is currently a lightweight repository build check, not a full `tsc --noEmit` pass.
