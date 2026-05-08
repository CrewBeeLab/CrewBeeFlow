# FlowSpec

`FlowSpec` is the versioned, serializable, runner-neutral definition of a CrewBeeFlow DAG. The MVP schema version is `crewbee.flow.v1`.

Core concepts:

- `FlowSpec`: flow identity, defaults, nodes, edges, policies, metadata.
- `NodeSpec`: agent, gate, artifact_check, verification, join, branch, noop.
- `EdgeSpec`: dependency edge with success/failure/always semantics.
- `ArtifactContract`: typed node output contract.
- `GateNodeSpec`: human approval, reviewer verdict, artifact validation, verification result, policy check.
