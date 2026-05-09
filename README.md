# CrewBeeFlow

CrewBeeFlow is CrewBeeLab's independent headless Agent DAG Workflow Engine. It is OpenCode-first, but not OpenCode-only: worker harnesses run agent sessions, while CrewBeeFlow owns graph state, parallel waves, typed artifacts, mandatory gates, run events, and recovery semantics.

中文说明见 [README.zh-CN.md](./README.zh-CN.md)。

## Repository layout

```text
apps/
  cli/       crewbeeflow command surface
  api/       headless HTTP API and run event bridge
  worker/    local runner host
packages/
  graph-ir/         MVP v0.2 Graph IR compatibility entrypoint over flow-spec
  flow-spec/        FlowSpec, NodeSpec, DAG validation, ready set
  contracts/        run events, artifacts, WorkerBackend, WorkerCapability, FlowBridge contracts
  runner-local/     MVP LocalRunner state machine
  worker-mock/      MockWorkerBackend MVP package entrypoint
  gate-engine/      GateDecision evaluation helpers
  backend-opencode/ OpenCode WorkerBackend adapter boundary
  artifact-store/   artifact reference and blob-store boundary
  sandbox/          git worktree sandbox boundary
  state-store/      PostgreSQL-oriented state-store contracts
  policy/           permission and effective node policy contracts
  observability/    logging and trace context helpers
  sdk/              TypeScript client boundary
  testkit/          fake backends and fixtures
docs/
  ARCHITECTURE.md   Public architecture summary
  *.zh-CN.md        Chinese versions of important framework docs
  internal/         Internal project books; ignored by git
```

## MVP direction

- Graph IR, WorkerBackend, WorkerCapability, Artifact contracts, FlowBridge, and RunEventEnvelope are root contracts.
- LocalRunner ships first for fast feedback.
- TemporalRunner is a future durable implementation behind the same runner boundary.
- CrewBeeFlow runs independently as Library + CLI + local API service and does not depend on CrewBeeStudio.
- Studio visualizes and controls Flow through FlowBridge; Flow remains the state authority.
- Current implemented slices include FlowSpec/Graph IR validation, a v0.3 parallel-wave flagship flow fixture, WorkerCapability contracts, FlowBridge/GateDecision contracts, a local filesystem artifact store, an in-memory state store for local/test execution, MVP package entrypoints for `graph-ir`, `worker-mock`, and `gate-engine`, plus LocalRunner persistence of created runs and initial ready nodes.

## Commands

```bash
npm run diagnostics
npm run build
npm test
```
