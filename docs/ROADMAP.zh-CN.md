# Roadmap

英文版见 [ROADMAP.md](./ROADMAP.md)。

## 方向

CrewBeeFlow 保持长期 Agent DAG Workflow Engine 愿景，但交付路线是 Kernel first，platform later。

## 里程碑

- A：项目书 v0.5 对齐与 MVP scope reduction。
- B：Root Contracts v0。
- C：Flow Kernel with MockWorker。
- D：`review-backed-coding-flow-lite` executable path。
- E：OpenCodeWorkerBackend prototype。
- F：dogfood / golden runs / CLI demo。
- G：Studio Flow Preview。
- H：dogfood 证明需求后再做 presets / Builder Lite。
- I：LocalRunner 稳定后再做 TemporalRunner / durable Flow。

## 当前状态

- A 已在公开文档与框架词汇中落地。
- B 部分完成：核心 v0 contracts 已存在，测试覆盖 canonical lite flow。
- C 已脚手架化：LocalRunner 可以创建 run 并标记初始 ready nodes，但还不能执行 nodes。
- D-F 是下一阶段；G-I 明确后置。

## 下一步建议切片

让 LocalRunner 执行一个 MockWorker node 并收集 declared artifact manifest，然后扩展到以 parallel wave 执行 `discover_codebase` 和 `risk_check` 两个 ready nodes。

## 按策略后置

TemporalRunner、Workflow Builder、dynamic DAG、成熟 multi-harness、完整 Studio Cockpit、artifact provenance lifecycle、cost dashboard、enterprise sandbox 都不进入 v0.1，除非通过 MVP Gate Test。
