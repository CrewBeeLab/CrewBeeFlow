import type { ArtifactContract, ArtifactInputRef } from "./artifact-contract.ts";
import type { GateNodeSpec } from "./gate-spec.ts";
import type { ArtifactId, NodeId } from "./identifiers.ts";
import type { VerificationNodeSpec } from "./verification-spec.ts";

export type NodeKind = "agent" | "verification" | "join" | "gate" | "finalize";

export interface NodeSpec {
  id: NodeId;
  kind: NodeKind;
  title: string;
  description?: string;

  dependsOn?: NodeId[];

  /**
   * Condition expression for conditional routing (e.g. review verdict branch).
   */
  when?: string;

  agent?: AgentNodeSpec;
  verification?: VerificationNodeSpec;
  join?: JoinNodeSpec;
  gate?: GateNodeSpec;

  inputs?: ArtifactInputRef[];
  outputs?: ArtifactContract[];

  policy?: NodePolicy;
  metadata?: Record<string, unknown>;
}

export interface AgentNodeSpec {
  backend?: "mock" | "opencode";

  /**
   * CrewBee / OpenCode projected agent id.
   * Examples: coding-leader, codebase-explorer, reviewer, principal-advisor
   */
  agentId: string;

  prompt: PromptSpec;

  workspaceMode?: "shared_workspace" | "git_worktree";

  writePolicy?: "read_only" | "write_allowed";

  requireArtifactManifest?: boolean;

  collectDiff?: boolean;
}

export interface PromptSpec {
  type: "inline" | "template_ref";
  text?: string;
  templateId?: string;
  variables?: Record<string, string>;
}

export interface JoinNodeSpec {
  strategy?: "all_completed";
}

export interface NodePolicy {
  timeoutSec?: number;
  maxAttempts?: number;
}
