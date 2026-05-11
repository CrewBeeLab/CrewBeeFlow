# Artifacts

英文版本：[ARTIFACTS.md](./ARTIFACTS.md)。

CrewBeeFlow 采用 artifact-first 原则：下游节点优先消费 typed artifacts，而不是上游自然语言 transcript。

v0.1 artifacts 刻意保持很小：`PlanArtifact`、`DiscoveryArtifact`、`RiskCheckArtifact`、`PatchArtifact`、`VerificationArtifact`、`ReviewVerdictArtifact`、`FinalReportArtifact`。Agent nodes 必须使用 `crewbee.artifact-manifest.v0` 输出 `ArtifactManifest` 文件。完整 provenance、promotion lifecycle、加密、成本与审计系统全部后置。

## 当前 LocalArtifactStore

`LocalArtifactStore` 是 MVP 本地文件 blob-store 实现。它：

- 使用 `LocalArtifactPath` 在配置的 artifact root 下生成安全路径；
- 支持 `put/get/list/delete`；
- 对 payload 计算 sha256 与 byte size；
- 返回 `ArtifactRef`；
- 对 `get/delete` 的 file URI 做 root confinement 校验；
- 只在当前进程内维护 list index。

持久 artifact indexing 是 StateStore 的责任；LocalArtifactStore 重启后不会自动重建 refs。

## Artifact manifest v0

每个 completed node 应写入 `.crewbee-flow/runs/<runId>/nodes/<nodeId>/attempt-<n>/artifact-manifest.json`，包含 `schemaVersion: "crewbee.artifact-manifest.v0"`、item `artifactId`、`type`、`mediaType`、`path`、可选 `summary` 与可选 `schemaRef`。

## Validation boundary

FlowSpec validation 会检查 `require` 与 gate-required artifacts 是否引用上游已声明 outputs。

运行时 artifact validation 后续检查实际 manifest 是否存在与 schema 是否有效，再允许下游节点运行。

## Canonical artifact media types

- `application/vnd.crewbee.artifact-manifest+json`
- `application/json` typed manifests
- `text/x-diff`
- `application/vnd.crewbee.test-report+json`
- `application/vnd.crewbee.review-verdict+json`
- `text/markdown` final handoff

## 本地路径安全

`createLocalArtifactPath` 会把 run id、node id、attempt、artifact id URL-encode 成路径段。`assertPathInsideRoot` 会拒绝 forged refs 中逃逸 artifact root 的 file URI。
