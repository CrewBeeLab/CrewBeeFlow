import type { FlowSpec } from "./flow-spec.ts";
import type { NodeRunStatus } from "./run-status.ts";

export function isNodeReady(nodeDependencies: string[] | undefined, nodeStates: Record<string, NodeRunStatus>): boolean {
  return (nodeDependencies ?? []).every((dependencyId) => nodeStates[dependencyId] === "completed");
}

export function getReadyNodeIds(spec: FlowSpec, completedNodeIds: Set<string>, startedNodeIds: Set<string>): string[] {
  return spec.nodes
    .filter((node) => !completedNodeIds.has(node.id) && !startedNodeIds.has(node.id))
    .filter((node) => !node.when)
    .filter((node) => getSuccessPathDependencyIds(spec, node.id).every((dependency) => completedNodeIds.has(dependency)))
    .filter((node) => (spec.edges ?? []).every((edge) => edge.to !== node.id || edge.when !== "failure"))
    .map((node) => node.id);
}

export function getNodeDependencyIds(spec: FlowSpec, nodeId: string): string[] {
  const explicitDependencies = spec.nodes.find((node) => node.id === nodeId)?.dependsOn ?? [];
  const edgeDependencies = (spec.edges ?? []).filter((edge) => edge.to === nodeId).map((edge) => edge.from);
  return [...new Set([...explicitDependencies, ...edgeDependencies])];
}

export function getSuccessPathDependencyIds(spec: FlowSpec, nodeId: string): string[] {
  const explicitDependencies = spec.nodes.find((node) => node.id === nodeId)?.dependsOn ?? [];
  const edgeDependencies = (spec.edges ?? []).filter((edge) => edge.to === nodeId && edge.when !== "failure").map((edge) => edge.from);
  return [...new Set([...explicitDependencies, ...edgeDependencies])];
}
