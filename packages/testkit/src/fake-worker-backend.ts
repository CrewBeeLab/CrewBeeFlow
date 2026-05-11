import type {
  BackendEvent,
  BackendMessage,
  CreateWorkerSessionInput,
  WorkerBackend,
  WorkerCapability,
  WorkerPromptInput,
  WorkerSessionRef,
  WorkerSubscribeInput,
  WorkerListMessagesInput,
  WorkerCancelInput,
  WorkerDisposeInput
} from "../../contracts/src/index.ts";

export class FakeWorkerBackend implements WorkerBackend {
  name(): string {
    return "fake";
  }

  async capabilities(): Promise<WorkerCapability> {
    return {
      backend: this.name(),
      supportsStreaming: true,
      supportsAsyncPrompt: true,
      supportsPermissions: true,
      supportsFileDiff: true,
      supportsToolEvents: true,
      supportsSubagents: false,
      supportsWorktreeCwd: false,
      supportsCancel: true
    };
  }

  async createSession(input: CreateWorkerSessionInput): Promise<WorkerSessionRef> {
    return { backend: this.name(), sessionId: `fake:${input.projectDir}` };
  }

  async promptAsync(_input: WorkerPromptInput): Promise<void> {}
  async *subscribe(_input: WorkerSubscribeInput): AsyncIterable<BackendEvent> {}
  async listMessages(_input: WorkerListMessagesInput): Promise<BackendMessage[]> { return []; }
  async cancel(_input: WorkerCancelInput): Promise<void> {}
  async dispose(_input: WorkerDisposeInput): Promise<void> {}
}
