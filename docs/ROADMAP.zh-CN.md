# Roadmap

英文版本：[ROADMAP.md](./ROADMAP.md)。

## 里程碑

- M0：工程初始化与核心契约。
- M1：StateStore、ArtifactStore、Sandbox。
- M2：OpenCodeWorkerBackend。
- M3：LocalRunner alpha。
- M4：Gate 与 verification MVP。
- M5：CLI、API、SDK。
- M6：reconciliation 与 hardening。

## 当前状态

- M0 基本完成为 scaffold：workspace layout、核心 packages、public docs、WorkerCapability/FlowBridge/root contracts、example flows、validation tests 已存在。
- M1 部分完成：`LocalArtifactStore` 与 `InMemoryStateStore` 已实现并测试；git worktree sandbox 仍只是 ref builder，尚未执行 `git worktree` 命令。
- M2 是边界 stub：`OpenCodeWorkerBackend` 暴露 WorkerBackend shape，但尚未调用 OpenCode HTTP APIs。
- M3 是骨架：LocalRunner 校验 FlowSpec 并返回 created handle，但不执行 DAG nodes。
- M4-M6 目前主要是 contract/scaffold/documentation。

## 推荐下一步

下一步低风险 MVP slice：让 `LocalRunner` 通过 `StateStore`、`ArtifactStore`、`SandboxManager` 和 `FakeWorkerBackend` 在测试中执行一个单 agent node attempt。这样可以先跑通本地 flow，不依赖 OpenCode HTTP 集成。

之后的旗舰证据 slice：为 `review-backed-coding-flow.v0.3.json` 增加 LocalRunner 测试，证明 plan 节点能解锁三节点 parallel discovery wave，且 `join_findings` 会等待所有必需 findings。
