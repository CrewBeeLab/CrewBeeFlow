import type { PutArtifactInput } from "./artifact-store.ts";

export function localArtifactUri(input: Pick<PutArtifactInput, "runId" | "nodeId" | "attempt" | "artifactId">): string {
  return `crewbee-flow://local/${input.runId}/${input.nodeId}/${input.attempt}/${input.artifactId}`;
}
