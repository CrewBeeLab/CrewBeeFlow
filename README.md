# CrewBee Flow

CrewBee Flow is the headless orchestration and governance layer for CrewBee Agent Teams. The MVP is OpenCode-first: OpenCode runs agent sessions, while CrewBee Flow owns graph state, dependencies, artifacts, gates, and recovery semantics.

中文说明见 [README.zh-CN.md](./README.zh-CN.md)。

## Repository layout

```text
apps/
  cli/       crewbeeflow command surface
  api/       headless HTTP API and run event bridge
  worker/    local runner host
packages/
  flow-spec/        FlowSpec, NodeSpec, DAG validation, ready set
  contracts/        run events, artifacts, WorkerBackend contracts
  runner-local/     MVP LocalRunner state machine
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

- Graph IR, WorkerBackend, Artifact contracts, and RunEventEnvelope are stable contracts.
- LocalRunner ships first for fast feedback.
- TemporalRunner is a future durable implementation behind the same runner boundary.
- CrewBeeFlow runs independently as Library + CLI + local API service and does not depend on CrewBeeStudio.
- Current implemented slices include FlowSpec validation, a local filesystem artifact store, and an in-memory state store for local/test execution.

## Commands

```bash
npm run diagnostics
npm run build
npm test
```
