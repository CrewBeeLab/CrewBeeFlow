# State Store

英文版本：[STATE_STORE.md](./STATE_STORE.md)。

v0.1 StateStore 边界跟踪 flow runs、node runs、run events、artifact refs、worker sessions 与 gate decisions，用于 local/test execution。SQLite 是 v0.1 目标 store；PostgreSQL 是后续 durable / read-model target。

`run_events` 应是 append-only。`flow_runs` 与 `node_runs` 是当前状态 projection。

当前仓库仍使用 `InMemoryStateStore` 做测试。SQLiteStateStore 与可选 JSONL debug mirror 是下一步实现切片。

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
- SQLiteStateStore implementation；
- optional JSONL debug mirror；
- PostgreSQL read model。
