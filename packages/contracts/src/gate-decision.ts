import type { ArtifactRef } from "./artifacts.ts";
import type { NodeId } from "../../flow-spec/src/index.ts";

export type GateDecision =
  | {
      verdict: "PASS";
      summary: string;
      evidenceRefs: ArtifactRef[];
    }
  | {
      verdict: "REJECT";
      summary: string;
      blockingIssues: string[];
      nextNodeId?: NodeId;
    }
  | {
      verdict: "INSUFFICIENT_MATERIALS";
      summary: string;
      missingEvidence: string[];
      nextNodeId?: NodeId;
    };

export interface ReviewVerdictArtifact {
  verdict: "OKAY" | "REJECT" | "INSUFFICIENT_MATERIALS";
  reviewTarget: "PLAN" | "IMPLEMENTATION" | "COMPLETION";
  summary: string;
  blockingIssues: string[];
  evidenceChecked: string[];
  missingEvidence?: string[];
}
