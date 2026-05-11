import type { ArtifactRef, GateDecisionRecord, RunEventEnvelope } from "../../contracts/src/index.ts";
import type { FlowRunId, FlowRunStatus, FlowSpec, NodeId, NodeRunStatus } from "../../flow-spec/src/index.ts";

export interface StateStore {
  createFlowRun(input: CreateFlowRunInput): Promise<FlowRunState>;
  updateFlowRun(runId: FlowRunId, patch: Partial<Pick<FlowRunState, "status" | "completedAt" | "error">>): Promise<void>;

  createNodeRun(input: CreateNodeRunInput): Promise<NodeRunState>;
  updateNodeRun(nodeRunId: string, patch: Partial<Pick<NodeRunState, "status" | "workerBackend" | "workerSessionId" | "completedAt" | "error">>): Promise<void>;
  listNodeRuns(runId: FlowRunId): Promise<NodeRunState[]>;

  appendEvent(event: RunEventEnvelope): Promise<void>;
  listEvents(runId: FlowRunId): Promise<RunEventEnvelope[]>;

  createArtifactRef(ref: ArtifactRef): Promise<void>;
  listArtifactRefs(runId: FlowRunId): Promise<ArtifactRef[]>;

  createGateDecision(decision: GateDecisionRecord): Promise<void>;
  listGateDecisions(runId: FlowRunId): Promise<GateDecisionRecord[]>;
}

export interface CreateFlowRunInput {
  flowSpec: FlowSpec;
  projectPath: string;
  task: string;
  input?: unknown;
}

export interface FlowRunState {
  runId: FlowRunId;
  flowId: string;
  flowVersion: string;
  status: FlowRunStatus;
  projectPath: string;
  input: unknown;
  startedAt?: string;
  completedAt?: string;
  error?: FlowError;
}

export interface CreateNodeRunInput {
  runId: FlowRunId;
  nodeId: NodeId;
  attempt: number;
}

export interface NodeRunState {
  nodeRunId: string;
  runId: FlowRunId;
  nodeId: NodeId;
  attempt: number;
  status: NodeRunStatus;
  workerBackend?: string;
  workerSessionId?: string;
  startedAt?: string;
  completedAt?: string;
  error?: FlowError;
}

export interface FlowError {
  code: string;
  message: string;
  details?: unknown;
}
