import type { ArtifactId, NodeId } from "./identifiers.ts";
import type { JsonSchemaRef } from "./schema-types.ts";

export interface ArtifactContract {
  id: ArtifactId;
  title: string;
  mediaType:
    | "application/json"
    | "text/markdown"
    | "text/plain"
    | "text/x-diff"
    | "application/vnd.crewbee.artifact-manifest+json"
    | "application/vnd.crewbee.review-verdict+json"
    | "application/vnd.crewbee.test-report+json";
  schema?: JsonSchemaRef;
  required?: boolean;
  pathGlobs?: string[];
  maxSizeBytes?: number;
  visibility?: "internal" | "user_visible" | "debug";
  retention?: {
    keepOnSuccess?: boolean;
    keepOnFailure?: boolean;
    ttlDays?: number;
  };
}

export interface ArtifactInputRef {
  artifactId: ArtifactId;
  fromNodeId?: NodeId;
  required?: boolean;
  alias?: string;
}
