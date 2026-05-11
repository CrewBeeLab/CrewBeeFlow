# Roadmap

Chinese version: [ROADMAP.zh-CN.md](./ROADMAP.zh-CN.md).

## Direction

CrewBeeFlow keeps the long-term Agent DAG Workflow Engine vision, but the delivery route is Kernel first, platform later.

## Milestones

- A: project-book v0.5 alignment and MVP scope reduction.
- B: Root Contracts v0.
- C: Flow Kernel with MockWorker.
- D: `review-backed-coding-flow-lite` executable path.
- E: OpenCodeWorkerBackend prototype.
- F: dogfood / golden runs / CLI demo.
- G: Studio Flow Preview.
- H: presets / Builder Lite after dogfood demand.
- I: TemporalRunner / durable Flow after LocalRunner stabilizes.

## Current status

- A is implemented in public docs and framework vocabulary.
- B is partially implemented: core v0 contracts exist and tests cover the canonical lite flow.
- C is scaffolded: LocalRunner can create a run and mark initial ready nodes, but cannot execute nodes yet.
- D-F are next; G-I are explicitly later.

## Next recommended slice

Make LocalRunner execute a single MockWorker node and collect a declared artifact manifest, then extend it to run the two ready nodes `discover_codebase` and `risk_check` as a parallel wave.

## Deferred by policy

TemporalRunner, Workflow Builder, dynamic DAG, mature multi-harness, full Studio Cockpit, artifact provenance lifecycle, cost dashboard, and enterprise sandbox stay outside v0.1 unless they pass the MVP Gate Test.
