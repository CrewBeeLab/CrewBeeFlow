export interface ApiRouteSpec {
  method: "GET" | "POST";
  path: string;
  description: string;
}

export const apiRoutes: ApiRouteSpec[] = [
  { method: "GET", path: "/api/health", description: "CrewBeeFlow API health" },
  { method: "POST", path: "/api/flow-runs", description: "Create a FlowRun" },
  { method: "GET", path: "/api/flow-runs", description: "List FlowRuns" },
  { method: "GET", path: "/api/flow-runs/:runId", description: "Get FlowRun detail" },
  { method: "POST", path: "/api/flow-runs/:runId/cancel", description: "Cancel a FlowRun" },
  { method: "GET", path: "/api/flow-runs/:runId/nodes", description: "List node runs" },
  { method: "GET", path: "/api/flow-runs/:runId/events", description: "List run events" },
  { method: "GET", path: "/api/flow-runs/:runId/events/stream", description: "Subscribe to run events over SSE" },
  { method: "GET", path: "/api/flow-runs/:runId/artifacts", description: "List run artifacts" },
  { method: "GET", path: "/api/flow-runs/:runId/artifacts/:artifactRefId", description: "Get an artifact reference" },
  { method: "POST", path: "/api/flow-runs/:runId/nodes/:nodeId/retry", description: "Retry a node" },
  { method: "POST", path: "/api/flow-runs/:runId/gates/:nodeId/decision", description: "Submit a gate decision" },
  { method: "POST", path: "/api/flows/validate", description: "Validate a FlowSpec" },
  { method: "GET", path: "/api/backends", description: "List configured worker backends" },
  { method: "GET", path: "/api/backends/opencode/health", description: "Check OpenCode backend health" }
];
