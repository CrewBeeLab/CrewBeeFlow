# Artifacts

CrewBeeFlow is artifact-first: downstream nodes consume typed artifacts instead of upstream chat transcripts.

Chinese version: [ARTIFACTS.zh-CN.md](./ARTIFACTS.zh-CN.md).

v0.1 artifacts are intentionally small: `PlanArtifact`, `DiscoveryArtifact`, `RiskCheckArtifact`, `PatchArtifact`, `VerificationArtifact`, `ReviewVerdictArtifact`, and `FinalReportArtifact`. Agent nodes must produce `ArtifactManifest` files using `crewbee.artifact-manifest.v0`. Large provenance, promotion lifecycle, encryption, cost, and audit systems are deferred.

`LocalArtifactStore` is the MVP filesystem blob-store implementation. It writes payloads under the `LocalArtifactPath` layout rooted in the configured artifact directory, computes sha256 and size metadata, returns `ArtifactRef` records, and supports list/get/delete for local runner and testkit integration. Durable artifact indexing remains the StateStore's responsibility; the local store's in-process list is a runtime convenience.

Implemented API surface:

- `ArtifactStore.put(input)`: serializes `Uint8Array`, string, or object payloads; writes a file; computes sha256 and byte size; returns an `ArtifactRef`.
- `ArtifactStore.get(ref)`: reads a root-confined file URI from an `ArtifactRef`.
- `ArtifactStore.list(input)`: lists refs remembered by the current process, filtered by run and optional node.
- `ArtifactStore.delete(ref)`: validates the file URI is inside the store root, removes the in-process ref, and deletes the file if present.

`LocalArtifactStore` is not a durable artifact index. Reconstructing refs after process restart is the responsibility of the durable StateStore.

## Artifact manifest v0

Each completed node should write `.crewbee-flow/runs/<runId>/nodes/<nodeId>/attempt-<n>/artifact-manifest.json` with `schemaVersion: "crewbee.artifact-manifest.v0"`, item `artifactId`, `type`, `mediaType`, `path`, optional `summary`, and optional `schemaRef`.

## Validation boundary

FlowSpec validation checks that `require` and gate-required artifacts refer to declared upstream outputs. Runtime artifact validation then checks actual manifest presence and schema validity before a downstream node can run.

## Canonical artifact media types

- `application/vnd.crewbee.artifact-manifest+json`
- `application/json` typed manifests
- `text/x-diff`
- `application/vnd.crewbee.test-report+json`
- `application/vnd.crewbee.review-verdict+json`
- `text/markdown` final handoff

## Local path safety

`createLocalArtifactPath` URL-encodes run id, node id, attempt, and artifact id as path segments. `assertPathInsideRoot` rejects forged refs whose file URI escapes the configured artifact root. This keeps local blob operations root-confined even though ids are currently string aliases.
