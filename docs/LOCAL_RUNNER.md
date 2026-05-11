# LocalRunner

LocalRunner is the v0.1 single-process Flow Kernel runner. Its target contract is to validate `FlowSpec`, create a FlowRun, compute ready nodes, execute the two-node parallel wave, collect artifact manifests, write run events, and evaluate the two v0.1 gates.

Chinese version: [LOCAL_RUNNER.zh-CN.md](./LOCAL_RUNNER.zh-CN.md).

The previous sentence describes the target Kernel contract. The current implementation is intentionally smaller: `startFlow` validates the FlowSpec, creates persisted run/node records when a StateStore is supplied, emits `flow.started` and initial `node.ready` events, and returns a running handle. `cancelFlow`, `retryNode`, and `submitGateDecision` are no-op placeholders; `reconcile` returns an empty report.

LocalRunner is useful for local development and early production validation, but it is not a Temporal-grade durable replay engine.

## Scheduling contract

Ready-set calculation uses `dependsOn` for the canonical v0.1 path. A node is runnable only when its dependencies are completed and its required artifacts are present. Conditional `when` branches such as `REJECT → implement_fix` are evaluated from validated artifacts, not from raw chat messages.

## Verification and gates

Verification nodes execute declared commands and store captured output as `VerificationArtifact`. Gate nodes are first-class control nodes, but v0.1 only implements ArtifactRequiredGate and ReviewVerdictGate.

This is not fully implemented yet. The current code defines the contracts and example FlowSpec; command execution, artifact collection, and gate execution remain later MVP tasks.
