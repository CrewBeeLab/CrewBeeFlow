# CrewBeeFlow

CrewBeeFlow 是 CrewBeeLab 的独立 headless Agent DAG Workflow Engine。它 OpenCode-first，但不是 OpenCode-only：worker harness 负责 agent session 执行，CrewBeeFlow 负责 graph state、parallel waves、typed artifacts、mandatory gates、run events 与恢复语义。

## 仓库结构

```text
apps/
  cli/       crewbeeflow 命令入口脚手架
  api/       headless HTTP API 与 run event bridge 脚手架
  worker/    local runner host 脚手架
packages/
  graph-ir/         MVP v0.2 Graph IR 兼容入口，复用 flow-spec 实现
  flow-spec/        FlowSpec、NodeSpec、DAG validation、ready set
  contracts/        run events、artifacts、WorkerBackend、WorkerCapability、FlowBridge contracts
  runner-local/     MVP LocalRunner 状态机骨架
  worker-mock/      MockWorkerBackend MVP 包入口
  gate-engine/      GateDecision 评估 helpers
  backend-opencode/ OpenCode WorkerBackend 适配边界
  artifact-store/   ArtifactStore contract 与 LocalArtifactStore
  sandbox/          git worktree sandbox 边界
  state-store/      StateStore contract 与 InMemoryStateStore
  policy/           permission 与 effective node policy contract
  observability/    logging 与 trace context helpers
  sdk/              TypeScript client 边界
  testkit/          fake backends 与 fixtures
docs/
  ARCHITECTURE.md / ARCHITECTURE.zh-CN.md
  MVP_IMPLEMENTATION.md / MVP_IMPLEMENTATION.zh-CN.md
```

## 当前 MVP 状态

- 已有 FlowSpec / Graph IR / WorkerBackend / Artifact / RunEvent / GateDecision 等核心契约。
- 已补齐 WorkerCapability 与 FlowBridge 根契约，支持后续 Worker Layer 与 Studio Flow Preview。
- 已实现 FlowSpec validation、ready-set 计算、上游 artifact 引用校验。
- 已新增 v0.3 flagship flow fixture，表达 plan → parallel discovery wave → join → implement → verify → review gate → fix/finalize 的目标形态。
- 已实现 `LocalArtifactStore`，用于本地文件 artifact 存储。
- 已实现 `InMemoryStateStore`，用于本地/测试状态存储。
- LocalRunner 已能持久化 created run、node records 与初始 ready events；完整 node execution、OpenCode backend、CLI/API/SDK 仍处于骨架阶段。

## 常用检查

```bash
npm run diagnostics
npm test
npm run build
```

注意：当前 `npm run build` 是轻量 build-check，不是完整 TypeScript 编译。
