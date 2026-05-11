# FlowSpec v0

`FlowSpec` is the runner-neutral v0 contract for the Flow Kernel. The active schema version is `crewbee.flow.v0`.

Chinese version: [FLOW_SPEC.zh-CN.md](./FLOW_SPEC.zh-CN.md).

## Minimal contract

```ts
interface FlowSpec {
  schemaVersion: "crewbee.flow.v0";
  flowId: string;
  version: string;
  title: string;
  description?: string;
  defaults?: FlowDefaults;
  inputSchema?: JsonSchema;
  nodes: NodeSpec[];
  edges?: EdgeSpec[];
  policies?: FlowPolicy[];
  metadata?: Record<string, unknown>;
}

interface FlowDefaults {
  backend?: "mock" | "opencode";
  workspaceMode?: "shared_workspace" | "git_worktree";
  maxParallel?: number;
  maxFixAttempts?: number;
  artifactRoot?: string;
  timeoutSec?: number;
}

interface NodeSpec {
  id: string;
  kind: "agent" | "verification" | "join" | "gate" | "finalize";
  title: string;
  description?: string;
  dependsOn?: string[];
  when?: string;
  agent?: AgentNodeSpec;
  verification?: VerificationNodeSpec;
  join?: JoinNodeSpec;
  gate?: GateNodeSpec;
  inputs?: ArtifactInputRef[];
  outputs?: ArtifactContract[];
  policy?: NodePolicy;
  metadata?: Record<string, unknown>;
}

interface AgentNodeSpec {
  backend?: "mock" | "opencode";
  agentId: string;
  prompt: PromptSpec;
  workspaceMode?: "shared_workspace" | "git_worktree";
  writePolicy?: "read_only" | "write_allowed";
  requireArtifactManifest?: boolean;
  collectDiff?: boolean;
}

interface PromptSpec {
  type: "inline" | "template_ref";
  text?: string;
  templateId?: string;
  variables?: Record<string, string>;
}

interface ArtifactContract {
  id: string;
  type: string;
  title: string;
  required?: boolean;
  mediaType: "application/json" | "text/markdown" | "text/plain" | "text/x-diff";
  schemaRef?: string;
  path?: string;
  maxSizeBytes?: number;
}

interface ArtifactInputRef {
  artifactId: string;
  fromNodeId?: string;
  required?: boolean;
  alias?: string;
}
```

`edges` remain as a compatibility field in code, but v0.1 canonical flows should use `dependsOn` plus `when` only.

## Kernel node vocabulary

- `agent`: plan, read-only discovery/risk checks, implementation, or fix-loop work. Defined via `AgentNodeSpec` with `agentId`, `writePolicy`, and `prompt`.
- `verification`: command/evidence collection that produces `VerificationArtifact`. Defined via `VerificationNodeSpec` with commands and `outputArtifactId`.
- `join`: system join after the two-node parallel wave; v0.1 uses it as an explicit fan-in point before implementation. Defined via `JoinNodeSpec`.
- `gate`: v0.1 review verdict gate; it consumes validated artifacts and produces `ReviewVerdictArtifact`. Defined via `GateNodeSpec` with `reviewArtifactId`, `passVerdict`, `rejectVerdict`.
- `finalize`: final report generation; it cannot run without patch, verification, and review verdict artifacts.

## Artifact rules

v0.1 uses artifact type names directly: `PlanArtifact`, `DiscoveryArtifact`, `RiskCheckArtifact`, `PatchArtifact`, `VerificationArtifact`, `ReviewVerdictArtifact`, and `FinalReportArtifact`.

Node outputs declare full `ArtifactContract` objects with `id`, `type`, `title`, `mediaType`, `schemaRef`, and `required`. Node inputs declare `ArtifactInputRef` objects with `artifactId` and `required`.

Validation currently checks schema version, duplicate node IDs, required agent.agentId for agent/finalize nodes, gate/verification sub-specs, missing dependencies, dependency cycles, duplicate outputs within one node, `inputs` references to upstream outputs, and gate-required artifact references. Runtime payload schema validation belongs to the artifact manifest pipeline.

## Canonical v0.1 flow

`examples/flows/review-backed-coding-flow-lite.yaml` is the active flagship flow; `review-backed-coding-flow-lite.flow.json` is the current test mirror:

```text
plan
  → parallel: discover_codebase + risk_check
  → join_findings
  → implement
  → verify
  → review_gate
  → OKAY: finalize
  → REJECT: implement_fix
  → INSUFFICIENT_MATERIALS: verify
```

This replaces the older broad v0.3 fixture with a two-node parallel wave and the two required gates: `ArtifactRequiredGate` and `ReviewVerdictGate`.
