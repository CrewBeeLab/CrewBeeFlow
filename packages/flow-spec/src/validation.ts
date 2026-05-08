import type { FlowSpec } from "./flow-spec.ts";

export interface FlowSpecValidationResult {
  ok: boolean;
  errors: string[];
}

export function validateFlowSpec(spec: FlowSpec): FlowSpecValidationResult {
  const errors: string[] = [];
  if (spec.schemaVersion !== "crewbee.flow.v1") errors.push("FlowSpec schemaVersion must be crewbee.flow.v1");
  const nodeIds = new Set<string>();
  for (const node of spec.nodes) {
    if (nodeIds.has(node.id)) errors.push(`Duplicate node id: ${node.id}`);
    nodeIds.add(node.id);
    if (node.kind === "agent" && !node.agent) errors.push(`Agent node ${node.id} must define agent`);
    if (node.kind === "gate" && !node.gate) errors.push(`Gate node ${node.id} must define gate`);
    if (node.kind === "verification" && !node.verification) errors.push(`Verification node ${node.id} must define verification`);
  }
  for (const edge of spec.edges) {
    if (!nodeIds.has(edge.from)) errors.push(`Edge references missing from node: ${edge.from}`);
    if (!nodeIds.has(edge.to)) errors.push(`Edge references missing to node: ${edge.to}`);
  }
  for (const node of spec.nodes) {
    for (const dependency of node.dependsOn ?? []) {
      if (!nodeIds.has(dependency)) errors.push(`Node ${node.id} depends on missing node: ${dependency}`);
    }
  }
  errors.push(...detectCycles(spec));
  return { ok: errors.length === 0, errors };
}

export const validateDag = validateFlowSpec;

function detectCycles(spec: FlowSpec): string[] {
  const errors: string[] = [];
  const dependencyGraph = new Map<string, string[]>();
  for (const node of spec.nodes) dependencyGraph.set(node.id, [...(node.dependsOn ?? [])]);
  const visiting = new Set<string>();
  const visited = new Set<string>();

  const visit = (nodeId: string): void => {
    if (visited.has(nodeId)) return;
    if (visiting.has(nodeId)) {
      errors.push(`Cycle detected at node: ${nodeId}`);
      return;
    }
    visiting.add(nodeId);
    for (const dependency of dependencyGraph.get(nodeId) ?? []) visit(dependency);
    visiting.delete(nodeId);
    visited.add(nodeId);
  };

  for (const node of spec.nodes) visit(node.id);
  return errors;
}
