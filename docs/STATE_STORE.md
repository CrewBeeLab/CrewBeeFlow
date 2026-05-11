# State Store

The v0.1 StateStore boundary tracks flow runs, node runs, run events, artifact refs, worker sessions, and gate decisions for local/test execution. SQLite is the v0.1 target store; PostgreSQL remains a future durable/read-model target.

Chinese version: [STATE_STORE.zh-CN.md](./STATE_STORE.zh-CN.md).

`run_events` should be append-only. `flow_runs` and `node_runs` are current-state projections.

The current repository implementation is still `InMemoryStateStore` for tests. SQLiteStateStore and an optional JSONL debug mirror are next implementation slices.

`InMemoryStateStore` is the current local/test implementation of the same contract. It is intentionally non-durable and exists to let LocalRunner, fake backends, and contract tests exercise the state-store boundary before Drizzle/PostgreSQL repositories are added.

Implemented `InMemoryStateStore` behavior:

- creates flow runs with deterministic in-process ids (`run_1`, `run_2`, ...);
- updates flow-run status;
- creates node runs with `pending` status and updates node-run status;
- appends and lists run events, including `afterEventId` slicing;
- stores and lists artifact refs by run and optional node;
- stores and retrieves worker session records by run/node/attempt/backend;
- stores and retrieves gate decisions by run/node.

Not implemented yet:

- durable PostgreSQL/Drizzle repositories;
- migrations;
- transaction boundaries;
- persisted reconciliation queries;
- SQLiteStateStore implementation;
- optional JSONL debug mirror;
- PostgreSQL read model.
