# Studio 集成契约

英文版本：[STUDIO_INTEGRATION.md](./STUDIO_INTEGRATION.md)。

## 原则

Flow 是 headless。Studio 负责展示和控制 Flow。Flow 拥有 run state；Studio 通过标准 bridge 消费 normalized contracts，并提交控制决策。

## 当前已实现契约

`packages/contracts/src/flow-bridge.ts` 定义了第一版 FlowBridge 形态：

- `listFlows`、`getFlow`、`validateFlow`
- `startRun`、`listRuns`、`getRun`、`subscribeRunEvents`
- `cancelRun`、`retryNode`、`decideGate`
- `getArtifact`、`listArtifacts`

该契约也定义了 Studio 可读摘要：

- `FlowSummary`
- `FlowRunSummary`
- `FlowRunDetail`
- `NodeRunSummary`
- `ArtifactContent`

## 当前实现状态

目前只是 contract。HTTP API、SDK client 与 Studio UI 尚未接线。该契约用于避免 Studio 依赖 LocalRunner 内部实现、OpenCode raw events 或未来 Temporal history。

## 事件流

Studio 应消费 `RunEventEnvelope`，包括 parallel wave、join、artifact、gate、human gate、worker tool 与 worker permission events。Studio 可以作为用户决策的 event source，但 Flow 仍是 run state authority。
