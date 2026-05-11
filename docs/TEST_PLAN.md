# Test Plan

Test layers:

- unit: FlowSpec v0 validation, DAG cycle detection, ready set, artifact requirement checks, ReviewVerdictGate
- integration: LocalRunner + MockWorkerBackend, artifact store, state store, CLI run/status/inspect/cancel
- golden runs: OKAY, REJECT→fix, missing verification artifact, two-node parallel wave, worker failure
- contract: every WorkerBackend v0 must satisfy createSession/prompt or promptAsync/subscribe/listMessages/cancel/dispose
