# CrewBee Flow

CrewBee Flow 是 CrewBee Agent Teams 的 headless orchestration and governance layer。MVP 以 OpenCode 为首个 worker host：OpenCode 负责 agent session 执行，CrewBee Flow 负责图状态、依赖、artifacts、gates 与恢复语义。

## 仓库结构

```text
apps/
  cli/       crewbeeflow 命令入口脚手架
  api/       headless HTTP API 与 run event bridge 脚手架
  worker/    local runner host 脚手架
packages/
  flow-spec/        FlowSpec、NodeSpec、DAG validation、ready set
  contracts/        run events、artifacts、WorkerBackend contracts
  runner-local/     MVP LocalRunner 状态机骨架
  backend-opencode/ OpenCode WorkerBackend 适配边界
  artifact-store/   ArtifactStore contract 与 LocalArtifactStore
  sandbox/          git worktree sandbox 边界
  state-store/      StateStore contract 与 InMemoryStateStore
  policy/           permission 与 effective node policy contract
  observability/    logging 与 trace context helpers
  sdk/              TypeScript client 边界
  testkit/          fake backends 与 fixtures
docs/
  ARCHITECTURE.md / ARCHITECTURE.zh-CN.md
  MVP_IMPLEMENTATION.md / MVP_IMPLEMENTATION.zh-CN.md
```

## 当前 MVP 状态

- 已有 FlowSpec / WorkerBackend / Artifact / RunEvent 等核心契约。
- 已实现 FlowSpec validation、ready-set 计算、上游 artifact 引用校验。
- 已实现 `LocalArtifactStore`，用于本地文件 artifact 存储。
- 已实现 `InMemoryStateStore`，用于本地/测试状态存储。
- LocalRunner、OpenCode backend、CLI/API/SDK 仍处于骨架阶段。

## 常用检查

```bash
npm run diagnostics
npm test
npm run build
```

注意：当前 `npm run build` 是轻量 build-check，不是完整 TypeScript 编译。
