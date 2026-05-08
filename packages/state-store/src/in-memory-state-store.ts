import type { ArtifactRef, RunEventEnvelope } from "../../contracts/src/index.ts";
import type { FlowRunId, NodeId } from "../../flow-spec/src/index.ts";
import type {
  CreateFlowRunRecord,
  CreateNodeRunRecord,
  FlowRunRecord,
  GateDecisionRecord,
  GetGateDecisionInput,
  GetWorkerSessionInput,
  ListArtifactRefsInput,
  ListRunEventsInput,
  NodeRunRecord,
  StateStore,
  UpdateFlowRunStatusInput,
  UpdateNodeRunInput,
  WorkerSessionRecord
} from "./state-store.ts";

export class InMemoryStateStore implements StateStore {
  private readonly flowRuns = new Map<FlowRunId, FlowRunRecord>();
  private readonly nodeRunsByAttempt = new Map<string, NodeRunRecord>();
  private readonly runEvents: RunEventEnvelope[] = [];
  private readonly artifactRefsByOutput = new Map<string, ArtifactRef>();
  private readonly workerSessionsByAttempt = new Map<string, WorkerSessionRecord>();
  private readonly gateDecisionsByNode = new Map<string, GateDecisionRecord>();
  private nextRunSequence = 0;

  async createFlowRun(input: CreateFlowRunRecord): Promise<FlowRunRecord> {
    const id = `run_${++this.nextRunSequence}`;
    const record: FlowRunRecord = {
      id,
      flowId: input.flowSpec.flowId,
      flowVersion: input.flowSpec.version,
      projectDir: input.projectDir,
      status: "created"
    };
    this.flowRuns.set(record.id, record);
    return record;
  }

  async updateFlowRunStatus(input: UpdateFlowRunStatusInput): Promise<void> {
    const record = this.requireFlowRun(input.runId);
    this.flowRuns.set(input.runId, { ...record, status: input.status });
  }

  async createNodeRun(input: CreateNodeRunRecord): Promise<NodeRunRecord> {
    const record: NodeRunRecord = { ...input, status: "pending" };
    this.nodeRunsByAttempt.set(createNodeRunKey(input.runId, input.nodeId, input.attempt), record);
    return record;
  }

  async updateNodeRun(input: UpdateNodeRunInput): Promise<void> {
    const key = createNodeRunKey(input.runId, input.nodeId, input.attempt);
    const record = this.nodeRunsByAttempt.get(key);
    if (!record) throw new Error(`Missing node run: ${key}`);
    this.nodeRunsByAttempt.set(key, { ...record, status: input.status });
  }

  async appendEvent<T>(event: RunEventEnvelope<T>): Promise<void> {
    this.runEvents.push(event as RunEventEnvelope);
  }

  async listEvents(input: ListRunEventsInput): Promise<RunEventEnvelope[]> {
    const matchingRunEvents = this.runEvents.filter((event) => event.runId === input.runId);
    if (!input.afterEventId) return matchingRunEvents;
    const eventIndex = matchingRunEvents.findIndex((event) => event.id === input.afterEventId);
    return eventIndex < 0 ? matchingRunEvents : matchingRunEvents.slice(eventIndex + 1);
  }

  async putArtifactRef(input: ArtifactRef): Promise<void> {
    this.artifactRefsByOutput.set(createArtifactRefKey(input.runId, input.nodeId, input.attempt, input.artifactId), input);
  }

  async listArtifactRefs(input: ListArtifactRefsInput): Promise<ArtifactRef[]> {
    return [...this.artifactRefsByOutput.values()].filter((ref) => ref.runId === input.runId && (!input.nodeId || ref.nodeId === input.nodeId));
  }

  async putWorkerSession(input: WorkerSessionRecord): Promise<void> {
    this.workerSessionsByAttempt.set(createWorkerSessionKey(input.runId, input.nodeId, input.attempt, input.backend), input);
  }

  async getWorkerSession(input: GetWorkerSessionInput): Promise<WorkerSessionRecord | null> {
    return this.workerSessionsByAttempt.get(createWorkerSessionKey(input.runId, input.nodeId, input.attempt, input.backend)) ?? null;
  }

  async putGateDecision(input: GateDecisionRecord): Promise<void> {
    this.gateDecisionsByNode.set(createGateDecisionKey(input.runId, input.nodeId), input);
  }

  async getGateDecision(input: GetGateDecisionInput): Promise<GateDecisionRecord | null> {
    return this.gateDecisionsByNode.get(createGateDecisionKey(input.runId, input.nodeId)) ?? null;
  }

  private requireFlowRun(runId: FlowRunId): FlowRunRecord {
    const record = this.flowRuns.get(runId);
    if (!record) throw new Error(`Missing flow run: ${runId}`);
    return record;
  }
}

function createNodeRunKey(runId: FlowRunId, nodeId: NodeId, attempt: number): string {
  return `${runId}:${nodeId}:${attempt}`;
}

function createArtifactRefKey(runId: FlowRunId, nodeId: NodeId, attempt: number, artifactId: string): string {
  return `${runId}:${nodeId}:${attempt}:${artifactId}`;
}

function createWorkerSessionKey(runId: FlowRunId, nodeId: NodeId, attempt: number, backend: string): string {
  return `${runId}:${nodeId}:${attempt}:${backend}`;
}

function createGateDecisionKey(runId: FlowRunId, nodeId: NodeId): string {
  return `${runId}:${nodeId}`;
}
