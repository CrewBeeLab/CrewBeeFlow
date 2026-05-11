import type { FlowRunId, NodeId } from "../../flow-spec/src/index.ts";

export type RunEventType =
  | "flow.started"
  | "flow.completed"
  | "flow.failed"
  | "flow.canceled"
  | "node.ready"
  | "node.started"
  | "node.completed"
  | "node.failed"
  | "node.skipped"
  | "parallel_wave.started"
  | "parallel_wave.completed"
  | "join.completed"
  | "artifact.created"
  | "artifact.validated"
  | "artifact.missing"
  | "gate.started"
  | "gate.passed"
  | "gate.rejected"
  | "gate.insufficient_materials"
  | "worker.session_created"
  | "worker.message"
  | "worker.tool_started"
  | "worker.tool_completed"
  | "worker.permission_requested";

export type EventSource = "flow" | "worker" | "artifact" | "gate" | "system";

export interface RunEventEnvelope {
  id: string;
  runId: FlowRunId;
  nodeId?: NodeId;
  attempt?: number;
  timestamp: string;
  sequence: number;
  source: EventSource;
  type: RunEventType;
  payload: unknown;
}
