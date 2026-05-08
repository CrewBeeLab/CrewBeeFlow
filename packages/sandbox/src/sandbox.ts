import type { FlowRunId, NodeId } from "../../flow-spec/src/index.ts";

export interface SandboxManager {
  prepare(input: PrepareSandboxInput): Promise<SandboxRef>;
  collectDiff(input: SandboxRef): Promise<DiffArtifact>;
  cleanup(input: SandboxRef): Promise<void>;
}

export interface PrepareSandboxInput {
  runId: FlowRunId;
  nodeId: NodeId;
  attempt: number;
  projectDir: string;
  profile: "git-worktree";
  baseRef?: string;
}

export interface SandboxRef {
  sandboxId: string;
  runId: FlowRunId;
  nodeId: NodeId;
  attempt: number;
  projectDir: string;
  worktreeDir: string;
  branchName: string;
  baseRef: string;
}

export interface DiffArtifact {
  sandboxId: string;
  patch: string;
}
