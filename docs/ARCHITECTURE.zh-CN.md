# CrewBeeFlow 架构

英文版本：[ARCHITECTURE.md](./ARCHITECTURE.md)。另见 [STUDIO_INTEGRATION.zh-CN.md](./STUDIO_INTEGRATION.zh-CN.md)。

CrewBeeFlow 是 CrewBeeLab 的独立 headless Agent DAG Workflow Engine。它不依赖 GUI、Desktop 或 Studio；客户端可以通过 CLI、HTTP API 或 TypeScript SDK 接入。

CrewBee Core 负责 Agent Team 资产定义。CrewBeeFlow 是执行控制层：把 Team 资产转化为 FlowSpec、node run、typed artifact、review gate、verification evidence、持久化状态和可审计事件。OpenCode 是首个 worker host，负责实际 agent session 执行，但不是 flow control plane。

## 分层

```text
CLI / API / SDK
Flow Domain: FlowSpec, NodeSpec, EdgeSpec, GatePolicy, ArtifactContract
Runner: LocalRunner, scheduler, node execution, gate execution, reconciliation
Worker Backends: WorkerBackend, WorkerCapability, OpenCodeWorkerBackend, MockWorkerBackend
Execution: git worktree sandbox, environment resolution
Studio Integration: FlowBridge, FlowRun, NodeRun, ArtifactRef, GateDecision, RunEventEnvelope
Data: PostgreSQL-oriented StateStore, artifact refs, run events
Observability: structured logs, traces, diagnostics
```

## 当前实现状态

- `packages/flow-spec`：FlowSpec/NodeSpec/EdgeSpec 类型、DAG validation、ready-set、上游 artifact 引用校验。
- `packages/contracts`：run events、artifacts、WorkerBackend、WorkerCapability、FlowBridge contracts。
- `packages/artifact-store`：`ArtifactStore` contract、`LocalArtifactStore` 本地文件实现、root-confined `LocalArtifactPath` 布局。
- `packages/state-store`：`StateStore` contract、用于本地/测试的非持久 `InMemoryStateStore`。
- `packages/runner-local`：LocalRunner 骨架，目前只验证 FlowSpec 并计算初始 ready nodes。
- `packages/backend-opencode`：OpenCode backend 边界/stub，尚未实现真实 HTTP 调用。
- `examples/flows/review-backed-coding-flow.v0.3.json`：项目书 v0.3 flagship flow fixture，表达 parallel discovery wave、review gate 与 fix-loop branch 目标形态。
- `apps/cli`、`apps/api`、`apps/worker`：入口脚手架，尚不是完整生产入口。

## 状态权威

架构契约上，OpenCode session 完成只是 backend evidence。CrewBeeFlow node 只有在完成 artifact collection、contract validation、blocking gates 与 terminal state 写入之后，才算 `completed`。

当前实现还没有完整 node execution、artifact collection、gate execution 与 reconciliation；这些属于后续 MVP 里程碑。

## MVP 依赖模型

`dependsOn` 和 incoming `edges` 都参与 DAG validation 与 cycle detection。当前 completed-only ready-set 只调度 success/always 路径；failure-edge activation 需要后续 runner state projection 能观察 failed upstream node 后再实现。

FlowSpec validator 当前会检查 missing node reference、cycle、重复 node/output、以及 input/gate artifact 是否来自上游输出。

## 非目标

MVP 不做 GUI/Desktop 耦合、不引入第二个生产 graph runtime、不做 VM sandbox、成熟 cloud multi-tenant、marketplace 或完整自动 merge engine。未来 durable runner 和多 backend 必须挂在现有 Runner/WorkerBackend 边界之后。

## Studio 与 Worker Layer 边界

Flow 是 headless。Studio 通过 `FlowBridge` 控制和展示 Flow，并消费 normalized `RunEventEnvelope`。WorkerBackend 通过 `WorkerCapability` 暴露能力矩阵，使 Flow 保持 OpenCode-first 但不锁死 OpenCode。

## 验证命令

```bash
npm run diagnostics
npm test
npm run build
```

当前 `npm run build` 是轻量 build-check，不是完整 TypeScript 编译。安装 TypeScript 构建链后应补 `typecheck`。
