import type { ArtifactRef } from "./artifacts.ts";
import type { FlowRunId, GateDecisionId, NodeId } from "../../flow-spec/src/index.ts";

export interface GateDecision {
  decision: "PASS" | "REJECT" | "INSUFFICIENT_MATERIALS" | "CANCELED";
  reason: string;
  missingArtifacts?: string[];
  nextNodeIds?: string[];
}

export interface GateDecisionRecord {
  id: GateDecisionId;
  runId: FlowRunId;
  nodeId: NodeId;
  attempt: number;
  decision: "PASS" | "REJECT" | "INSUFFICIENT_MATERIALS" | "CANCELED";
  reason: string;
  payload?: unknown;
  createdAt: string;
}

export interface ReviewVerdictArtifact {
  verdict: "OKAY" | "REJECT" | "INSUFFICIENT_MATERIALS";
  reviewTarget: "PLAN" | "IMPLEMENTATION" | "COMPLETION";
  summary: string;
  blockingIssues: string[];
  evidenceChecked: string[];
  missingEvidence?: string[];
  riskNotes?: string[];
}
