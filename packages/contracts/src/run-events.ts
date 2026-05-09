import type { FlowRunId, NodeId } from "../../flow-spec/src/index.ts";

export type RunEventType =
  | "flow.created"
  | "flow.started"
  | "flow.completed"
  | "flow.failed"
  | "flow.cancelled"
  | "flow.reconciling"
  | "parallel_wave.started"
  | "parallel_wave.completed"
  | "join.started"
  | "join.completed"
  | "node.ready"
  | "node.started"
  | "node.progress"
  | "node.running"
  | "node.blocked"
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
  | "artifact.missing"
  | "artifact.rejected"
  | "gate.opened"
  | "gate.started"
  | "gate.approved"
  | "gate.passed"
  | "gate.rejected"
  | "gate.insufficient_materials"
  | "gate.timed_out"
  | "human_gate.waiting"
  | "human_gate.decided"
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
  | "verification"
  | "studio"
  | "flow";

export interface RunEventEnvelope<TPayload = unknown> {
  id: string;
  runId: FlowRunId;
  nodeId?: NodeId;
  attempt?: number;
  type: RunEventType;
  source: EventSource;
  payload: TPayload;
  sequence?: number;
  traceId?: string;
  spanId?: string;
  createdAt: string;
}
