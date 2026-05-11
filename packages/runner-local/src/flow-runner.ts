import type { FlowRunId, FlowRunStatus, FlowSpec, NodeId } from "../../flow-spec/src/index.ts";
import type { RunEventEnvelope } from "../../contracts/src/index.ts";

export interface StartFlowInput {
  flowSpec: FlowSpec;
  projectPath: string;
  task: string;
  backend?: "mock" | "opencode";
  variables?: Record<string, unknown>;
}

export interface FlowRunRef {
  runId: FlowRunId;
  status: FlowRunStatus;
}

export interface FlowRunner {
  start(input: StartFlowInput): Promise<FlowRunRef>;
  getRun(runId: FlowRunId): Promise<{ runId: FlowRunId; status: FlowRunStatus }>;
  subscribe(runId: FlowRunId): AsyncIterable<RunEventEnvelope>;
  cancel(runId: FlowRunId): Promise<void>;
}
