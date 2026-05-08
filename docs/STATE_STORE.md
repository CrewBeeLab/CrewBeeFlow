# State Store

The StateStore contract is PostgreSQL-oriented and tracks flow runs, node runs, worker sessions, run events, artifact refs, gate decisions, and verification runs.

`run_events` should be append-only. `flow_runs` and `node_runs` are current-state projections.

PostgreSQL remains the target durable implementation for indexed state and event persistence.

`InMemoryStateStore` is the current local/test implementation of the same contract. It is intentionally non-durable and exists to let LocalRunner, fake backends, and contract tests exercise the state-store boundary before Drizzle/PostgreSQL repositories are added.
