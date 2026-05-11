import type { ArtifactId, ArtifactRefId, FlowRunId, NodeId } from "../../flow-spec/src/index.ts";

export interface ArtifactRef {
  artifactRefId: ArtifactRefId;
  artifactId: ArtifactId;
  runId: FlowRunId;
  nodeId: NodeId;
  attempt: number;
  type: string;
  mediaType: string;
  uri: string;
  contentHash?: string;
  schemaRef?: string;
  summary?: string;
  createdAt: string;
}

export interface ArtifactManifest {
  schemaVersion: "crewbee.artifact-manifest.v0";
  runId: string;
  nodeId: string;
  attempt: number;
  artifacts: ArtifactManifestItem[];
}

export interface ArtifactManifestItem {
  artifactId: string;
  type: string;
  mediaType: string;
  path: string;
  summary?: string;
  schemaRef?: string;
}
