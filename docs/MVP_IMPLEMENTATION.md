# MVP Implementation Plan

Chinese version: [MVP_IMPLEMENTATION.zh-CN.md](./MVP_IMPLEMENTATION.zh-CN.md).

## Goal

CrewBeeFlow MVP should prove that CrewBee Agent Team assets can run as a verifiable, auditable, headless DAG workflow. OpenCode is the first worker host, but CrewBeeFlow owns graph state, artifacts, gates, verification evidence, and final handoff semantics.

## Current implemented slices

### FlowSpec contracts

- `FlowSpec`, `NodeSpec`, `EdgeSpec`, `ArtifactContract`, `GateNodeSpec`, and run status types exist.
- `packages/graph-ir` now exists as the MVP v0.2 Graph IR public entrypoint while reusing the existing `flow-spec` implementation to avoid a disruptive rename.
- `validateFlowSpec` validates node references, dependency cycles, required node payload sections, and upstream artifact references.
- `getReadyNodeIds` implements the current completed-only success-path ready set.
- `examples/flows/review-backed-coding-flow.v0.3.json` captures the project-book flagship shape: plan, parallel discovery/research/advisor wave, join, implement, verify, review gate, failure fix branch, insufficient-materials branch, and finalize branch.

### Artifact store

- `ArtifactStore` defines put/get/list/delete.
- `LocalArtifactStore` writes local files, computes sha256 and size, returns `ArtifactRef`, and root-confines get/delete operations.
- `LocalArtifactPath` separates filesystem layout from blob-store behavior.

### State store

- `StateStore` defines flow/node/event/artifact/session/gate persistence boundaries.
- `InMemoryStateStore` implements the contract for tests and local runner development.
- PostgreSQL remains the durable target; no Drizzle repository or migration is implemented yet.

### Runner and backend boundaries

- `LocalRunner` validates FlowSpec and initial readiness. When supplied with a `StateStore`, it now creates a FlowRun, creates NodeRun records, emits `flow.created`/`flow.started`/`node.ready`, and returns a running handle.
- `packages/worker-mock` now exposes `MockWorkerBackend` as the MVP package entrypoint over the existing testkit fake backend.
- `OpenCodeWorkerBackend` is currently a typed boundary/stub, not a real HTTP client.
- `FakeWorkerBackend` exists for testkit usage.
- `WorkerCapability` is part of the root backend contract and is implemented by both fake and OpenCode stubs.

### Gates

- `GateDecision` and `ReviewVerdictArtifact` are root contracts in `packages/contracts`.
- `packages/gate-engine` now contains the first deterministic review-gate evaluator: missing verdict becomes `INSUFFICIENT_MATERIALS`, `OKAY` becomes `PASS`, and `REJECT` returns blocking issues plus the configured fix-loop node.

### Studio integration boundary

- `FlowBridge` is defined as a typed contract for Studio/clients: list flows, start/list/get runs, subscribe events, cancel/retry nodes, decide gates, and open/list artifacts.
- Studio remains a consumer/controller; Flow remains the state authority.

## MVP gaps

- Full TypeScript compiler/typecheck script is not installed.
- LocalRunner does not yet execute nodes, collect artifacts, or mark terminal run status after execution.
- FlowBridge is a contract only; no HTTP API or SDK implementation is wired to it yet.
- Artifact collection from backend messages/diff is not implemented.
- GateExecutor and VerificationNodeExecutor are not implemented.
- Git worktree sandbox currently builds refs only; it does not run `git worktree` commands.
- OpenCode HTTP APIs are not wired.
- CLI/API/SDK are scaffolds, not complete user-facing surfaces.
- Reconciliation is a placeholder report.

## Execution order

1. Add real TypeScript build/typecheck script.
2. Execute one agent node with `MockWorkerBackend` and collect a declared artifact.
3. Add maxParallel wave execution over persisted NodeRun records.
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
