import type { ArtifactId } from "./identifiers.ts";
import type { JsonLogicExpression } from "./schema-types.ts";

export type GateKind = "human_approval" | "reviewer_verdict" | "artifact_validation" | "verification_result" | "policy_check";

export interface GateNodeSpec {
  kind: GateKind;
  requiredArtifacts?: ArtifactId[];
  requiredApprovals?: number;
  approvers?: Array<{ type: "user" | "role" | "external"; id: string }>;
  requiredReviewerVerdict?: "OKAY" | "NO_BLOCKERS" | "PASS";
  blockOnFailure?: boolean;
  onReject?: string;
  onInsufficient?: string;
  timeoutSec?: number;
  autoDecision?: { enabled: boolean; condition: JsonLogicExpression };
}
