import type {
  BackendEvent,
  BackendDiff,
  BackendMessage,
  CancelWorkerSessionInput,
  CreateWorkerSessionInput,
  DisposeWorkerSessionInput,
  GetDiffInput,
  ListMessagesInput,
  RespondPermissionInput,
  WorkerBackend,
  WorkerCapability,
  WorkerBackendHealth,
  WorkerPromptInput,
  WorkerPromptResult,
  WorkerSessionRef,
  WorkerSubscribeInput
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
      supportsStructuredOutput: true,
      supportsFileDiff: true,
      supportsToolEvents: true,
      supportsSubagents: true,
      supportsWorktreeCwd: true,
      supportsCancel: true,
      supportsResume: false
    };
  }

  async createSession(input: CreateWorkerSessionInput): Promise<WorkerSessionRef> {
    return { backend: this.name(), sessionId: `pending-opencode-session:${input.projectDir}` };
  }

  async prompt(_input: WorkerPromptInput): Promise<WorkerPromptResult> {
    return {};
  }

  async promptAsync(_input: WorkerPromptInput): Promise<void> {}

  async *subscribe(_input: WorkerSubscribeInput): AsyncIterable<BackendEvent> {}

  async listMessages(_input: ListMessagesInput): Promise<BackendMessage[]> {
    return [];
  }

  async getDiff(_input: GetDiffInput): Promise<BackendDiff[]> {
    return [];
  }

  async respondPermission(_input: RespondPermissionInput): Promise<void> {}
  async cancel(_input: CancelWorkerSessionInput): Promise<void> {}
  async dispose(_input: DisposeWorkerSessionInput): Promise<void> {}

  async health(): Promise<WorkerBackendHealth> {
    return { ok: true, backend: this.name(), message: `Configured for ${this.options.baseUrl}` };
  }

  serverUrl(): string {
    return this.options.baseUrl;
  }
}
