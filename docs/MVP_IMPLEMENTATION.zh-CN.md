# MVP Implementation Plan

英文版见 [MVP_IMPLEMENTATION.md](./MVP_IMPLEMENTATION.md)。

## 目标

CrewBeeFlow v0.1 是 Flow Kernel，不是完整 Agent workflow platform。它只证明四件事：DAG dependencies、两节点只读 parallel wave、artifact-required blocking、review verdict blocking / fix loop routing。

## v0.1 必须切片

- 根契约：`FlowSpec v0`、`NodeSpec v0`（含嵌套 AgentNodeSpec、VerificationNodeSpec、GateNodeSpec）、`ArtifactRef v0`、`ArtifactManifest v0`、`RunEventEnvelope v0`、`WorkerBackend v0`、`GateDecision v0`。
- Runner：LocalRunner first；TemporalRunner 明确后置。
- Workers：`MockWorkerBackend` 用于 tests / golden runs，`OpenCodeWorkerBackend` prototype 用于证明真实 worker path。
- Gates：只做 `ArtifactRequiredGate` 与 `ReviewVerdictGate`。
- Flow：只做 `review-backed-coding-flow-lite.yaml`，当前测试使用 JSON mirror。
- 存储：SQLite 是目标边界，当前实现为 in-memory test store；local artifact files + manifest refs；不做完整 provenance / lifecycle。

## 当前实现切片

- `packages/flow-spec` 定义 v0 FlowSpec / NodeSpec，含嵌套 agent、verification、join 和 gate sub-specs；ArtifactContract 输出和 ArtifactInputRef 输入；校验 v0 lite graph、`dependsOn` dependencies、ready set 与上游 artifact requirements。
- `packages/contracts` 包含 v0 event、artifact（ArtifactRef、ArtifactManifest）、worker（WorkerBackend、BackendEvent）和 gate decision（GateDecision、GateDecisionRecord、ReviewVerdictArtifact）契约。
- `packages/gate-engine` 评估 artifact-required 和 review verdict gates。缺失 verdict → `INSUFFICIENT_MATERIALS`，`OKAY` → `PASS`，`REJECT` → `REJECT`。
- `packages/flow-kernel` 提供 kernel 创建入口，连接 LocalRunner 与 StateStore。
- `packages/runner-local` 实现 FlowRunner（start、getRun、subscribe、cancel），持久化 run/node 记录与初始事件。
- `packages/artifact-store` 和 `packages/state-store` 提供本地/测试持久化切片。
- `packages/backend-mock` 和 `packages/testkit` 提供 MockWorkerBackend / FakeWorkerBackend 用于确定性测试。
- `packages/backend-opencode` 提供 OpenCode WorkerBackend prototype 边界。

## MVP 缺口

- LocalRunner 尚未执行 waves 或 nodes。
- Artifact manifest 提取和 schema 校验未接入节点完成流程。
- Verification 命令执行未实现。
- OpenCode HTTP APIs 未接入。
- CLI 是 v0.1 目标控制面；API/SDK 仍为后续阶段的 placeholder。
- Golden runs 尚未生成。

## 下一步执行顺序

1. 执行一个 `MockWorkerBackend` agent 节点并收集其声明的 artifact manifest。
2. 添加 maxParallel=2 wave 执行，运行 `discover_codebase` 和 `risk_check`。
3. 在下游调度前实现 ArtifactRequiredGate 检查。
4. 实现 verification 命令执行和 `VerificationArtifact` 创建。
5. 接入 ReviewVerdictGate 路由：OKAY / REJECT / INSUFFICIENT_MATERIALS。
6. 在 lite flow 上添加 CLI `run / status / inspect / events / artifacts / cancel / doctor`。
7. 添加 OpenCodeWorkerBackend prototype path，至少运行一个真实节点。
8. 创建六个 golden runs：OKAY、REJECT→fix、missing verification、parallel wave、worker failure、cancel。

## 验证基线

```bash
npm run diagnostics
npm test
npm run build
```

`npm run build` 目前是轻量级 build-check 脚本，不是未来 TypeScript typecheck 的替代。
