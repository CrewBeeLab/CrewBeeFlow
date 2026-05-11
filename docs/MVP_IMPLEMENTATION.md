# MVP Implementation Plan

Chinese version: [MVP_IMPLEMENTATION.zh-CN.md](./MVP_IMPLEMENTATION.zh-CN.md).

## Goal

CrewBeeFlow v0.1 is a Flow Kernel, not a full Agent workflow platform. It must prove four things only: DAG dependencies, a two-node read-only parallel wave, artifact-required blocking, and review verdict blocking / fix loop routing.

## Must-have v0.1 slices

- Root contracts: `FlowSpec v0`, `NodeSpec v0` (with nested AgentNodeSpec, VerificationNodeSpec, GateNodeSpec), `ArtifactRef v0`, `ArtifactManifest v0`, `RunEventEnvelope v0`, `WorkerBackend v0`, `GateDecision v0`.
- Runner: `LocalRunner` first; TemporalRunner is explicitly later.
- Workers: `MockWorkerBackend` for tests/golden runs and `OpenCodeWorkerBackend` prototype for one real-worker path.
- Gates: only `ArtifactRequiredGate` and `ReviewVerdictGate`.
- Flow: only `review-backed-coding-flow-lite.yaml` plus the JSON mirror used by current tests.
- Storage: SQLite target boundary with current in-memory test implementation; local artifact files + manifest refs; no full provenance or lifecycle.

## Current implemented slices

- `packages/flow-spec` defines v0 FlowSpec / NodeSpec with nested agent, verification, join, and gate sub-specs; ArtifactContract outputs and ArtifactInputRef inputs; validates the v0 lite graph, `dependsOn` dependencies, ready sets, and upstream artifact requirements.
- `packages/contracts` contains v0 event, artifact (ArtifactRef, ArtifactManifest), worker (WorkerBackend, BackendEvent), and gate decision (GateDecision, GateDecisionRecord, ReviewVerdictArtifact) contracts.
- `packages/gate-engine` evaluates artifact-required and review verdict gates. Missing verdict → `INSUFFICIENT_MATERIALS`, `OKAY` → `PASS`, `REJECT` → `REJECT`.
- `packages/flow-kernel` provides the kernel creation entry point wiring LocalRunner with StateStore.
- `packages/runner-local` implements FlowRunner (start, getRun, subscribe, cancel) and persists created run/node records with initial events.
- `packages/artifact-store` and `packages/state-store` provide local/test persistence slices.
- `packages/backend-mock` and `packages/testkit` provide MockWorkerBackend / FakeWorkerBackend for deterministic testing.
- `packages/backend-opencode` provides the OpenCode WorkerBackend prototype boundary.

## MVP gaps

- LocalRunner does not yet execute waves or nodes.
- Artifact manifest extraction and schema validation are not wired into node completion.
- Verification command execution is not implemented.
- OpenCode HTTP APIs are not wired.
- CLI is the v0.1 target control surface; API/SDK remain placeholders for later phases.
- Golden runs are not generated yet.

## Next execution order

1. Execute one `MockWorkerBackend` agent node and collect its declared artifact manifest.
2. Add maxParallel=2 wave execution for `discover_codebase` and `risk_check`.
3. Implement ArtifactRequiredGate checks before downstream scheduling.
4. Implement verification command execution and `VerificationArtifact` creation.
5. Wire ReviewVerdictGate routing for OKAY / REJECT / INSUFFICIENT_MATERIALS.
6. Add CLI `run / status / inspect / events / artifacts / cancel / doctor` over the lite flow.
7. Add OpenCodeWorkerBackend prototype path for one real node.
8. Create six golden runs: OKAY, REJECT→fix, missing verification, parallel wave, worker failure, cancel.

## Verification baseline

```bash
npm run diagnostics
npm test
npm run build
```

`npm run build` is currently a lightweight build-check script and is not a substitute for a future TypeScript typecheck.
