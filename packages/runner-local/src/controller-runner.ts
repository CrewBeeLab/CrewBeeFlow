import type { FlowRunId, FlowRunStatus, FlowSpec, NodeId } from "../../flow-spec/src/index.ts";

export interface StartFlowInput {
  flowSpec: FlowSpec;
  projectDir: string;
  input?: unknown;
  requestedBy?: string;
  idempotencyKey?: string;
}

export interface FlowRunHandle {
  runId: FlowRunId;
  status: FlowRunStatus;
}

export interface GateDecisionInput {
  runId: string;
  nodeId: NodeId;
  decision: "approved" | "rejected";
  decidedBy?: string;
  note?: string;
}

export interface CancelFlowInput { runId: FlowRunId; reason?: string }
export interface RetryNodeInput { runId: FlowRunId; nodeId: NodeId }
export interface ReconcileInput { runId?: FlowRunId }

export interface ReconciliationReport {
  startedAt?: string;
  completedAt?: string;
  flowRunsChecked?: number;
  nodesRecovered?: number;
  nodesMarkedFailed?: number;
  reconciledRuns: number;
  warnings: string[];
}

export interface ControllerRunner {
  name(): "local";
  startFlow(input: StartFlowInput): Promise<FlowRunHandle>;
  cancelFlow(input: CancelFlowInput): Promise<void>;
  retryNode(input: RetryNodeInput): Promise<void>;
  submitGateDecision(input: GateDecisionInput): Promise<void>;
  reconcile(input?: ReconcileInput): Promise<ReconciliationReport>;
}
