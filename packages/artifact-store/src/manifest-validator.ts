import type { ArtifactManifest } from "../../contracts/src/index.ts";

export interface ArtifactManifestValidationResult {
  ok: boolean;
  errors: string[];
}

export function validateArtifactManifest(input: unknown): ArtifactManifestValidationResult {
  const errors: string[] = [];
  if (!isRecord(input)) return { ok: false, errors: ["ArtifactManifest must be an object"] };
  if (input.schemaVersion !== "crewbee.artifact-manifest.v0") errors.push("ArtifactManifest schemaVersion must be crewbee.artifact-manifest.v0");
  if (typeof input.runId !== "string" || input.runId.length === 0) errors.push("ArtifactManifest runId must be a non-empty string");
  if (typeof input.nodeId !== "string" || input.nodeId.length === 0) errors.push("ArtifactManifest nodeId must be a non-empty string");
  if (typeof input.attempt !== "number" || !Number.isInteger(input.attempt) || input.attempt < 1) errors.push("ArtifactManifest attempt must be a positive integer");
  if (!Array.isArray(input.artifacts)) {
    errors.push("ArtifactManifest artifacts must be an array");
  } else {
    input.artifacts.forEach((item, index) => {
      if (!isRecord(item)) {
        errors.push(`ArtifactManifest artifacts[${index}] must be an object`);
        return;
      }
      for (const field of ["artifactId", "type", "mediaType", "path"]) {
        if (typeof item[field] !== "string" || item[field].length === 0) errors.push(`ArtifactManifest artifacts[${index}].${field} must be a non-empty string`);
      }
      if (item.summary !== undefined && typeof item.summary !== "string") errors.push(`ArtifactManifest artifacts[${index}].summary must be a string when present`);
      if (item.schemaRef !== undefined && typeof item.schemaRef !== "string") errors.push(`ArtifactManifest artifacts[${index}].schemaRef must be a string when present`);
    });
  }
  return { ok: errors.length === 0, errors };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}
