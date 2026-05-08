# Artifacts

CrewBeeFlow is artifact-first: downstream nodes consume typed artifacts instead of upstream chat transcripts.

MVP artifacts include JSON manifests, diffs, verification reports, review verdicts, and final handoff documents. Large payloads belong in blob storage; PostgreSQL stores refs, hashes, sizes, metadata, and schema refs.
