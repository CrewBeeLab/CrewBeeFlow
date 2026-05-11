export type FlowRunStatus =
  | "created"
  | "running"
  | "waiting_gate"
  | "completed"
  | "failed"
  | "canceled";

export type NodeRunStatus =
  | "pending"
  | "ready"
  | "running"
  | "waiting_gate"
  | "completed"
  | "failed"
  | "skipped"
  | "canceled";
