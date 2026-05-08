# Artifacts

CrewBeeFlow is artifact-first: downstream nodes consume typed artifacts instead of upstream chat transcripts.

Chinese version: [ARTIFACTS.zh-CN.md](./ARTIFACTS.zh-CN.md).

MVP artifacts include JSON manifests, diffs, verification reports, review verdicts, and final handoff documents. Large payloads belong in blob storage; PostgreSQL stores refs, hashes, sizes, metadata, and schema refs.

`LocalArtifactStore` is the MVP filesystem blob-store implementation. It writes payloads under the `LocalArtifactPath` layout rooted in the configured artifact directory, computes sha256 and size metadata, returns `ArtifactRef` records, and supports list/get/delete for local runner and testkit integration. Durable artifact indexing remains the StateStore's responsibility; the local store's in-process list is a runtime convenience.

Implemented API surface:

- `ArtifactStore.put(input)`: serializes `Uint8Array`, string, or object payloads; writes a file; computes sha256 and byte size; returns an `ArtifactRef`.
- `ArtifactStore.get(ref)`: reads a root-confined file URI from an `ArtifactRef`.
- `ArtifactStore.list(input)`: lists refs remembered by the current process, filtered by run and optional node.
- `ArtifactStore.delete(ref)`: validates the file URI is inside the store root, removes the in-process ref, and deletes the file if present.

`LocalArtifactStore` is not a durable artifact index. Reconstructing refs after process restart is the responsibility of the durable StateStore.

## Validation boundary

FlowSpec validation checks that artifact inputs and gate-required artifacts refer to declared upstream outputs and that output artifact IDs are unambiguous. Runtime artifact validation then checks actual payload presence, media type, size, hash, optional schema, and retention policy before a node can complete.

## Canonical artifact types

- `application/vnd.crewbee.artifact-manifest+json`
- `application/json` typed manifests
- `text/x-diff`
- `application/vnd.crewbee.test-report+json`
- `application/vnd.crewbee.review-verdict+json`
- `text/markdown` final handoff

## Local path safety

`createLocalArtifactPath` URL-encodes run id, node id, attempt, and artifact id as path segments. `assertPathInsideRoot` rejects forged refs whose file URI escapes the configured artifact root. This keeps local blob operations root-confined even though ids are currently string aliases.
