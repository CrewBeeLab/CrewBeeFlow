# HTTP API

CrewBeeFlow API is a future headless local/server API and is not bound to any UI. It is not a v0.1 Flow Kernel delivery requirement; v0.1 is Library + CLI first.

Deferred core routes:

- `POST /api/flow-runs`
- `GET /api/flow-runs/:runId`
- `GET /api/flow-runs/:runId/events/stream`
- `POST /api/flow-runs/:runId/gates/:nodeId/decision`
- `GET /api/backends/opencode/health`
