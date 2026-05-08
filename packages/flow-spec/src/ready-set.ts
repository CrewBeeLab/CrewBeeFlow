import type { FlowSpec } from "./flow-spec.ts";
import type { NodeRunStatus } from "./run-status.ts";

export function isNodeReady(nodeDependencies: string[] | undefined, nodeStates: Record<string, NodeRunStatus>): boolean {
  return (nodeDependencies ?? []).every((dependencyId) => nodeStates[dependencyId] === "completed");
}

export function getReadyNodeIds(spec: FlowSpec, completedNodeIds: Set<string>, startedNodeIds: Set<string>): string[] {
  return spec.nodes
    .filter((node) => !completedNodeIds.has(node.id) && !startedNodeIds.has(node.id))
    .filter((node) => (node.dependsOn ?? []).every((dependency) => completedNodeIds.has(dependency)))
    .map((node) => node.id);
}
