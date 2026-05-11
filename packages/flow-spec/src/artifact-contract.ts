import type { ArtifactId, NodeId } from "./identifiers.ts";

export interface ArtifactContract {
  id: ArtifactId;
  type: string;
  title: string;
  required?: boolean;
  mediaType: "application/json" | "text/markdown" | "text/plain" | "text/x-diff";
  schemaRef?: string;
  path?: string;
  maxSizeBytes?: number;
}

export interface ArtifactInputRef {
  artifactId: ArtifactId;
  fromNodeId?: NodeId;
  required?: boolean;
  alias?: string;
}
