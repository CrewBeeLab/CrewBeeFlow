# CLI

The `crewbeeflow` CLI is a headless control surface.

v0.1 target commands:

```text
validate, run, status, inspect, events, artifacts, cancel, doctor
```

Primary example:

```bash
crewbeeflow run examples/flows/review-backed-coding-flow-lite.yaml --project /path/to/repo --task "Fix validation issue" --backend mock
```

Commands should default to human-readable output and support JSON for automation. API/SDK are later phases; CLI is the first control surface.
