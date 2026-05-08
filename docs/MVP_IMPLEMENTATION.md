# MVP Implementation Plan

Chinese version: [MVP_IMPLEMENTATION.zh-CN.md](./MVP_IMPLEMENTATION.zh-CN.md).

## Goal

CrewBeeFlow MVP should prove that CrewBee Agent Team assets can run as a verifiable, auditable, headless DAG workflow. OpenCode is the first worker host, but CrewBeeFlow owns graph state, artifacts, gates, verification evidence, and final handoff semantics.

## Current implemented slices

### FlowSpec contracts

- `FlowSpec`, `NodeSpec`, `EdgeSpec`, `ArtifactContract`, `GateNodeSpec`, and run status types exist.
- `validateFlowSpec` validates node references, dependency cycles, required node payload sections, and upstream artifact references.
- `getReadyNodeIds` implements the current completed-only success-path ready set.

### Artifact store

- `ArtifactStore` defines put/get/list/delete.
- `LocalArtifactStore` writes local files, computes sha256 and size, returns `ArtifactRef`, and root-confines get/delete operations.
- `LocalArtifactPath` separates filesystem layout from blob-store behavior.

### State store

- `StateStore` defines flow/node/event/artifact/session/gate persistence boundaries.
- `InMemoryStateStore` implements the contract for tests and local runner development.
- PostgreSQL remains the durable target; no Drizzle repository or migration is implemented yet.

### Runner and backend boundaries

- `LocalRunner` validates FlowSpec and initial readiness, then returns a created run handle.
- `OpenCodeWorkerBackend` is currently a typed boundary/stub, not a real HTTP client.
- `FakeWorkerBackend` exists for testkit usage.

## MVP gaps

- Full TypeScript compiler/typecheck script is not installed.
- LocalRunner does not yet create persisted FlowRun/NodeRun records or execute nodes.
- Artifact collection from backend messages/diff is not implemented.
- GateExecutor and VerificationNodeExecutor are not implemented.
- Git worktree sandbox currently builds refs only; it does not run `git worktree` commands.
- OpenCode HTTP APIs are not wired.
- CLI/API/SDK are scaffolds, not complete user-facing surfaces.
- Reconciliation is a placeholder report.

## Execution order

1. Add real TypeScript build/typecheck script.
2. Connect LocalRunner to `StateStore` and persist created/running/completed/failed state transitions.
3. Execute one agent node with `FakeWorkerBackend` and collect a declared artifact.
4. Add verification command execution and test-report artifact generation.
5. Add reviewer verdict and human approval gates.
6. Replace fake backend test path with OpenCode HTTP backend contract tests.
7. Add CLI/API commands around run/status/events/artifacts/gate decision.
8. Add best-effort reconciliation over persisted state and worker sessions.

## Verification baseline

Current required checks:

```bash
npm run diagnostics
npm test
npm run build
```

`npm run build` is currently a lightweight build-check script. It should not be treated as a substitute for `tsc --noEmit` once TypeScript is installed.
