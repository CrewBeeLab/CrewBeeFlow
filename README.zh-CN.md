# CrewBeeFlow

CrewBeeFlow 是 CrewBeeLab 的独立 headless Agent DAG Workflow Engine。长期定位不削弱，但 v0.1 强制收敛为小而硬的 Flow Kernel：只用一个 review-backed coding flow 证明 DAG 依赖、两节点 parallel wave、artifact gate 与 review verdict gate。

## v0.1 范围

- **愿景保留**：独立 Agent DAG Workflow Engine、WorkerBackend 边界、Studio-readable events、未来 LocalRunner / TemporalRunner 分层。
- **MVP 削减**：不做 Workflow Builder、TemporalRunner、成熟 multi-harness、完整 Studio Cockpit、宽泛 gate catalog。
- **旗舰 flow**：`examples/flows/review-backed-coding-flow-lite.yaml`，当前测试使用 JSON mirror。
- **Kernel 证明链路**：`plan → parallel(discover_codebase, risk_check) → join_findings → implement → verify → review_gate → finalize`，并保留 `REJECT → implement_fix` 与 `INSUFFICIENT_MATERIALS → verify` 控制路径。

## 仓库结构

```text
apps/
  cli/       v0.1 CLI 命令入口脚手架
  api/       headless API / run-event bridge 脚手架
  worker/    local runner host 脚手架
packages/
  flow-spec/        FlowSpec v0、NodeSpec v0、DAG validation、ready set
  contracts/        ArtifactRef、RunEventEnvelope、WorkerBackend、GateDecision
  runner-local/     LocalRunner Flow Kernel 脚手架
  worker-mock/      测试与 golden runs 使用的 MockWorkerBackend 入口
  gate-engine/      artifact / review gate evaluation helpers
  backend-opencode/ OpenCode WorkerBackend prototype 边界
  artifact-store/   local artifact manifest / blob 边界
  state-store/      local / test 状态存储契约
  graph-ir/         flow-spec 兼容 re-export
docs/
  *.md              已按项目书 v0.5 对齐的公开项目 / 框架文档
```

## 当前实现切片

- 根契约已使用 v0.2 工程词汇：`crewbee.flow.v0`、最小 NodeKind（`agent`、`verification`、`join`、`gate`、`finalize`）、ArtifactManifest v0、review gate decision、粗粒度 run events。
- 当前 canonical example 是 `review-backed-coding-flow-lite`；旧 v0.3 / 宽 MVP flow fixture 已退出 active path。
- `LocalRunner` 当前校验 FlowSpec、持久化 running FlowRun / NodeRun records，并写入初始 `flow.started` / `node.ready` events。
- `MockWorkerBackend`、`OpenCodeWorkerBackend` prototype、本地 artifact store、内存 state store、deterministic review-gate evaluator 已作为框架切片存在。

## 常用检查

```bash
npm run diagnostics
npm test
npm run build
```

注意：当前 `npm run build` 是轻量仓库 build-check，还不是完整 TypeScript 编译。
