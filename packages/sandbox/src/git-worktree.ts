import type { PrepareSandboxInput, SandboxRef } from "./sandbox.ts";

export function buildGitWorktreeRef(input: PrepareSandboxInput): SandboxRef {
  const suffix = `${input.runId}/${input.nodeId}-${input.attempt}`;
  return {
    sandboxId: `git-worktree:${suffix}`,
    runId: input.runId,
    nodeId: input.nodeId,
    attempt: input.attempt,
    projectDir: input.projectDir,
    worktreeDir: `${input.projectDir}/.crewbee-flow/worktrees/${suffix}`,
    branchName: `crewbee-flow/${input.runId}/${input.nodeId}/${input.attempt}`,
    baseRef: input.baseRef ?? "HEAD"
  };
}
