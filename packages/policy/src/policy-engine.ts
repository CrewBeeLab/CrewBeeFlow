import type { ArtifactContract, GateNodeSpec, RetryPolicy } from "../../flow-spec/src/index.ts";

export type PermissionDecision = "allow" | "ask" | "deny";

export interface PermissionPolicy {
  read: PermissionDecision;
  edit: PermissionDecision;
  bash: PermissionDecision;
  glob: PermissionDecision;
  grep: PermissionDecision;
  list: PermissionDecision;
  task: PermissionDecision;
  skill: PermissionDecision;
  lsp: PermissionDecision;
  webfetch: PermissionDecision;
  websearch: PermissionDecision;
  external_directory: PermissionDecision;
  doom_loop: PermissionDecision;
  patterns?: Record<string, Record<string, PermissionDecision>>;
}

export interface EffectiveNodePolicy {
  backend: "opencode";
  agentId?: string;
  sandboxProfile: "git-worktree";
  writePolicy: "read_only" | "write_allowed" | "diff_only";
  timeoutSec: number;
  retry: RetryPolicy;
  artifactContracts: ArtifactContract[];
  requiredGates: GateNodeSpec[];
  permissionPolicy: PermissionPolicy;
  metadata?: Record<string, unknown>;
}

export const readOnlyPermissionPolicy: PermissionPolicy = {
  read: "allow",
  edit: "deny",
  bash: "ask",
  glob: "allow",
  grep: "allow",
  list: "allow",
  task: "deny",
  skill: "allow",
  lsp: "allow",
  webfetch: "ask",
  websearch: "ask",
  external_directory: "deny",
  doom_loop: "ask"
};
