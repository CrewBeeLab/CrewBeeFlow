import type { BackendDiff, BackendEvent, BackendMessage, CreateWorkerSessionInput, ListMessagesInput, RespondPermissionInput, WorkerBackend, WorkerBackendHealth, WorkerCapability, WorkerPromptInput, WorkerPromptResult, WorkerSessionRef, WorkerSubscribeInput } from "../../contracts/src/index.ts";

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
      supportsStructuredOutput: true,
      supportsFileDiff: true,
      supportsToolEvents: true,
      supportsSubagents: false,
      supportsWorktreeCwd: true,
      supportsCancel: true,
      supportsResume: false
    };
  }

  async createSession(input: CreateWorkerSessionInput): Promise<WorkerSessionRef> {
    return { backend: this.name(), sessionId: `fake:${input.projectDir}` };
  }

  async prompt(_input: WorkerPromptInput): Promise<WorkerPromptResult> {
    return { messageId: "fake-message" };
  }

  async promptAsync(_input: WorkerPromptInput): Promise<void> {}
  async *subscribe(_input: WorkerSubscribeInput): AsyncIterable<BackendEvent> {}
  async listMessages(_input: ListMessagesInput): Promise<BackendMessage[]> { return [] }
  async getDiff(): Promise<BackendDiff[]> { return [] }
  async respondPermission(_input: RespondPermissionInput): Promise<void> {}
  async cancel(): Promise<void> {}
  async dispose(): Promise<void> {}
  async health(): Promise<WorkerBackendHealth> { return { ok: true, backend: this.name() } }
}
