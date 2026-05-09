import { getReadyNodeIds, validateFlowSpec } from "../../flow-spec/src/index.ts";
import type { RunEventEnvelope } from "../../contracts/src/index.ts";
import type { StateStore } from "../../state-store/src/index.ts";
import type { ControllerRunner, FlowRunHandle, GateDecisionInput, ReconciliationReport, StartFlowInput } from "./controller-runner.ts";
import { createRunId } from "./run-ids.ts";

export interface LocalRunnerOptions {
  stateStore?: StateStore;
}

export class LocalRunner implements ControllerRunner {
  private nextEventSequence = 0;
  private readonly options: LocalRunnerOptions;

  constructor(options: LocalRunnerOptions = {}) {
    this.options = options;
  }

  name(): "local" {
    return "local";
  }

  async startFlow(input: StartFlowInput): Promise<FlowRunHandle> {
    const validation = validateFlowSpec(input.flowSpec);
    if (!validation.ok) {
      throw new Error(`Invalid flow spec: ${validation.errors.join("; ")}`);
    }
    const readyNodeIds = getReadyNodeIds(input.flowSpec, new Set(), new Set());
    if (readyNodeIds.length === 0 && input.flowSpec.nodes.length > 0) {
      throw new Error("Flow has nodes but no ready start node");
    }
    if (!this.options.stateStore) return { runId: createRunId(input.flowSpec.flowId), status: "created" };

    const flowRun = await this.options.stateStore.createFlowRun(input);
    await this.options.stateStore.appendEvent(this.createEvent({ runId: flowRun.id, type: "flow.created", payload: { flowId: input.flowSpec.flowId, flowVersion: input.flowSpec.version } }));
    for (const node of input.flowSpec.nodes) {
      await this.options.stateStore.createNodeRun({ runId: flowRun.id, nodeId: node.id, kind: node.kind, attempt: 1 });
    }
    await this.options.stateStore.updateFlowRunStatus({ runId: flowRun.id, status: "running" });
    await this.options.stateStore.appendEvent(this.createEvent({ runId: flowRun.id, type: "flow.started", payload: { readyNodeIds } }));
    for (const nodeId of readyNodeIds) {
      await this.options.stateStore.updateNodeRun({ runId: flowRun.id, nodeId, attempt: 1, status: "ready" });
      await this.options.stateStore.appendEvent(this.createEvent({ runId: flowRun.id, nodeId, attempt: 1, type: "node.ready", payload: {} }));
    }
    return { runId: flowRun.id, status: "running" };
  }

  async cancelFlow(): Promise<void> {}
  async retryNode(): Promise<void> {}
  async submitGateDecision(_input: GateDecisionInput): Promise<void> {}
  async reconcile(): Promise<ReconciliationReport> {
    const timestamp = new Date().toISOString();
    return { startedAt: timestamp, completedAt: timestamp, flowRunsChecked: 0, nodesRecovered: 0, nodesMarkedFailed: 0, reconciledRuns: 0, warnings: [] };
  }

  private createEvent(input: Omit<RunEventEnvelope, "id" | "source" | "createdAt">): RunEventEnvelope {
    const sequence = ++this.nextEventSequence;
    return { ...input, id: `evt_${sequence}`, sequence, source: "local-runner", createdAt: new Date().toISOString() };
  }
}
