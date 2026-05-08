import type { ArtifactId } from "./identifiers.ts";

export interface VerificationNodeSpec {
  commands: VerificationCommand[];
  workingDirectory?: "sandbox" | "project_root";
  required?: boolean;
  outputArtifactId?: ArtifactId;
  failNodeOnFailure?: boolean;
}

export interface VerificationCommand {
  id: string;
  command: string;
  timeoutSec?: number;
  expectedExitCode?: number;
  captureStdout?: boolean;
  captureStderr?: boolean;
}
