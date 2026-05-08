export const stateStoreTables = [
  "flow_specs",
  "flow_runs",
  "node_runs",
  "worker_sessions",
  "run_events",
  "artifact_refs",
  "gate_decisions",
  "verification_runs"
] as const;

export type StateStoreTable = (typeof stateStoreTables)[number];
