# WorkerBackend

`WorkerBackend` is the harness-neutral execution contract for CrewBeeFlow nodes. v0.1 is OpenCode-first, not OpenCode-only.

## v0.1 scope

Required backends:

- `MockWorkerBackend`: deterministic tests, golden runs, missing-artifact simulation, review reject simulation, worker failure simulation.
- `OpenCodeWorkerBackend` prototype: create session, prompt/promptAsync, subscribe events, list messages, cancel, dispose, and artifact manifest extraction path.

Deferred:

- second production harness adapter;
- full capability matrix UI;
- OpenCode server lifecycle manager;
- complete permission center integration beyond normalized permission events.

## Contract principles

- Flow owns run state; workers own node execution.
- Worker session completed does not mean node completed.
- Node completion requires artifact manifest collection and validation.
- Backend events must be normalized before they become `RunEventEnvelope` records.
- Interface names must remain generic: `WorkerBackend`, `WorkerSessionRef`, `WorkerPromptInput`, `BackendEvent`, `WorkerCapability`.

## Current implementation status

The repository currently has `packages/worker-mock` as a compatibility entrypoint over `FakeWorkerBackend`, plus `packages/backend-opencode` as a typed OpenCode prototype boundary. Real OpenCode HTTP calls and golden-run scripting are later slices.
