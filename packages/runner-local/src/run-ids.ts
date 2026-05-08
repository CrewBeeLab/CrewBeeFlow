export function createRunId(flowId: string): string {
  const safeFlowId = flowId.toLowerCase().replace(/[^a-z0-9-]+/g, "-").replace(/^-|-$/g, "");
  return `${safeFlowId || "flow"}-${Date.now().toString(36)}`;
}
