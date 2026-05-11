import type { ArtifactRef, GateDecision, ReviewVerdictArtifact } from "../../contracts/src/index.ts";
import type { GateNodeSpec, NodeId } from "../../flow-spec/src/index.ts";

export interface EvaluateArtifactRequiredGateInput {
  runId: string;
  nodeId: string;
  requiredArtifacts: string[];
  artifactRefs: ArtifactRef[];
}

export function evaluateArtifactRequiredGate(input: EvaluateArtifactRequiredGateInput): GateDecision {
  const presentArtifactIds = new Set(input.artifactRefs.map((ref) => ref.artifactId));
  const missingArtifacts = input.requiredArtifacts.filter((artifactId) => !presentArtifactIds.has(artifactId));
  if (missingArtifacts.length > 0) {
    return {
      decision: "INSUFFICIENT_MATERIALS",
      reason: `Missing required artifacts: ${missingArtifacts.join(", ")}`,
      missingArtifacts
    };
  }
  return {
    decision: "PASS",
    reason: "All required artifacts are present"
  };
}

export interface EvaluateReviewGateInput {
  gate: GateNodeSpec;
  runId?: string;
  nodeId?: string;
  reviewVerdict: ReviewVerdictArtifact | null;
  evidenceRefs: ArtifactRef[];
}

export function evaluateReviewGate(input: EvaluateReviewGateInput): GateDecision {
  if (!input.reviewVerdict) {
    return {
      decision: "INSUFFICIENT_MATERIALS",
      reason: "Missing ReviewVerdictArtifact",
      missingArtifacts: ["ReviewVerdictArtifact"]
    };
  }
  if (input.reviewVerdict.verdict === "OKAY") {
    return {
      decision: "PASS",
      reason: input.reviewVerdict.summary
    };
  }
  if (input.reviewVerdict.verdict === "REJECT") {
    return {
      decision: "REJECT",
      reason: input.reviewVerdict.summary
    };
  }
  return {
    decision: "INSUFFICIENT_MATERIALS",
    reason: input.reviewVerdict.summary,
    missingArtifacts: input.reviewVerdict.missingEvidence ?? []
  };
}
