import type { ModelSelection } from "../../flow-spec/src/index.ts";

export interface WorkerBackend {
  name(): string;
  capabilities(): Promise<WorkerCapability>;
  createSession(input: CreateWorkerSessionInput): Promise<WorkerSessionRef>;
  prompt(input: WorkerPromptInput): Promise<WorkerPromptResult>;
  promptAsync(input: WorkerPromptInput): Promise<void>;
  subscribe(input: WorkerSubscribeInput): AsyncIterable<BackendEvent>;
  listMessages(input: ListMessagesInput): Promise<BackendMessage[]>;
  getDiff(input: GetDiffInput): Promise<BackendDiff[]>;
  respondPermission(input: RespondPermissionInput): Promise<void>;
  cancel(input: CancelWorkerSessionInput): Promise<void>;
  dispose(input: DisposeWorkerSessionInput): Promise<void>;
  health(): Promise<WorkerBackendHealth>;
}

export interface WorkerCapability {
  backend: string;
  supportsStreaming: boolean;
  supportsAsyncPrompt: boolean;
  supportsPermissions: boolean;
  supportsStructuredOutput: boolean;
  supportsFileDiff: boolean;
  supportsToolEvents: boolean;
  supportsSubagents: boolean;
  supportsWorktreeCwd: boolean;
  supportsCancel: boolean;
  supportsResume: boolean;
}

export interface CreateWorkerSessionInput {
  projectDir: string;
  title?: string;
  agentId?: string;
  model?: ModelSelection;
  metadata?: Record<string, string>;
}

export interface WorkerSessionRef {
  backend: "opencode" | string;
  sessionId: string;
}

export interface WorkerPromptInput {
  sessionId: string;
  agentId?: string;
  model?: ModelSelection;
  parts: Array<{ type: "text"; text: string }>;
  system?: string;
  tools?: Record<string, boolean>;
  format?: { type: "json_schema"; schema: object; retryCount?: number };
  noReply?: boolean;
}

export interface WorkerPromptResult {
  messageId?: string;
  content?: unknown;
}

export interface WorkerSubscribeInput {
  sessionId?: string;
}

export interface ListMessagesInput {
  sessionId: string;
  limit?: number;
}

export interface GetDiffInput {
  sessionId: string;
}

export interface BackendDiff {
  path: string;
  patch: string;
  changeType?: "added" | "modified" | "deleted";
}

export interface RespondPermissionInput {
  sessionId: string;
  permissionId: string;
  response: "allow" | "deny";
  remember?: boolean;
}

export interface CancelWorkerSessionInput {
  sessionId: string;
}

export interface DisposeWorkerSessionInput {
  sessionId: string;
}

export interface WorkerBackendHealth {
  ok: boolean;
  backend: string;
  message?: string;
}

export interface BackendMessage {
  id: string;
  role: "user" | "assistant" | "system" | "tool";
  content: unknown;
  createdAt?: string;
}

export type BackendEvent =
  | { type: "backend.session.created"; backend: string; sessionId: string }
  | { type: "backend.message.created"; backend: string; sessionId: string; messageId: string; content?: unknown }
  | { type: "backend.message.delta"; backend: string; sessionId: string; text: string }
  | { type: "backend.tool.started"; backend: string; sessionId: string; toolName: string; input?: unknown }
  | { type: "backend.tool.completed"; backend: string; sessionId: string; toolName: string; result?: unknown }
  | { type: "backend.permission.requested"; backend: string; sessionId: string; permissionId: string; toolName: string; action: string; input: unknown; suggestedPatterns?: string[] }
  | { type: "artifact.manifest"; backend: string; sessionId: string; manifest: unknown }
  | { type: "backend.session.completed"; backend: string; sessionId: string }
  | { type: "backend.error"; backend: string; sessionId?: string; error: string };
