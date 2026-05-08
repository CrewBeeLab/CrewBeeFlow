import type { ArtifactId, FlowRunId, NodeId } from "../../flow-spec/src/index.ts";

export interface ArtifactRef {
  id: string;
  artifactId: ArtifactId;
  runId: FlowRunId;
  nodeId: NodeId;
  attempt: number;
  title?: string;
  mediaType: string;
  uri: string;
  sha256: string;
  sizeBytes: number;
  schemaRef?: string;
  createdAt: string;
  metadata?: Record<string, unknown>;
}

export interface ArtifactManifestV1 {
  version: "crewbee.artifact-manifest.v1";
  runId: string;
  nodeId: string;
  attempt: number;
  summary: string;
  artifacts: Array<{
    artifactId: string;
    title: string;
    mediaType: string;
    path?: string;
    inline?: unknown;
    schemaRef?: string;
    sha256?: string;
  }>;
  changedFiles?: Array<{
    path: string;
    changeType: "added" | "modified" | "deleted";
    summary?: string;
  }>;
  verification?: Array<{
    kind: "diagnostics" | "test" | "typecheck" | "build" | "manual";
    command?: string;
    status: "passed" | "failed" | "not_run" | "not_applicable";
    evidenceArtifactId?: string;
    notes?: string;
  }>;
  risks?: Array<{
    severity: "low" | "medium" | "high";
    description: string;
    mitigation?: string;
  }>;
}
