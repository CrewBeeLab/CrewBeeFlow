import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

test("example review-backed flow has expected DAG shape", () => {
  const spec = JSON.parse(readFileSync(join(process.cwd(), "examples/flows/review-backed-coding-task.flow.json"), "utf8"));
  assert.equal(spec.schemaVersion, "crewbee.flow.v1");
  assert.equal(spec.flowId, "review-backed-coding-task");
  assert.equal(spec.defaults.sandboxProfile, "git-worktree");
  assert.equal(spec.nodes.length, 6);
  assert.deepEqual(spec.nodes.map((node) => node.id), ["explore", "implement", "verify", "review", "review_gate", "finalize"]);
  assert.deepEqual(spec.nodes.find((node) => node.id === "implement").dependsOn, ["explore"]);
  assert.equal(spec.nodes.find((node) => node.id === "review_gate").gate.kind, "reviewer_verdict");
});

test("internal docs directory is ignored", () => {
  const gitignore = readFileSync(join(process.cwd(), ".gitignore"), "utf8");
  assert.match(gitignore, /docs\/internal\//);
});

test("public package indexes remain compatibility re-export boundaries", () => {
  const flowSpecIndex = readFileSync(join(process.cwd(), "packages/flow-spec/src/index.ts"), "utf8");
  const contractsIndex = readFileSync(join(process.cwd(), "packages/contracts/src/index.ts"), "utf8");
  const runnerIndex = readFileSync(join(process.cwd(), "packages/runner-local/src/index.ts"), "utf8");

  assert.match(flowSpecIndex, /export type \* from "\.\/flow-spec\.ts"/);
  assert.match(flowSpecIndex, /export type \* from "\.\/node-spec\.ts"/);
  assert.match(flowSpecIndex, /export type \* from "\.\/artifact-contract\.ts"/);
  assert.match(flowSpecIndex, /export type \* from "\.\/gate-spec\.ts"/);
  assert.match(flowSpecIndex, /export type \* from "\.\/run-status\.ts"/);
  assert.match(flowSpecIndex, /export \{ validateDag, validateFlowSpec \} from "\.\/validation\.ts"/);
  assert.match(contractsIndex, /export type \* from "\.\/worker-backend\.ts"/);
  assert.match(runnerIndex, /export \{ LocalRunner \} from "\.\/local-runner\.ts"/);
});

test("repository scaffold matches CrewBeeFlow MVP engineering plan", () => {
  for (const file of [
    "apps/cli/src/index.ts",
    "apps/api/src/index.ts",
    "apps/worker/src/index.ts",
    "packages/flow-spec/src/index.ts",
    "packages/contracts/src/index.ts",
    "packages/runner-local/src/index.ts",
    "packages/backend-opencode/src/index.ts",
    "packages/artifact-store/src/index.ts",
    "packages/sandbox/src/index.ts",
    "packages/state-store/src/index.ts",
    "packages/policy/src/index.ts",
    "packages/observability/src/index.ts",
    "packages/sdk/src/index.ts",
    "packages/testkit/src/index.ts"
  ]) {
    assert.equal(existsSync(join(process.cwd(), file)), true, `missing ${file}`);
  }

  assert.equal(existsSync(join(process.cwd(), "apps/studio/src/index.ts")), false);
  assert.equal(existsSync(join(process.cwd(), "packages/graph-ir/src/index.ts")), false);
});

test("run event sources are headless CrewBeeFlow clients and subsystems", () => {
  const runEvents = readFileSync(join(process.cwd(), "packages/contracts/src/run-events.ts"), "utf8");
  assert.match(runEvents, /"cli"/);
  assert.match(runEvents, /"api"/);
  assert.match(runEvents, /"local-runner"/);
  assert.match(runEvents, /"sandbox"/);
  assert.doesNotMatch(runEvents, /"studio"/);
});

test("document set matches CrewBeeFlow MVP engineering plan", () => {
  for (const file of ["ARCHITECTURE.md", "FLOW_SPEC.md", "LOCAL_RUNNER.md", "OPENCODE_BACKEND.md", "ARTIFACTS.md", "GATES.md", "SANDBOX.md", "STATE_STORE.md", "CLI.md", "API.md", "SECURITY.md", "TEST_PLAN.md", "ROADMAP.md"]) {
    assert.equal(existsSync(join(process.cwd(), "docs", file)), true, `missing ${file}`);
  }
});
