# LocalRunner

英文版本：[LOCAL_RUNNER.md](./LOCAL_RUNNER.md)。

LocalRunner 是 v0.1 单进程 Flow Kernel runner。目标契约是：校验 FlowSpec、创建 FlowRun、计算 ready nodes、执行两节点 parallel wave、收集 artifact manifests、写 run events，并执行两个 v0.1 gates。

## 当前实现

当前实现仍是骨架：

- `startFlow` 调用 `validateFlowSpec`；
- 对非空 graph 检查是否存在初始 ready node；
- 在提供 StateStore 时持久化 run/node records；
- 写入 `flow.started` 与初始 `node.ready` events；
- 返回 running handle；
- `cancelFlow`、`retryNode`、`submitGateDecision` 是 no-op placeholder；
- `reconcile` 返回空 report。

LocalRunner 适合本地开发和 MVP 验证，但不是 Temporal 级 durable replay engine。

## 调度契约

canonical v0.1 path 使用 `dependsOn` 计算 ready set。节点只有在 dependencies completed 且 required artifacts present 时才可运行。`REJECT → implement_fix` 这类 `when` 分支必须从 validated artifacts 判断，而不是从 raw chat messages 判断。

Backend session completion 不等于 node completed。架构契约上，agent node 完成后还要进入 artifact collection / validation / gate evaluation。

## Verification 与 Gates

Verification node 应执行声明命令并把输出保存为 `VerificationArtifact`。Gate node 是一等控制节点，但 v0.1 只做 ArtifactRequiredGate 与 ReviewVerdictGate。

当前这些执行器尚未实现，现阶段只存在合同、示例 FlowSpec 与文档边界。
