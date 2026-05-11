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

export interface OpenCodeBackendOptions {
  baseUrl: string;
  password?: string;
}

export class OpenCodeWorkerBackend implements WorkerBackend {
  private readonly options: OpenCodeBackendOptions;

  constructor(options: OpenCodeBackendOptions) {
    this.options = options;
  }

  name(): string {
    return "opencode";
  }

  async capabilities(): Promise<WorkerCapability> {
    return {
      backend: this.name(),
      supportsStreaming: true,
      supportsAsyncPrompt: true,
      supportsPermissions: true,
      supportsFileDiff: true,
      supportsToolEvents: true,
      supportsSubagents: true,
      supportsWorktreeCwd: true,
      supportsCancel: true
    };
  }

  async createSession(input: CreateWorkerSessionInput): Promise<WorkerSessionRef> {
    return { backend: this.name(), sessionId: `pending-opencode-session:${input.projectDir}` };
  }

  async promptAsync(_input: WorkerPromptInput): Promise<void> {}

  async *subscribe(_input: WorkerSubscribeInput): AsyncIterable<BackendEvent> {}

  async listMessages(_input: WorkerListMessagesInput): Promise<BackendMessage[]> {
    return [];
  }

  async cancel(_input: WorkerCancelInput): Promise<void> {}
  async dispose(_input: WorkerDisposeInput): Promise<void> {}

  serverUrl(): string {
    return this.options.baseUrl;
  }
}
