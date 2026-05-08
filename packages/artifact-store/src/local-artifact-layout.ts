import { isAbsolute, join, relative, resolve } from "node:path";
import type { PutArtifactInput } from "./artifact-store.ts";

export interface LocalArtifactPathInput extends Pick<PutArtifactInput, "runId" | "nodeId" | "attempt" | "artifactId"> {
  rootDir: string;
}

export interface LocalArtifactPath {
  absolutePath: string;
  directoryPath: string;
}

export function createLocalArtifactPath(input: LocalArtifactPathInput): LocalArtifactPath {
  const resolvedRootDir = resolve(input.rootDir);
  const runSegment = encodeArtifactPathSegment(input.runId);
  const nodeSegment = encodeArtifactPathSegment(input.nodeId);
  const attemptSegment = encodeArtifactPathSegment(String(input.attempt));
  const artifactSegment = encodeArtifactPathSegment(input.artifactId);
  const directoryPath = join(resolvedRootDir, runSegment, nodeSegment, attemptSegment);
  const absolutePath = join(directoryPath, artifactSegment);
  assertPathInsideRoot(resolvedRootDir, absolutePath);
  return { absolutePath, directoryPath };
}

export function assertPathInsideRoot(rootDir: string, targetPath: string): void {
  const resolvedRoot = resolve(rootDir);
  const resolvedTarget = resolve(targetPath);
  const pathFromRoot = relative(resolvedRoot, resolvedTarget);
  if (pathFromRoot.startsWith("..") || isAbsolute(pathFromRoot)) {
    throw new Error("Artifact path escapes local store root");
  }
}

function encodeArtifactPathSegment(value: string): string {
  if (value.length === 0) throw new Error("Artifact path segment cannot be empty");
  const encoded = encodeURIComponent(value);
  if (encoded === ".") return "%2E";
  if (encoded === "..") return "%2E%2E";
  return encoded;
}
