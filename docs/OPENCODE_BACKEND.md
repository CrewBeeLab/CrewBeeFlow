# OpenCode Backend

`OpenCodeWorkerBackend` adapts OpenCode Server into the generic `WorkerBackend` contract.

Required v0 surface:

- create session
- prompt or promptAsync
- event subscription
- message listing
- artifact manifest extraction from backend messages/events
- cancel / dispose

Diff fetching, permission-center integration, full transcript sync, and multi-session attach are later prototype hardening tasks.

CrewBeeFlow does not automate OpenCode TUI or scrape shells; it is designed around OpenCode server APIs.
