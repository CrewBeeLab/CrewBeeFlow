# LocalRunner

英文版本：[LOCAL_RUNNER.md](./LOCAL_RUNNER.md)。

LocalRunner 是 MVP 单进程 runner。目标契约是：校验 FlowSpec、创建 FlowRun、计算 ready nodes、调度 node attempts、写 run events、执行 gates，并支持 best-effort reconciliation。

## 当前实现

当前实现仍是骨架：

- `startFlow` 调用 `validateFlowSpec`；
- 对非空 graph 检查是否存在初始 ready node；
- 返回 `{ runId, status: "created" }`；
- `cancelFlow`、`retryNode`、`submitGateDecision` 是 no-op placeholder；
- `reconcile` 返回空 report。

LocalRunner 适合本地开发和 MVP 验证，但不是 Temporal 级 durable replay engine。

## 调度契约

当前 completed-only ready-set 使用 `dependsOn` + success/always incoming edges。failure-edge target 不会因为 upstream completed 而被调度；它需要后续 runner state projection 能观察 upstream failed 后再激活。

Backend session completion 不等于 node completed。架构契约上，agent node 完成后还要进入 artifact collection / validation / gate evaluation。

## Verification 与 Gates

Verification node 应执行声明命令并把输出保存为 artifact。Gate node 是一等控制节点：artifact validation、reviewer verdict、human approval、verification result、policy check 都应由 runner 执行，而不是 prompt 中的一句话。

当前这些执行器尚未实现，现阶段只存在合同、示例 FlowSpec 与文档边界。
