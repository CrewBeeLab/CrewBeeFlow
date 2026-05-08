# LocalRunner

LocalRunner is the MVP single-process runner. It validates `FlowSpec`, creates a FlowRun, computes ready nodes, dispatches node attempts, writes run events, evaluates gates, and supports best-effort reconciliation.

It is useful for local development and early production validation, but it is not a Temporal-grade durable replay engine.
