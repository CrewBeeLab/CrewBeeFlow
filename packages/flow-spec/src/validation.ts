import type { FlowSpec } from "./flow-spec.ts";
import { getNodeDependencyIds } from "./ready-set.ts";

export interface FlowSpecValidationResult {
  ok: boolean;
  errors: string[];
}

export function validateFlowSpec(spec: FlowSpec): FlowSpecValidationResult {
  const errors: string[] = [];
  if (spec.schemaVersion !== "crewbee.flow.v1") errors.push("FlowSpec schemaVersion must be crewbee.flow.v1");
  const nodeIds = new Set<string>();
  const producedArtifacts = new Map<string, Set<string>>();
  const artifactProducers = new Map<string, string>();
  for (const node of spec.nodes) {
    if (nodeIds.has(node.id)) errors.push(`Duplicate node id: ${node.id}`);
    nodeIds.add(node.id);
    if (node.kind === "agent" && !node.agent) errors.push(`Agent node ${node.id} must define agent`);
    if (node.kind === "gate" && !node.gate) errors.push(`Gate node ${node.id} must define gate`);
    if (node.kind === "verification" && !node.verification) errors.push(`Verification node ${node.id} must define verification`);
    const outputIds = new Set<string>();
    for (const output of node.outputs ?? []) {
      if (outputIds.has(output.id)) errors.push(`Node ${node.id} declares duplicate output artifact: ${output.id}`);
      if (artifactProducers.has(output.id)) errors.push(`Artifact ${output.id} is produced by multiple nodes: ${artifactProducers.get(output.id)}, ${node.id}`);
      artifactProducers.set(output.id, node.id);
      outputIds.add(output.id);
    }
    producedArtifacts.set(node.id, outputIds);
  }
  for (const edge of spec.edges) {
    if (!nodeIds.has(edge.from)) errors.push(`Edge references missing from node: ${edge.from}`);
    if (!nodeIds.has(edge.to)) errors.push(`Edge references missing to node: ${edge.to}`);
  }
  for (const node of spec.nodes) {
    for (const dependency of node.dependsOn ?? []) {
      if (!nodeIds.has(dependency)) errors.push(`Node ${node.id} depends on missing node: ${dependency}`);
    }
    for (const input of node.inputs ?? []) {
      const upstreamNodeIds = getUpstreamNodeIds(spec, node.id);
      if (input.fromNodeId) {
        if (!nodeIds.has(input.fromNodeId)) errors.push(`Node ${node.id} input ${input.artifactId} references missing fromNodeId: ${input.fromNodeId}`);
        if (nodeIds.has(input.fromNodeId) && !upstreamNodeIds.has(input.fromNodeId)) {
          errors.push(`Node ${node.id} input ${input.artifactId} references non-upstream node: ${input.fromNodeId}`);
        }
        if (nodeIds.has(input.fromNodeId) && !producedArtifacts.get(input.fromNodeId)?.has(input.artifactId)) {
          errors.push(`Node ${node.id} input ${input.artifactId} is not produced by ${input.fromNodeId}`);
        }
      } else if (!isArtifactProducedBy(input.artifactId, upstreamNodeIds, producedArtifacts)) {
        errors.push(`Node ${node.id} input references missing artifact: ${input.artifactId}`);
      }
    }
    for (const artifactId of node.gate?.requiredArtifacts ?? []) {
      if (!isArtifactProducedBy(artifactId, getUpstreamNodeIds(spec, node.id), producedArtifacts)) errors.push(`Gate node ${node.id} requires missing artifact: ${artifactId}`);
    }
  }
  errors.push(...detectCycles(spec));
  return { ok: errors.length === 0, errors };
}

export const validateDag = validateFlowSpec;

function detectCycles(spec: FlowSpec): string[] {
  const errors: string[] = [];
  const dependencyGraph = new Map<string, string[]>();
  for (const node of spec.nodes) dependencyGraph.set(node.id, getNodeDependencyIds(spec, node.id));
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

function isArtifactProducedBy(artifactId: string, nodeIds: Set<string>, producedArtifacts: Map<string, Set<string>>): boolean {
  for (const nodeId of nodeIds) {
    if (producedArtifacts.get(nodeId)?.has(artifactId)) return true;
  }
  return false;
}

function getUpstreamNodeIds(spec: FlowSpec, nodeId: string): Set<string> {
  const upstream = new Set<string>();
  const visit = (currentNodeId: string): void => {
    for (const dependencyId of getNodeDependencyIds(spec, currentNodeId)) {
      if (upstream.has(dependencyId)) continue;
      upstream.add(dependencyId);
      visit(dependencyId);
    }
  };
  visit(nodeId);
  return upstream;
}
