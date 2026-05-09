# FlowSpec

英文版本：[FLOW_SPEC.md](./FLOW_SPEC.md)。

`FlowSpec` 是 CrewBeeFlow DAG 的 versioned、serializable、runner-neutral 定义。MVP schema version 为 `crewbee.flow.v1`。

## 核心概念

- `FlowSpec`：flow identity、defaults、nodes、edges、policies、metadata。
- `NodeSpec`：agent、gate、artifact_check、verification、join、branch、noop。
- `EdgeSpec`：带 success/failure/always 语义的依赖边。
- `ArtifactContract`：节点输出的 typed artifact contract。
- `GateNodeSpec`：human approval、reviewer verdict、artifact validation、verification result、policy check。

## Runtime-neutral contract

FlowSpec 不绑定 backend 或 runner。Agent node 可以选择 MVP backend `opencode`，但 graph semantics、artifact contracts、gate policies、verification nodes 和 run events 都属于 CrewBeeFlow 自己的契约。

## 依赖规则

节点可以通过 `dependsOn`、`edges` 或二者共同声明依赖。当前实现：

- `getNodeDependencyIds`：合并 `dependsOn` 与所有 incoming edge source，用于 validation/cycle check；
- `getSuccessPathDependencyIds`：合并 `dependsOn` 与非 failure incoming edges，用于 completed-only scheduling；
- `getReadyNodeIds`：返回 success-path dependencies 已 completed 且尚未 started/completed 的节点。

当前 ready-set 不调度 failure-edge target；这需要后续 runner state projection 能观察 upstream failure。

## Artifact 规则

下游节点应消费 typed artifacts，而不是自然语言 transcript。当前 validator 会拒绝：

- 没有上游输出匹配的 input artifact；
- 重复或跨节点歧义的 output artifact id；
- gate `requiredArtifacts` 中没有上游输出匹配的 artifact。

当前 validator 尚不执行 artifact payload JSON Schema；payload validation 属于运行时 artifact pipeline。

## 当前校验范围

- `schemaVersion === "crewbee.flow.v1"`；
- duplicate node id；
- agent/gate/verification node 缺少对应 payload section；
- edge / `dependsOn` 引用 missing node；
- 基于 `dependsOn + edges` 的 cycle detection；
- duplicate output artifact id；
- input/gate artifact 是否来自上游输出。

## MVP 示例

`examples/flows/review-backed-coding-task.flow.json` 是当前 canonical flow：

```text
explore → implement → verify → review → review_gate → finalize
```

它包含 implementation diff、verification report、reviewer verdict 和 final handoff artifacts。

`examples/flows/review-backed-coding-flow.v0.3.json` 是项目书 v0.3 flagship fixture。它增加了显式 `plan` 节点、三节点 parallel discovery wave（`discover_codebase`、`research_external`、`advisor_check`）、`join_findings`、implementation、verification、review verdict gate、failure-edge fix branch 与 finalize branch。当前它是已验证 fixture，还不是完整可执行 LocalRunner 场景。
