# CrewBeeFlow 架构

CrewBeeFlow 仍然是 CrewBeeLab 的独立 headless Agent DAG Workflow Engine。v0.1 不是完整 workflow platform，而是用于证明 review-backed coding 可被 runtime contract 强制执行的 Flow Kernel 切片。

英文版见 [ARCHITECTURE.md](./ARCHITECTURE.md)。另见 [STUDIO_INTEGRATION.zh-CN.md](./STUDIO_INTEGRATION.zh-CN.md)。

## 产品分层

```text
Vision Layer   = 独立 Agent DAG Workflow Engine、durable runners、后续 Studio Cockpit
Contract Layer = FlowSpec v0、NodeSpec v0、ArtifactRef v0、RunEventEnvelope v0、WorkerBackend v0、GateDecision v0
MVP Layer      = Flow Kernel：LocalRunner + MockWorker + OpenCode prototype + 一个 lite flow
```

## v0.1 runtime 形态

```text
CrewBeeFlow CLI
  └─ FlowKernel Library
      ├─ FlowSpec parser / validator
      ├─ LocalRunner
      │   ├─ 静态 DAG resolver
      │   ├─ Parallel wave scheduler
      │   ├─ Node executor
      │   ├─ Gate executor
      │   └─ Event emitter
      ├─ WorkerBackend
      │   ├─ MockWorkerBackend
      │   └─ OpenCodeWorkerBackend prototype
      ├─ Artifact system
      │   ├─ ArtifactManifest
      │   ├─ ArtifactRef
      │   ├─ Schema validator
      │   └─ Local artifact store
      ├─ State store
      │   ├─ SQLiteStateStore（目标）
      │   └─ InMemoryStateStore（测试）
      └─ 示例 flow
          └─ review-backed-coding-flow-lite
```

## 节点状态机

```text
pending → ready → running → completed
                         → waiting_gate
                         → failed
                         → skipped
                         → canceled
```

## 当前实现状态

- `packages/flow-spec`：v0 FlowSpec / NodeSpec 类型，含嵌套 AgentNodeSpec、VerificationNodeSpec、JoinNodeSpec、GateNodeSpec；ArtifactContract 输出；ArtifactInputRef 输入；DAG 校验；ready-set 计算；上游 artifact 需求检查。
- `packages/contracts`：v0 `ArtifactRef`、`ArtifactManifest`、`RunEventEnvelope`、`WorkerBackend`、`BackendEvent`、`GateDecision`、`GateDecisionRecord` 与 `ReviewVerdictArtifact` 契约。
- `packages/flow-kernel`：Kernel 创建入口，连接 LocalRunner 与 StateStore。
- `packages/runner-local`：实现 FlowRunner 接口（start、getRun、subscribe、cancel），持久化 run/node 记录与初始事件。
- `packages/backend-mock`：MockWorkerBackend 入口，用于确定性测试与 golden runs。
- `packages/backend-opencode`：OpenCode WorkerBackend prototype 边界，尚未完成 HTTP 集成。
- `packages/artifact-store`：本地 artifact store，含 manifest 校验、路径安全检查与 SHA-256 内容哈希。
- `packages/state-store`：InMemoryStateStore 用于测试；SQLite 为真实运行目标。
- `packages/gate-engine`：ArtifactRequiredGate 与 ReviewVerdictGate 评估器。
- `packages/testkit`：FakeWorkerBackend 用于测试 fixture。
- `examples/flows/review-backed-coding-flow-lite.yaml`：唯一活跃的 v0.1 旗舰 flow，附 JSON mirror 用于当前测试。

## 明确的 v0.1 非目标

不做 TemporalRunner、Workflow Builder、dynamic DAG、成熟 multi-harness、完整 Studio Cockpit、完整 artifact provenance、cost dashboard、human approval center、enterprise sandbox、cloud sync、marketplace 或 merge automation。

## Studio 和 Worker 边界

Flow 是 headless 的。Studio 在早期阶段只能预览或可视化 Flow Kernel 运行；它不能成为 runtime。WorkerBackend 保持 OpenCode-first 但非 OpenCode-only。

## 验证命令

```bash
npm run diagnostics
npm test
npm run build
```

`npm run build` 目前是轻量级仓库构建检查，不是完整的 `tsc --noEmit` pass。
