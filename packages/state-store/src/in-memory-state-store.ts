import type { ArtifactRef, GateDecisionRecord, RunEventEnvelope } from "../../contracts/src/index.ts";
import type { FlowRunId } from "../../flow-spec/src/index.ts";
import type {
  CreateFlowRunInput,
  CreateNodeRunInput,
  FlowRunState,
  NodeRunState,
  StateStore
} from "./state-store.ts";

export class InMemoryStateStore implements StateStore {
  private readonly flowRuns = new Map<FlowRunId, FlowRunState>();
  private readonly nodeRuns: NodeRunState[] = [];
  private readonly runEvents: RunEventEnvelope[] = [];
  private readonly artifactRefs: ArtifactRef[] = [];
  private readonly gateDecisions: GateDecisionRecord[] = [];
  private nextRunSequence = 0;

  async createFlowRun(input: CreateFlowRunInput): Promise<FlowRunState> {
    const runId = `run_${++this.nextRunSequence}`;
    const record: FlowRunState = {
      runId,
      flowId: input.flowSpec.flowId,
      flowVersion: input.flowSpec.version,
      projectPath: input.projectPath,
      status: "created",
      input: input.input ?? null,
      startedAt: new Date().toISOString()
    };
    this.flowRuns.set(runId, record);
    return record;
  }

  async updateFlowRun(runId: FlowRunId, patch: Partial<Pick<FlowRunState, "status" | "completedAt" | "error">>): Promise<void> {
    const record = this.flowRuns.get(runId);
    if (!record) throw new Error(`Missing flow run: ${runId}`);
    this.flowRuns.set(runId, { ...record, ...patch });
  }

  async createNodeRun(input: CreateNodeRunInput): Promise<NodeRunState> {
    const nodeRunId = `${input.runId}:${input.nodeId}:${input.attempt}`;
    const record: NodeRunState = { ...input, nodeRunId, status: "pending" };
    this.nodeRuns.push(record);
    return record;
  }

  async updateNodeRun(nodeRunId: string, patch: Partial<Pick<NodeRunState, "status" | "workerBackend" | "workerSessionId" | "completedAt" | "error">>): Promise<void> {
    const record = this.nodeRuns.find((nr) => nr.nodeRunId === nodeRunId);
    if (!record) throw new Error(`Missing node run: ${nodeRunId}`);
    Object.assign(record, patch);
  }

  async listNodeRuns(runId: FlowRunId): Promise<NodeRunState[]> {
    return this.nodeRuns.filter((nr) => nr.runId === runId);
  }

  async appendEvent(event: RunEventEnvelope): Promise<void> {
    this.runEvents.push(event);
  }

  async listEvents(runId: FlowRunId): Promise<RunEventEnvelope[]> {
    return this.runEvents.filter((event) => event.runId === runId);
  }

  async createArtifactRef(ref: ArtifactRef): Promise<void> {
    this.artifactRefs.push(ref);
  }

  async listArtifactRefs(runId: FlowRunId): Promise<ArtifactRef[]> {
    return this.artifactRefs.filter((ref) => ref.runId === runId);
  }

  async createGateDecision(decision: GateDecisionRecord): Promise<void> {
    this.gateDecisions.push(decision);
  }

  async listGateDecisions(runId: FlowRunId): Promise<GateDecisionRecord[]> {
    return this.gateDecisions.filter((d) => d.runId === runId);
  }
}
