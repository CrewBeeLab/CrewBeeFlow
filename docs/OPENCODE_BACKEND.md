# OpenCode Backend

`OpenCodeWorkerBackend` adapts OpenCode Server into the generic `WorkerBackend` contract.

Required surface:

- health
- create session
- prompt / promptAsync
- event subscription
- message listing
- diff fetching
- permission response
- cancel / dispose

CrewBeeFlow does not automate OpenCode TUI or scrape shells; it is designed around OpenCode server APIs.
