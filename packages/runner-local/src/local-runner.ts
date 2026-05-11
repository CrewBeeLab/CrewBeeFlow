import { getReadyNodeIds, validateFlowSpec } from "../../flow-spec/src/index.ts";
import type { RunEventEnvelope } from "../../contracts/src/index.ts";
import type { StateStore } from "../../state-store/src/index.ts";
import type { FlowRunner, FlowRunRef, StartFlowInput } from "./flow-runner.ts";
import { createRunId } from "./run-ids.ts";
import type { FlowRunId, FlowRunStatus } from "../../flow-spec/src/index.ts";

export interface LocalRunnerOptions {
  stateStore?: StateStore;
}

export class LocalRunner implements FlowRunner {
  private nextEventSequence = 0;
  private readonly options: LocalRunnerOptions;

  constructor(options: LocalRunnerOptions = {}) {
    this.options = options;
  }

  async start(input: StartFlowInput): Promise<FlowRunRef> {
    const validation = validateFlowSpec(input.flowSpec);
    if (!validation.ok) {
      throw new Error(`Invalid flow spec: ${validation.errors.join("; ")}`);
    }
    const readyNodeIds = getReadyNodeIds(input.flowSpec, new Set(), new Set());
    if (readyNodeIds.length === 0 && input.flowSpec.nodes.length > 0) {
      throw new Error("Flow has nodes but no ready start node");
    }
    if (!this.options.stateStore) return { runId: createRunId(input.flowSpec.flowId), status: "created" };

    const flowRun = await this.options.stateStore.createFlowRun({
      flowSpec: input.flowSpec,
      projectPath: input.projectPath,
      task: input.task,
      input: input.variables
    });
    for (const node of input.flowSpec.nodes) {
      await this.options.stateStore.createNodeRun({ runId: flowRun.runId, nodeId: node.id, attempt: 1 });
    }
    await this.options.stateStore.updateFlowRun(flowRun.runId, { status: "running" });
    await this.options.stateStore.appendEvent(this.createEvent({ runId: flowRun.runId, type: "flow.started", payload: { readyNodeIds } }));
    for (const nodeId of readyNodeIds) {
      const nodeRuns = await this.options.stateStore.listNodeRuns(flowRun.runId);
      const nodeRun = nodeRuns.find((nr) => nr.nodeId === nodeId && nr.attempt === 1);
      if (nodeRun) {
        await this.options.stateStore.updateNodeRun(nodeRun.nodeRunId, { status: "ready" });
      }
      await this.options.stateStore.appendEvent(this.createEvent({ runId: flowRun.runId, nodeId, attempt: 1, type: "node.ready", payload: {} }));
    }
    return { runId: flowRun.runId, status: "running" };
  }

  async getRun(runId: FlowRunId): Promise<{ runId: FlowRunId; status: FlowRunStatus }> {
    return { runId, status: "created" };
  }

  async *subscribe(_runId: FlowRunId): AsyncIterable<RunEventEnvelope> {}

  async cancel(_runId: FlowRunId): Promise<void> {}

  private createEvent(input: Omit<RunEventEnvelope, "id" | "source" | "timestamp" | "sequence">): RunEventEnvelope {
    const sequence = ++this.nextEventSequence;
    return { ...input, id: `evt_${sequence}`, sequence, source: "flow", timestamp: new Date().toISOString() };
  }
}
