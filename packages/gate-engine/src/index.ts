import type { ArtifactRef, GateDecision, ReviewVerdictArtifact } from "../../contracts/src/index.ts";
import type { GateNodeSpec, NodeId } from "../../flow-spec/src/index.ts";

export interface EvaluateReviewGateInput {
  gate: GateNodeSpec;
  reviewVerdict: ReviewVerdictArtifact | null;
  evidenceRefs: ArtifactRef[];
}

export function evaluateReviewGate(input: EvaluateReviewGateInput): GateDecision {
  const onReject = readNextNodeId(input.gate, "onReject");
  const onInsufficient = readNextNodeId(input.gate, "onInsufficient");
  if (!input.reviewVerdict) {
    return { verdict: "INSUFFICIENT_MATERIALS", summary: "Missing ReviewVerdictArtifact", missingEvidence: ["review_verdict_artifact"], nextNodeId: onInsufficient };
  }
  if (input.reviewVerdict.verdict === "OKAY") {
    return { verdict: "PASS", summary: input.reviewVerdict.summary, evidenceRefs: input.evidenceRefs };
  }
  if (input.reviewVerdict.verdict === "REJECT") {
    return { verdict: "REJECT", summary: input.reviewVerdict.summary, blockingIssues: input.reviewVerdict.blockingIssues, nextNodeId: onReject };
  }
  return { verdict: "INSUFFICIENT_MATERIALS", summary: input.reviewVerdict.summary, missingEvidence: input.reviewVerdict.missingEvidence ?? [], nextNodeId: onInsufficient };
}

function readNextNodeId(gate: GateNodeSpec, key: "onReject" | "onInsufficient"): NodeId | undefined {
  const metadata = gate as GateNodeSpec & { [K in typeof key]?: NodeId };
  return metadata[key];
}
