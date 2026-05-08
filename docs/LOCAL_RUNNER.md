# LocalRunner

LocalRunner is the MVP single-process runner. It validates `FlowSpec`, creates a FlowRun, computes ready nodes, dispatches node attempts, writes run events, evaluates gates, and supports best-effort reconciliation.

It is useful for local development and early production validation, but it is not a Temporal-grade durable replay engine.

## Scheduling contract

Ready-set calculation uses `dependsOn` plus success/always incoming edges for the MVP completed-only scheduling path. Failure-edge targets are intentionally not scheduled from a completed upstream state; they require later runner state projection that can observe upstream failure. A node is runnable only when its success-path dependencies are completed and policy/concurrency limits allow it. Backend session completion moves an agent node into artifact collection, not directly to `completed`.

## Verification and gates

Verification nodes execute declared commands and store captured output as artifacts. Gate nodes are first-class control nodes: artifact validation, reviewer verdict, human approval, verification result, and policy checks are evaluated by the runner rather than left as prompt text.
