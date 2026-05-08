# HTTP API

CrewBeeFlow API is a headless local/server API and is not bound to any UI.

Core routes:

- `POST /api/flow-runs`
- `GET /api/flow-runs/:runId`
- `GET /api/flow-runs/:runId/events/stream`
- `POST /api/flow-runs/:runId/gates/:nodeId/decision`
- `GET /api/backends/opencode/health`
