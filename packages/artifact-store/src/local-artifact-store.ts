import { createHash } from "node:crypto";
import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import type { ArtifactRef } from "../../contracts/src/index.ts";
import type { ArtifactStore, ListArtifactsInput, PutArtifactInput } from "./artifact-store.ts";
import { assertPathInsideRoot, createLocalArtifactPath } from "./local-artifact-layout.ts";

export interface LocalArtifactStoreOptions {
  rootDir: string;
}

export class LocalArtifactStore implements ArtifactStore {
  private readonly refs = new Map<string, ArtifactRef>();
  private readonly rootDir: string;

  constructor(options: LocalArtifactStoreOptions) {
    this.rootDir = resolve(options.rootDir);
  }

  async put(input: PutArtifactInput): Promise<ArtifactRef> {
    const payload = serializeArtifactPayload(input.payload);
    const sha256 = createHash("sha256").update(payload).digest("hex");
    const artifactPath = createLocalArtifactPath({ ...input, rootDir: this.rootDir });
    await mkdir(artifactPath.directoryPath, { recursive: true });
    await writeFile(artifactPath.absolutePath, payload);

    const ref: ArtifactRef = {
      id: createArtifactRefId(input),
      artifactId: input.artifactId,
      runId: input.runId,
      nodeId: input.nodeId,
      attempt: input.attempt,
      mediaType: input.mediaType,
      uri: pathToFileURL(artifactPath.absolutePath).toString(),
      sha256,
      sizeBytes: payload.byteLength,
      createdAt: new Date().toISOString(),
      ...(input.title === undefined ? {} : { title: input.title }),
      ...(input.schemaRef === undefined ? {} : { schemaRef: input.schemaRef }),
      ...(input.metadata === undefined ? {} : { metadata: input.metadata })
    };
    this.refs.set(ref.id, ref);
    return ref;
  }

  async get(ref: ArtifactRef): Promise<Uint8Array> {
    const artifactPath = fileURLToPath(ref.uri);
    assertPathInsideRoot(this.rootDir, artifactPath);
    return readFile(artifactPath);
  }

  async list(input: ListArtifactsInput): Promise<ArtifactRef[]> {
    return [...this.refs.values()].filter((ref) => ref.runId === input.runId && (!input.nodeId || ref.nodeId === input.nodeId));
  }

  async delete(ref: ArtifactRef): Promise<void> {
    const artifactPath = fileURLToPath(ref.uri);
    assertPathInsideRoot(this.rootDir, artifactPath);
    this.refs.delete(ref.id);
    await rm(artifactPath, { force: true });
  }
}

export function createArtifactRefId(input: Pick<PutArtifactInput, "runId" | "nodeId" | "attempt" | "artifactId">): string {
  return `${input.runId}:${input.nodeId}:${input.attempt}:${input.artifactId}`;
}

export const artifactRefKey = createArtifactRefId;

function serializeArtifactPayload(payload: PutArtifactInput["payload"]): Buffer {
  if (payload instanceof Uint8Array) return Buffer.from(payload);
  if (typeof payload === "string") return Buffer.from(payload, "utf8");
  return Buffer.from(JSON.stringify(payload), "utf8");
}
