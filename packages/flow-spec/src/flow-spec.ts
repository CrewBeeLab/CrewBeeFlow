import type { NodeSpec } from "./node-spec.ts";
import type { FlowId, FlowVersion, NodeId } from "./identifiers.ts";
import type { JsonSchema } from "./schema-types.ts";

export interface FlowSpec {
  schemaVersion: "crewbee.flow.v0";

  flowId: FlowId;
  version: FlowVersion;
  title: string;
  description?: string;

  defaults?: FlowDefaults;

  inputSchema?: JsonSchema;

  nodes: NodeSpec[];

  /**
   * Edges can be derived from dependsOn.
   * Explicit edges are optional and used for conditional routing.
   */
  edges?: EdgeSpec[];

  policies?: FlowPolicy[];
  metadata?: Record<string, unknown>;
}

export interface FlowDefaults {
  backend?: "mock" | "opencode";
  workspaceMode?: "shared_workspace" | "git_worktree";
  maxParallel?: number; // v0.1 default: 2
  maxFixAttempts?: number; // v0.1 default: 1
  artifactRoot?: string;
  timeoutSec?: number;
}

export interface EdgeSpec {
  from: NodeId;
  to: NodeId;
  when?: "success" | "failure" | "always";
}

export interface FlowPolicy {
  id: string;
  description?: string;
}
