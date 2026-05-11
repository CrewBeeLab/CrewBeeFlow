import type { WorkerSessionId } from "../../flow-spec/src/index.ts";

export interface WorkerBackend {
  name(): string;
  capabilities(): Promise<WorkerCapability>;

  createSession(input: CreateWorkerSessionInput): Promise<WorkerSessionRef>;
  promptAsync(input: WorkerPromptInput): Promise<void>;
  subscribe(input: WorkerSubscribeInput): AsyncIterable<BackendEvent>;
  listMessages(input: WorkerListMessagesInput): Promise<BackendMessage[]>;
  cancel(input: WorkerCancelInput): Promise<void>;
  dispose(input: WorkerDisposeInput): Promise<void>;
}

export interface WorkerCapability {
  backend: string;
  supportsStreaming: boolean;
  supportsAsyncPrompt: boolean;
  supportsPermissions: boolean;
  supportsFileDiff: boolean;
  supportsToolEvents: boolean;
  supportsSubagents: boolean;
  supportsWorktreeCwd: boolean;
  supportsCancel: boolean;
}

export interface CreateWorkerSessionInput {
  projectDir: string;
  title?: string;
  agentId?: string;
  metadata?: Record<string, string>;
}

export interface WorkerSessionRef {
  backend: string;
  sessionId: WorkerSessionId;
}

export interface WorkerPromptInput {
  sessionId: WorkerSessionId;
  agentId?: string;
  parts: Array<{ type: "text"; text: string }>;
  system?: string;
}

export interface WorkerSubscribeInput {
  sessionId?: WorkerSessionId;
}

export interface WorkerListMessagesInput {
  sessionId: WorkerSessionId;
  limit?: number;
}

export interface WorkerCancelInput {
  sessionId: WorkerSessionId;
}

export interface WorkerDisposeInput {
  sessionId: WorkerSessionId;
}

export interface BackendMessage {
  id: string;
  role: "user" | "assistant" | "system" | "tool";
  content: unknown;
  createdAt?: string;
}

export type BackendEvent =
  | { type: "session.created"; sessionId: WorkerSessionId }
  | { type: "message.delta"; text: string }
  | { type: "message.completed"; messageId: string }
  | { type: "tool.started"; tool: string; input?: unknown }
  | { type: "tool.completed"; tool: string; outputSummary?: string }
  | { type: "permission.requested"; request: unknown }
  | { type: "error"; error: unknown };
