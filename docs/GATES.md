# Gates

Gates are runtime contracts, not prompt suggestions.

## v0.1 gate scope

Only two gates are in scope:

- `ArtifactRequiredGate`: a downstream node cannot run until all `require` artifacts are present and valid.
- `ReviewVerdictGate`: `OKAY` allows finalize, `REJECT` routes to `implement_fix`, and `INSUFFICIENT_MATERIALS` routes back to `verify`.

Budget, merge, security, human approval, permission, cost, and broad policy gates are explicitly deferred.

## Current framework slice

`packages/gate-engine` contains a deterministic review verdict evaluator over validated `ReviewVerdictArtifact` material. The runner must evaluate gates from artifacts and manifests, never from raw chat transcript claims.
