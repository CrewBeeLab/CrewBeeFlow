import type { FlowRunId, NodeId } from "../../flow-spec/src/index.ts";

export type RunEventType =
  | "flow.created"
  | "flow.started"
  | "flow.completed"
  | "flow.failed"
  | "flow.cancelled"
  | "flow.reconciling"
  | "node.ready"
  | "node.started"
  | "node.running"
  | "node.waiting_permission"
  | "node.waiting_gate"
  | "node.completed"
  | "node.failed"
  | "node.cancelled"
  | "node.retried"
  | "backend.session.created"
  | "backend.message.created"
  | "backend.message.delta"
  | "backend.tool.started"
  | "backend.tool.completed"
  | "backend.permission.requested"
  | "backend.session.completed"
  | "artifact.created"
  | "artifact.validated"
  | "artifact.rejected"
  | "gate.opened"
  | "gate.approved"
  | "gate.rejected"
  | "gate.timed_out"
  | "verification.started"
  | "verification.completed"
  | "verification.failed"
  | "system.warning"
  | "system.error";

export type EventSource =
  | "cli"
  | "api"
  | "local-runner"
  | "opencode-backend"
  | "artifact-store"
  | "policy-engine"
  | "sandbox"
  | "verification";

export interface RunEventEnvelope<TPayload = unknown> {
  id: string;
  runId: FlowRunId;
  nodeId?: NodeId;
  attempt?: number;
  type: RunEventType;
  source: EventSource;
  payload: TPayload;
  traceId?: string;
  spanId?: string;
  createdAt: string;
}
