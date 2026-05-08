import type { ArtifactContract, ArtifactInputRef } from "./artifact-contract.ts";
import type { GateNodeSpec } from "./gate-spec.ts";
import type { ArtifactId, NodeId } from "./identifiers.ts";
import type { ModelSelection } from "./model-selection.ts";
import type { RetryPolicy } from "./retry-policy.ts";
import type { JsonLogicExpression, JsonSchemaRef } from "./schema-types.ts";
import type { VerificationNodeSpec } from "./verification-spec.ts";

export type NodeKind = "agent" | "gate" | "artifact_check" | "verification" | "join" | "branch" | "noop";

export interface NodeSpec {
  id: NodeId;
  kind: NodeKind;
  title: string;
  description?: string;
  dependsOn?: NodeId[];
  agent?: AgentNodeSpec;
  gate?: GateNodeSpec;
  artifactCheck?: ArtifactCheckNodeSpec;
  verification?: VerificationNodeSpec;
  join?: JoinNodeSpec;
  branch?: BranchNodeSpec;
  inputs?: ArtifactInputRef[];
  outputs?: ArtifactContract[];
  policy?: NodePolicy;
  metadata?: Record<string, unknown>;
}

export interface AgentNodeSpec {
  backend: "opencode";
  agentId: string;
  prompt: PromptSpec;
  model?: ModelSelection;
  workspaceMode?: "isolated_worktree" | "shared_workspace";
  writePolicy?: "read_only" | "write_allowed" | "diff_only";
  outputManifestSchema?: JsonSchemaRef;
  collectDiff?: boolean;
  requireArtifactManifest?: boolean;
}

export interface PromptSpec {
  type: "inline" | "template_ref";
  text?: string;
  templateId?: string;
  variables?: Record<string, string>;
}

export interface ArtifactCheckNodeSpec {
  requiredArtifacts: ArtifactId[];
}

export interface JoinNodeSpec {
  strategy?: "all_completed";
}

export interface BranchNodeSpec {
  condition: JsonLogicExpression;
}

export interface NodePolicy {
  timeoutSec?: number;
  retry?: RetryPolicy;
  idempotencyKeyTemplate?: string;
  maxParallelSiblings?: number;
}
