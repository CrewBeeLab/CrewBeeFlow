# FlowSpec v0

`FlowSpec` 是 Flow Kernel 的 runner-neutral v0 契约。当前 active schema version 是 `crewbee.flow.v0`。

英文版见 [FLOW_SPEC.md](./FLOW_SPEC.md)。

## 最小契约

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

`edges` 在代码中保留为兼容字段，但 v0.1 canonical flows 应仅使用 `dependsOn` 加 `when`。

## Kernel 节点词汇

- `agent`：plan、只读 discovery/risk checks、implementation 或 fix-loop 工作。通过 `AgentNodeSpec` 定义，含 `agentId`、`writePolicy`、`prompt`。
- `verification`：命令/证据收集，产出 `VerificationArtifact`。通过 `VerificationNodeSpec` 定义，含 commands 和 `outputArtifactId`。
- `join`：两节点 parallel wave 后的系统 join；v0.1 将其用作 implementation 前的显式 fan-in 点。通过 `JoinNodeSpec` 定义。
- `gate`：v0.1 review verdict gate；消费已验证的 artifacts 并产出 `ReviewVerdictArtifact`。通过 `GateNodeSpec` 定义，含 `reviewArtifactId`、`passVerdict`、`rejectVerdict`。
- `finalize`：最终报告生成；没有 patch、verification 和 review verdict artifacts 时不能运行。

## Artifact 规则

v0.1 直接使用 artifact 类型名称：`PlanArtifact`、`DiscoveryArtifact`、`RiskCheckArtifact`、`PatchArtifact`、`VerificationArtifact`、`ReviewVerdictArtifact` 和 `FinalReportArtifact`。

节点输出声明完整的 `ArtifactContract` 对象，含 `id`、`type`、`title`、`mediaType`、`schemaRef` 和 `required`。节点输入声明 `ArtifactInputRef` 对象，含 `artifactId` 和 `required`。

校验当前检查 schema version、重复 node ID、agent/finalize 节点必须有 agent.agentId、gate/verification sub-specs、缺失依赖、依赖循环、单节点内重复输出、`inputs` 对上游输出的引用、以及 gate 必需 artifact 引用。运行时 payload schema 校验属于 artifact manifest pipeline。

## 规范 v0.1 flow

`examples/flows/review-backed-coding-flow-lite.yaml` 是当前活跃的旗舰 flow；`review-backed-coding-flow-lite.flow.json` 是当前测试 mirror：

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

这取代了更早的宽泛 v0.3 fixture，使用两节点 parallel wave 和两个必需 gate：`ArtifactRequiredGate` 与 `ReviewVerdictGate`。
