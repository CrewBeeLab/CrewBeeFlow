import type { ArtifactId } from "./identifiers.ts";

export interface VerificationNodeSpec {
  commands: VerificationCommand[];
  workingDirectory?: "project_root" | "artifact_workspace";
  outputArtifactId: ArtifactId;
  failNodeOnFailure?: boolean;
}

export interface VerificationCommand {
  id: string;
  command: string;
  timeoutSec?: number;
  expectedExitCode?: number;
}
