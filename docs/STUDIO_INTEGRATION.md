# Studio Integration Contract

Chinese version: [STUDIO_INTEGRATION.zh-CN.md](./STUDIO_INTEGRATION.zh-CN.md).

## Principle

Flow is headless. Studio visualizes and controls Flow. Flow owns run state; Studio consumes normalized contracts and submits control decisions through a bridge.

## Current implemented contract

`packages/contracts/src/flow-bridge.ts` defines the first FlowBridge shape:

- `listFlows`, `getFlow`, `validateFlow`
- `startRun`, `listRuns`, `getRun`, `subscribeRunEvents`
- `cancelRun`, `retryNode`, `decideGate`
- `getArtifact`, `listArtifacts`

The contract also defines Studio-readable summaries:

- `FlowSummary`
- `FlowRunSummary`
- `FlowRunDetail`
- `NodeRunSummary`
- `ArtifactContent`

## Current implementation status

This is a contract only. The HTTP API, SDK client, and Studio UI are not wired to it yet. The contract exists to keep Studio integration independent from LocalRunner internals, OpenCode raw events, and future Temporal history.

## Event stream

Studio should consume `RunEventEnvelope`, including parallel wave, join, artifact, gate, human gate, worker tool, and worker permission event types. Studio may appear as an event source for user decisions, but Flow remains the run state authority.
