import type { ArtifactId } from "./identifiers.ts";

export type GateKind = "artifact_required" | "review_verdict";

export interface GateNodeSpec {
  kind: GateKind;
  requiredArtifacts?: ArtifactId[];
  reviewArtifactId?: ArtifactId;
  passVerdict?: "OKAY";
  rejectVerdict?: "REJECT";
  insufficientMaterialsVerdict?: "INSUFFICIENT_MATERIALS";
}
