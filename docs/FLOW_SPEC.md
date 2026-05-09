# FlowSpec

`FlowSpec` is the versioned, serializable, runner-neutral definition of a CrewBeeFlow DAG. The MVP schema version is `crewbee.flow.v1`.

Chinese version: [FLOW_SPEC.zh-CN.md](./FLOW_SPEC.zh-CN.md).

Core concepts:

- `FlowSpec`: flow identity, defaults, nodes, edges, policies, metadata.
- `NodeSpec`: agent, gate, artifact_check, verification, join, branch, noop.
- `EdgeSpec`: dependency edge with success/failure/always semantics.
- `ArtifactContract`: typed node output contract.
- `GateNodeSpec`: human approval, reviewer verdict, artifact validation, verification result, policy check.

## Runtime-neutral contract

`FlowSpec` is backend-neutral and runner-neutral. Agent nodes may select the MVP backend (`opencode`), but graph semantics, artifact contracts, gate policies, verification nodes, and run events are CrewBeeFlow-owned contracts.

## Dependency rules

Nodes may declare dependencies with `dependsOn`, `edges`, or both. The framework normalizes both forms for DAG validation; the MVP completed-only ready set activates success/always incoming edges and intentionally does not schedule failure-edge targets until runner state projection can observe failed upstream nodes. Cycles and references to missing nodes are invalid.

Implemented helpers:

- `getNodeDependencyIds(spec, nodeId)`: returns the union of explicit `dependsOn` and all incoming edge sources for validation/cycle checks.
- `getSuccessPathDependencyIds(spec, nodeId)`: returns `dependsOn` plus incoming non-failure edges for completed-only scheduling.
- `getReadyNodeIds(spec, completedNodeIds, startedNodeIds)`: returns nodes whose success-path dependencies are completed and that are not already completed/started.

## Artifact rules

Downstream nodes should consume typed artifacts instead of chat transcripts. Validation rejects an input artifact when no upstream node declares a matching output, rejects ambiguous duplicate output artifact IDs, and rejects a gate when its `requiredArtifacts` are not declared by upstream outputs. Required artifact presence and JSON-schema validation are enforced later by the artifact pipeline during node completion.

Current validation covers:

- schema version equality with `crewbee.flow.v1`;
- duplicate node ids;
- required payload section for `agent`, `gate`, and `verification` node kinds;
- edge and `dependsOn` references to missing nodes;
- cycle detection across `dependsOn` and `edges`;
- duplicate output artifact ids, including cross-node ambiguity;
- node inputs and gate required artifacts that do not resolve to upstream outputs.

Current validation does not yet execute JSON Schema validation for artifact payloads; that belongs to the runtime artifact pipeline.

## MVP example

`examples/flows/review-backed-coding-task.flow.json` is the canonical MVP flow: `explore → implement → verify → review → review_gate → finalize`, with implementation diff, verification report, reviewer verdict, and final handoff artifacts.

`examples/flows/review-backed-coding-flow.v0.3.json` is the project-book v0.3 flagship fixture. It adds an explicit `plan` node, a three-node parallel discovery wave (`discover_codebase`, `research_external`, `advisor_check`), `join_findings`, implementation, verification, review verdict gate, failure-edge fix branch, and finalize branch. It is currently a validated fixture, not a fully executable LocalRunner scenario.
