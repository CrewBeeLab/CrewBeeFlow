import type { ArtifactRef, RunEventEnvelope } from "../../contracts/src/index.ts";
import type { FlowRunId, FlowRunStatus, FlowSpec, NodeId, NodeKind, NodeRunStatus } from "../../flow-spec/src/index.ts";

export interface StateStore {
  createFlowRun(input: CreateFlowRunRecord): Promise<FlowRunRecord>;
  updateFlowRunStatus(input: UpdateFlowRunStatusInput): Promise<void>;
  createNodeRun(input: CreateNodeRunRecord): Promise<NodeRunRecord>;
  updateNodeRun(input: UpdateNodeRunInput): Promise<void>;
  appendEvent<T>(event: RunEventEnvelope<T>): Promise<void>;
  listEvents(input: ListRunEventsInput): Promise<RunEventEnvelope[]>;
  putArtifactRef(input: ArtifactRef): Promise<void>;
  listArtifactRefs(input: ListArtifactRefsInput): Promise<ArtifactRef[]>;
  putWorkerSession(input: WorkerSessionRecord): Promise<void>;
  getWorkerSession(input: GetWorkerSessionInput): Promise<WorkerSessionRecord | null>;
  putGateDecision(input: GateDecisionRecord): Promise<void>;
  getGateDecision(input: GetGateDecisionInput): Promise<GateDecisionRecord | null>;
}

export interface CreateFlowRunRecord {
  flowSpec: FlowSpec;
  projectDir: string;
  input?: unknown;
  requestedBy?: string;
  idempotencyKey?: string;
}

export interface FlowRunRecord {
  id: FlowRunId;
  flowId: string;
  flowVersion: string;
  projectDir: string;
  status: FlowRunStatus;
}

export interface UpdateFlowRunStatusInput {
  runId: FlowRunId;
  status: FlowRunStatus;
  error?: unknown;
}

export interface CreateNodeRunRecord {
  runId: FlowRunId;
  nodeId: NodeId;
  kind: NodeKind;
  attempt: number;
}

export interface NodeRunRecord extends CreateNodeRunRecord {
  status: NodeRunStatus;
  backend?: string;
  backendSessionId?: string;
  sandboxId?: string;
}

export interface UpdateNodeRunInput {
  runId: FlowRunId;
  nodeId: NodeId;
  attempt: number;
  status: NodeRunStatus;
  error?: unknown;
}

export interface ListRunEventsInput { runId: FlowRunId; afterEventId?: string }
export interface ListArtifactRefsInput { runId: FlowRunId; nodeId?: NodeId }

export interface WorkerSessionRecord {
  runId: FlowRunId;
  nodeId: NodeId;
  attempt: number;
  backend: string;
  backendSessionId: string;
  projectDir: string;
  metadata?: Record<string, unknown>;
}

export interface GetWorkerSessionInput { runId: FlowRunId; nodeId: NodeId; attempt: number; backend: string }

export interface GateDecisionRecord {
  runId: FlowRunId;
  nodeId: NodeId;
  decision: "approved" | "rejected";
  decidedBy?: string;
  note?: string;
}

export interface GetGateDecisionInput { runId: FlowRunId; nodeId: NodeId }
