export type FlowRunStatus = "created" | "running" | "waiting_permission" | "waiting_gate" | "reconciling" | "completed" | "failed" | "cancelled";

export type NodeRunStatus =
  | "pending"
  | "ready"
  | "preparing_workspace"
  | "starting_session"
  | "running"
  | "waiting_permission"
  | "waiting_gate"
  | "collecting_artifacts"
  | "validating_artifacts"
  | "completed"
  | "failed"
  | "cancelled"
  | "skipped";
