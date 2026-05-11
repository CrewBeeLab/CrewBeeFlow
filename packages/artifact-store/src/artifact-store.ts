import type { ArtifactId, FlowRunId, NodeId } from "../../flow-spec/src/index.ts";
import type { ArtifactRef } from "../../contracts/src/index.ts";

export interface ArtifactStore {
  put(input: PutArtifactInput): Promise<ArtifactRef>;
  get(ref: ArtifactRef): Promise<Uint8Array>;
  list(input: ListArtifactsInput): Promise<ArtifactRef[]>;
  delete(ref: ArtifactRef): Promise<void>;
}

export interface PutArtifactInput {
  runId: FlowRunId;
  nodeId: NodeId;
  attempt: number;
  artifactId: ArtifactId;
  type: string;
  title?: string;
  mediaType: string;
  payload: Uint8Array | string | object;
  schemaRef?: string;
  metadata?: Record<string, unknown>;
}

export interface ListArtifactsInput {
  runId: FlowRunId;
  nodeId?: NodeId;
}
