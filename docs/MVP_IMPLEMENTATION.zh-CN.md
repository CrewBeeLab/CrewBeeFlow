# MVP 实现方案

英文版本：[MVP_IMPLEMENTATION.md](./MVP_IMPLEMENTATION.md)。

## 目标

CrewBeeFlow MVP 要证明 CrewBee Agent Team 资产可以作为可验证、可审计、headless DAG workflow 运行。OpenCode 是首个 worker host，但 CrewBeeFlow 负责 graph state、artifacts、gates、verification evidence 与 final handoff 语义。

## 当前已实现切片

### FlowSpec contracts

- 已有 `FlowSpec`、`NodeSpec`、`EdgeSpec`、`ArtifactContract`、`GateNodeSpec` 与 run status 类型。
- `validateFlowSpec` 校验 node references、dependency cycles、required node payload sections 与 upstream artifact references。
- `getReadyNodeIds` 实现当前 completed-only success-path ready set。
- `examples/flows/review-backed-coding-flow.v0.3.json` 表达项目书 flagship flow 形态：plan、parallel discovery/research/advisor wave、join、implement、verify、review gate、failure fix branch 与 finalize branch。

### Artifact store

- `ArtifactStore` 定义 put/get/list/delete。
- `LocalArtifactStore` 写本地文件、计算 sha256/size、返回 `ArtifactRef`，并限制 get/delete 只能访问 artifact root 内路径。
- `LocalArtifactPath` 把文件系统路径布局从 blob-store 行为中分离。

### State store

- `StateStore` 定义 flow/node/event/artifact/session/gate 持久化边界。
- `InMemoryStateStore` 为 tests 与 local runner development 实现该 contract。
- PostgreSQL 是 durable target；Drizzle repository 与 migration 尚未实现。

### Runner 与 backend 边界

- `LocalRunner` 当前校验 FlowSpec 和初始 ready node，然后返回 created run handle。
- `OpenCodeWorkerBackend` 目前是 typed boundary/stub，不是真实 HTTP client。
- `FakeWorkerBackend` 可用于 testkit。
- `WorkerCapability` 已进入根 backend contract，并由 fake 与 OpenCode stub 实现。

### Studio integration boundary

- `FlowBridge` 已定义为 Studio/client 可消费契约：list flows、start/list/get runs、subscribe events、cancel/retry nodes、decide gates、open/list artifacts。
- Studio 是控制与展示入口；Flow 仍是状态权威。

## MVP 缺口

- 尚未安装完整 TypeScript compiler/typecheck script。
- LocalRunner 尚未创建持久 FlowRun/NodeRun，也不执行 nodes。
- FlowBridge 目前只是 contract，尚未接入 HTTP API 或 SDK 实现。
- 尚未从 backend messages/diff 收集 artifacts。
- GateExecutor 与 VerificationNodeExecutor 尚未实现。
- Git worktree sandbox 当前只构造 refs，不执行 `git worktree` 命令。
- OpenCode HTTP API 尚未接线。
- CLI/API/SDK 仍是脚手架。
- Reconciliation 只是 placeholder report。

## 推荐执行顺序

1. 增加真实 TypeScript build/typecheck script。
2. 将 LocalRunner 接入 `StateStore`，持久化 created/running/completed/failed 状态流转。
3. 用 `FakeWorkerBackend` 执行一个 agent node 并收集 declared artifact。
4. 增加 verification command execution 与 test-report artifact。
5. 增加 reviewer verdict gate 与 human approval gate。
6. 用 OpenCode HTTP backend contract tests 替换 fake-only 路径。
7. 增加 CLI/API 的 run/status/events/artifacts/gate decision 命令。
8. 基于持久状态与 worker sessions 增加 best-effort reconciliation。

## 当前验证基线

```bash
npm run diagnostics
npm test
npm run build
```

当前 `npm run build` 是轻量 build-check，不是 `tsc --noEmit` 替代品。
