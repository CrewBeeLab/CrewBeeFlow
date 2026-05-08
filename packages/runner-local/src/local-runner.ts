import { getReadyNodeIds, validateFlowSpec } from "../../flow-spec/src/index.ts";
import type { ControllerRunner, FlowRunHandle, GateDecisionInput, ReconciliationReport, StartFlowInput } from "./controller-runner.ts";
import { createRunId } from "./run-ids.ts";

export class LocalRunner implements ControllerRunner {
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
    return { runId: createRunId(input.flowSpec.flowId), status: "created" };
  }

  async cancelFlow(): Promise<void> {}
  async retryNode(): Promise<void> {}
  async submitGateDecision(_input: GateDecisionInput): Promise<void> {}
  async reconcile(): Promise<ReconciliationReport> {
    const timestamp = new Date().toISOString();
    return { startedAt: timestamp, completedAt: timestamp, flowRunsChecked: 0, nodesRecovered: 0, nodesMarkedFailed: 0, reconciledRuns: 0, warnings: [] };
  }
}
