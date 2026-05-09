import type { FlowRunId, FlowRunStatus, FlowSpec, NodeId, NodeRunStatus } from "../../flow-spec/src/index.ts";
import type { ArtifactRef } from "./artifacts.ts";
import type { RunEventEnvelope } from "./run-events.ts";

export interface FlowBridge {
  listFlows(input?: ListFlowsInput): Promise<FlowSummary[]>;
  getFlow(flowId: string): Promise<FlowSpec>;
  validateFlow(flowId: string): Promise<FlowValidationReport>;
  startRun(input: StartFlowRunInput): Promise<FlowRunSummary>;
  listRuns(input?: ListRunsInput): Promise<FlowRunSummary[]>;
  getRun(runId: FlowRunId): Promise<FlowRunDetail>;
  subscribeRunEvents(runId: FlowRunId): AsyncIterable<RunEventEnvelope>;
  cancelRun(runId: FlowRunId): Promise<void>;
  retryNode(input: RetryNodeInput): Promise<void>;
  decideGate(input: GateDecisionInput): Promise<void>;
  getArtifact(ref: ArtifactRef): Promise<ArtifactContent>;
  listArtifacts(runId: FlowRunId): Promise<ArtifactRef[]>;
}

export interface ListFlowsInput {
  teamId?: string;
}

export interface FlowSummary {
  flowId: string;
  version: string;
  title: string;
  description?: string;
}

export interface FlowValidationReport {
  ok: boolean;
  errors: string[];
}

export interface StartFlowRunInput {
  flowSpec: FlowSpec;
  projectDir: string;
  input?: unknown;
  requestedBy?: string;
  idempotencyKey?: string;
}

export interface ListRunsInput {
  flowId?: string;
  status?: FlowRunStatus;
}

export interface FlowRunSummary {
  runId: FlowRunId;
  flowId: string;
  flowVersion: string;
  status: FlowRunStatus;
  title?: string;
}

export interface FlowRunDetail extends FlowRunSummary {
  nodes: NodeRunSummary[];
  artifacts: ArtifactRef[];
}

export interface NodeRunSummary {
  nodeId: NodeId;
  status: NodeRunStatus;
  attempt: number;
  title?: string;
}

export interface RetryNodeInput {
  runId: FlowRunId;
  nodeId: NodeId;
}

export interface GateDecisionInput {
  runId: FlowRunId;
  nodeId: NodeId;
  decision: "approved" | "rejected";
  decidedBy?: string;
  note?: string;
}

export interface ArtifactContent {
  ref: ArtifactRef;
  payload: Uint8Array | string | object;
}
