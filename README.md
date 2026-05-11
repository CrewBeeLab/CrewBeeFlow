# CrewBeeFlow

CrewBeeFlow is CrewBeeLab's independent headless Agent DAG Workflow Engine. The long-term direction remains strong, but v0.1 is intentionally a small Flow Kernel: one review-backed coding flow that proves DAG dependencies, a two-node parallel wave, artifact gates, and a review verdict gate.

中文说明见 [README.zh-CN.md](./README.zh-CN.md)。

## v0.1 scope

- **Vision kept**: independent Agent DAG Workflow Engine, WorkerBackend boundary, Studio-readable events, future LocalRunner/TemporalRunner split.
- **MVP cut**: no Workflow Builder, no TemporalRunner, no mature multi-harness, no full Studio Cockpit, no broad gate catalog.
- **Flagship flow**: `examples/flows/review-backed-coding-flow-lite.yaml` plus a JSON mirror used by current tests.
- **Kernel proof**: `plan → parallel(discover_codebase, risk_check) → join_findings → implement → verify → review_gate → finalize`, with `REJECT → implement_fix` and `INSUFFICIENT_MATERIALS → verify` control paths.

## Repository layout

```text
apps/
  cli/       v0.1 CLI command surface scaffold
  api/       headless API / run-event bridge scaffold
  worker/    local runner host scaffold
packages/
  flow-spec/        FlowSpec v0, NodeSpec v0, DAG validation, ready set
  contracts/        ArtifactRef, RunEventEnvelope, WorkerBackend, GateDecision
  runner-local/     LocalRunner Flow Kernel scaffold
  worker-mock/      MockWorkerBackend entrypoint for tests and golden runs
  gate-engine/      Artifact/review gate evaluation helpers
  backend-opencode/ OpenCode WorkerBackend prototype boundary
  artifact-store/   local artifact manifest/blob boundary
  state-store/      local/test state-store contracts
  graph-ir/         compatibility re-export over flow-spec
docs/
  *.md              public project/framework docs aligned to project book v0.5
```

## Current implemented slices

- Root contracts now use the v0.2 engineering vocabulary: `crewbee.flow.v0`, minimal NodeKind (`agent`, `verification`, `join`, `gate`, `finalize`), ArtifactManifest v0, review gate decisions, and coarse run events.
- The canonical example is `review-backed-coding-flow-lite`; older v0.3 / broad MVP flow fixtures have been removed from the active path.
- `LocalRunner` validates a FlowSpec, persists a running FlowRun with NodeRun records, and emits initial `flow.started` / `node.ready` events.
- `MockWorkerBackend`, `OpenCodeWorkerBackend` prototype, local artifact store, in-memory state store, and deterministic review-gate evaluator exist as framework slices.

## Commands

```bash
npm run diagnostics
npm test
npm run build
```

`npm run build` is a lightweight repository build check, not a full TypeScript compiler pass yet.
