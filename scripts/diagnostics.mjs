import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

const required = [
  "package.json",
  "pnpm-workspace.yaml",
  "tsconfig.base.json",
  "README.md",
  "docs/ARCHITECTURE.md",
  "docs/FLOW_SPEC.md",
  "docs/LOCAL_RUNNER.md",
  "docs/OPENCODE_BACKEND.md",
  "docs/ARTIFACTS.md",
  "docs/GATES.md",
  "docs/SANDBOX.md",
  "docs/STATE_STORE.md",
  "docs/CLI.md",
  "docs/API.md",
  "docs/SECURITY.md",
  "docs/TEST_PLAN.md",
  "docs/ROADMAP.md",
  "packages/contracts/src/index.ts",
  "packages/graph-ir/src/index.ts",
  "packages/flow-spec/src/index.ts",
  "packages/runner-local/src/index.ts",
  "packages/backend-opencode/src/index.ts",
  "packages/worker-mock/src/index.ts",
  "packages/gate-engine/src/index.ts",
  "packages/state-store/src/index.ts",
  "packages/policy/src/index.ts",
  "packages/sdk/src/index.ts",
  "packages/testkit/src/index.ts",
  "packages/sandbox/src/index.ts",
  "apps/cli/src/index.ts",
  "apps/api/src/index.ts",
  "apps/worker/src/index.ts",
  "examples/flows/review-backed-coding-task.flow.json"
];

const forbidden = [
  "apps/flow-api/src/index.ts",
  "apps/studio/src/index.ts",
  "workers/local-runner/src/index.ts",
  "packages/sandbox-manager/src/index.ts"
];

const missing = required.filter((file) => !existsSync(join(process.cwd(), file)));
if (missing.length > 0) {
  console.error(`Missing required files:\n${missing.map((file) => `- ${file}`).join("\n")}`);
  process.exit(1);
}

const presentForbidden = forbidden.filter((file) => existsSync(join(process.cwd(), file)));
if (presentForbidden.length > 0) {
  console.error(`CrewBeeFlow scaffold contains legacy or Studio-coupled paths:\n${presentForbidden.map((file) => `- ${file}`).join("\n")}`);
  process.exit(1);
}

const gitignore = readFileSync(join(process.cwd(), ".gitignore"), "utf8");
if (!gitignore.includes("docs/internal/")) {
  console.error(".gitignore must ignore docs/internal/");
  process.exit(1);
}

console.log("diagnostics: ok");
