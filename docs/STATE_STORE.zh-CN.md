# State Store

英文版本：[STATE_STORE.md](./STATE_STORE.md)。

StateStore contract 面向 PostgreSQL durable state，跟踪 flow runs、node runs、worker sessions、run events、artifact refs、gate decisions 和 verification runs。

`run_events` 应是 append-only。`flow_runs` 与 `node_runs` 是当前状态 projection。

PostgreSQL 仍然是 indexed state 与 event persistence 的目标持久实现。

## 当前 InMemoryStateStore

`InMemoryStateStore` 是当前 local/test 实现，非持久，仅用于 LocalRunner、fake backend 和 contract tests 在 Drizzle/PostgreSQL repository 完成前验证边界。

当前行为：

- 创建 flow run，生成进程内 deterministic id（`run_1`, `run_2`, ...）；
- 更新 flow-run status；
- 创建 pending node run 并更新 node-run status；
- append/list run events，支持 `afterEventId` slicing；
- 存储/list artifact refs；
- 按 run/node/attempt/backend 存取 worker session；
- 按 run/node 存取 gate decision。

## 尚未实现

- PostgreSQL/Drizzle repositories；
- migrations；
- transaction boundaries；
- persisted reconciliation queries；
- verification run persistence 的完整实现。
