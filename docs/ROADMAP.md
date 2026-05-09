# Roadmap

Chinese version: [ROADMAP.zh-CN.md](./ROADMAP.zh-CN.md).

## Milestones

- M0: engineering initialization and contracts.
- M1: StateStore, ArtifactStore, Sandbox.
- M2: OpenCodeWorkerBackend.
- M3: LocalRunner alpha.
- M4: Gate and verification MVP.
- M5: CLI, API, SDK.
- M6: reconciliation and hardening.

## Current status

- M0 is mostly complete as a scaffold: workspace layout, public docs, WorkerCapability/FlowBridge/GateDecision/root contracts, `graph-ir` compatibility entrypoint, example flows, and validation tests exist.
- M1 is partially complete: `LocalArtifactStore` and `InMemoryStateStore` are implemented and tested; git worktree sandbox remains a reference builder only, not a command-executing sandbox manager.
- M2 is a boundary stub: `OpenCodeWorkerBackend` exposes the WorkerBackend shape but does not yet call OpenCode HTTP APIs.
- M3 is a skeleton: LocalRunner validates a FlowSpec and persists created/running run state plus initial ready nodes when a StateStore is supplied, but does not execute DAG nodes.
- M4-M6 are planned and documented at the contract/scaffold level only.

## Next recommended slice

The next low-risk MVP slice is to make `LocalRunner` use `ArtifactStore`, `SandboxManager`, and `MockWorkerBackend` for a single agent node attempt in tests. That will turn the existing contracts into an executable local flow without requiring OpenCode HTTP integration yet.

The next flagship-evidence slice after that is a LocalRunner test for `review-backed-coding-flow.v0.3.json` that proves the plan node unlocks the three-node parallel discovery wave and `join_findings` waits for all required findings.
