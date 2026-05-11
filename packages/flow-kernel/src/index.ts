import type { FlowSpec } from "../../flow-spec/src/index.ts";
import type { StateStore } from "../../state-store/src/index.ts";
import type { WorkerBackend } from "../../contracts/src/index.ts";
import { LocalRunner } from "../../runner-local/src/index.ts";
import type { FlowRunner, StartFlowInput } from "../../runner-local/src/index.ts";

export interface FlowKernelOptions {
  stateStore: StateStore;
  defaultBackend?: WorkerBackend;
}

export function createKernel(options: FlowKernelOptions): FlowRunner {
  return new LocalRunner({ stateStore: options.stateStore });
}

export interface FlowKernelDefaults {
  backend: "mock" | "opencode";
  workspaceMode: "shared_workspace" | "git_worktree";
  maxParallel: number;
  maxFixAttempts: number;
}

export const defaultKernelDefaults: FlowKernelDefaults = {
  backend: "mock",
  workspaceMode: "shared_workspace",
  maxParallel: 2,
  maxFixAttempts: 1
};
