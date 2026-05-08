# Test Plan

Test layers:

- unit: FlowSpec validation, DAG cycle detection, ready set, policy, artifacts
- integration: LocalRunner + fake backend, artifact store, sandbox, API
- E2E: fake OpenCode server and review-backed coding flow
- contract: every WorkerBackend must satisfy health/createSession/promptAsync/subscribe/listMessages/getDiff/permission/cancel/dispose
