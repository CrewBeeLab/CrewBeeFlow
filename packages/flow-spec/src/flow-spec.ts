import type { NodeSpec } from "./node-spec.ts";
import type { FlowId, FlowVersion, NodeId } from "./identifiers.ts";
import type { RetryPolicy } from "./retry-policy.ts";
import type { JsonLogicExpression, JsonSchema } from "./schema-types.ts";

export interface FlowSpec {
  schemaVersion: "crewbee.flow.v1";
  flowId: FlowId;
  version: FlowVersion;
  title: string;
  description?: string;
  defaults?: FlowDefaults;
  inputSchema?: JsonSchema;
  outputSchema?: JsonSchema;
  nodes: NodeSpec[];
  edges: EdgeSpec[];
  policies?: FlowPolicy[];
  metadata?: Record<string, unknown>;
}

export interface FlowDefaults {
  backend?: "opencode";
  sandboxProfile?: "git-worktree";
  maxParallel?: number;
  timeoutSec?: number;
  retry?: RetryPolicy;
  artifactRoot?: string;
}

export interface EdgeSpec {
  from: NodeId;
  to: NodeId;
  when?: "success" | "failure" | "always";
  condition?: JsonLogicExpression;
}

export interface FlowPolicy {
  id: string;
  description?: string;
  condition?: JsonLogicExpression;
}
