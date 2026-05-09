# Gates

Gates are first-class control nodes, not prompt suggestions.

MVP gate kinds:

- artifact_validation
- reviewer_verdict
- verification_result
- human_approval
- policy_check

Human decisions are submitted through CLI or HTTP API.

## MVP v0.2 gate decision contract

`GateDecision` is a root contract in `packages/contracts` and uses runtime transition language:

- `PASS`: release success-path downstream nodes.
- `REJECT`: block finalize and route to `gate.onReject` when configured.
- `INSUFFICIENT_MATERIALS`: block finalize and route to `gate.onInsufficient` when configured.

`packages/gate-engine` currently implements the first deterministic review-gate evaluator over a validated `ReviewVerdictArtifact`. The runner must evaluate gates only from validated artifacts, not raw chat transcripts.
