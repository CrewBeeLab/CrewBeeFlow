# Artifacts

英文版本：[ARTIFACTS.md](./ARTIFACTS.md)。

CrewBeeFlow 采用 artifact-first 原则：下游节点优先消费 typed artifacts，而不是上游自然语言 transcript。

MVP artifacts 包括 JSON manifests、diffs、verification reports、review verdicts 和 final handoff documents。大 payload 应进入 blob store；PostgreSQL 只保存 refs、hashes、sizes、metadata 和 schema refs。

## 当前 LocalArtifactStore

`LocalArtifactStore` 是 MVP 本地文件 blob-store 实现。它：

- 使用 `LocalArtifactPath` 在配置的 artifact root 下生成安全路径；
- 支持 `put/get/list/delete`；
- 对 payload 计算 sha256 与 byte size；
- 返回 `ArtifactRef`；
- 对 `get/delete` 的 file URI 做 root confinement 校验；
- 只在当前进程内维护 list index。

持久 artifact indexing 是 StateStore 的责任；LocalArtifactStore 重启后不会自动重建 refs。

## Validation boundary

FlowSpec validation 会检查 artifact inputs 和 gate-required artifacts 是否引用上游已声明输出，并拒绝歧义 output artifact id。

运行时 artifact validation 以后还需要检查实际 payload 是否存在、media type、size、hash、optional schema 与 retention policy。

## Canonical artifact types

- `application/vnd.crewbee.artifact-manifest+json`
- `application/json` typed manifests
- `text/x-diff`
- `application/vnd.crewbee.test-report+json`
- `application/vnd.crewbee.review-verdict+json`
- `text/markdown` final handoff

## 本地路径安全

`createLocalArtifactPath` 会把 run id、node id、attempt、artifact id URL-encode 成路径段。`assertPathInsideRoot` 会拒绝 forged refs 中逃逸 artifact root 的 file URI。
