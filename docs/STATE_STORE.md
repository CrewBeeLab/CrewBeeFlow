# State Store

The StateStore contract is PostgreSQL-oriented and tracks flow runs, node runs, worker sessions, run events, artifact refs, gate decisions, and verification runs.

`run_events` should be append-only. `flow_runs` and `node_runs` are current-state projections.
