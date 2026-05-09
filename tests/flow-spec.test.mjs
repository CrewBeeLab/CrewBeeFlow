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

test("FlowSpec framework treats edges as executable dependencies", async () => {
  const { getNodeDependencyIds, getReadyNodeIds } = await import("../packages/flow-spec/src/index.ts");
  const spec = JSON.parse(readFileSync(join(process.cwd(), "examples/flows/review-backed-coding-task.flow.json"), "utf8"));

  assert.deepEqual(getNodeDependencyIds(spec, "review"), ["implement", "verify"]);
  assert.deepEqual(getReadyNodeIds(spec, new Set(["explore"]), new Set(["explore"])), ["implement"]);
  assert.deepEqual(getReadyNodeIds(spec, new Set(["explore", "implement"]), new Set(["explore", "implement"])), ["verify"]);
});

test("FlowSpec validation rejects missing artifact inputs and gate artifacts", async () => {
  const { validateFlowSpec } = await import("../packages/flow-spec/src/index.ts");
  const validSpec = JSON.parse(readFileSync(join(process.cwd(), "examples/flows/review-backed-coding-task.flow.json"), "utf8"));
  assert.equal(validateFlowSpec(validSpec).ok, true);

  const invalidInputSpec = structuredClone(validSpec);
  invalidInputSpec.nodes.find((node) => node.id === "implement").inputs[0].artifactId = "missing_manifest";
  assert.match(validateFlowSpec(invalidInputSpec).errors.join("\n"), /missing artifact: missing_manifest/);

  const invalidGateSpec = structuredClone(validSpec);
  invalidGateSpec.nodes.find((node) => node.id === "review_gate").gate.requiredArtifacts = ["missing_verdict"];
  assert.match(validateFlowSpec(invalidGateSpec).errors.join("\n"), /requires missing artifact: missing_verdict/);

  const downstreamInputSpec = structuredClone(validSpec);
  downstreamInputSpec.nodes.find((node) => node.id === "implement").inputs[0].artifactId = "final_handoff";
  assert.match(validateFlowSpec(downstreamInputSpec).errors.join("\n"), /missing artifact: final_handoff/);

  const duplicateArtifactSpec = structuredClone(validSpec);
  duplicateArtifactSpec.nodes.find((node) => node.id === "explore").outputs[0].id = "implementation_manifest";
  assert.match(validateFlowSpec(duplicateArtifactSpec).errors.join("\n"), /produced by multiple nodes/);
});

test("ready set does not schedule failure-edge nodes from completed-only state", async () => {
  const { getNodeDependencyIds, getReadyNodeIds, getSuccessPathDependencyIds } = await import("../packages/flow-spec/src/index.ts");
  const spec = {
    schemaVersion: "crewbee.flow.v1",
    flowId: "failure-branch",
    version: "v1",
    title: "Failure branch",
    nodes: [
      { id: "build", kind: "verification", title: "Build", verification: { commands: [] } },
      { id: "recover", kind: "noop", title: "Recover" }
    ],
    edges: [{ from: "build", to: "recover", when: "failure" }]
  };

  assert.deepEqual(getNodeDependencyIds(spec, "recover"), ["build"]);
  assert.deepEqual(getSuccessPathDependencyIds(spec, "recover"), []);
  assert.deepEqual(getReadyNodeIds(spec, new Set(), new Set()), ["build"]);
  assert.deepEqual(getReadyNodeIds(spec, new Set(["build"]), new Set(["build"])), []);
});

test("project-book v0.3 flagship flow validates and exposes parallel discovery wave", async () => {
  const { getReadyNodeIds, validateFlowSpec } = await import("../packages/flow-spec/src/index.ts");
  const spec = JSON.parse(readFileSync(join(process.cwd(), "examples/flows/review-backed-coding-flow.v0.3.json"), "utf8"));

  assert.equal(validateFlowSpec(spec).ok, true);
  assert.equal(spec.defaults.maxParallel, 3);
  assert.deepEqual(getReadyNodeIds(spec, new Set(), new Set()), ["plan"]);
  assert.deepEqual(getReadyNodeIds(spec, new Set(["plan"]), new Set(["plan"])), ["discover_codebase", "research_external", "advisor_check"]);
  assert.deepEqual(spec.nodes.find((node) => node.id === "join_findings").dependsOn, ["discover_codebase", "research_external", "advisor_check"]);
  assert.equal(spec.edges.find((edge) => edge.from === "review_gate" && edge.to === "implement_fix").when, "failure");
});

test("WorkerBackend contracts expose backend capabilities", async () => {
  const { FakeWorkerBackend } = await import("../packages/testkit/src/index.ts");
  const { OpenCodeWorkerBackend } = await import("../packages/backend-opencode/src/index.ts");

  const fakeCapabilities = await new FakeWorkerBackend().capabilities();
  assert.equal(fakeCapabilities.backend, "fake");
  assert.equal(fakeCapabilities.supportsAsyncPrompt, true);
  assert.equal(fakeCapabilities.supportsSubagents, false);

  const openCodeCapabilities = await new OpenCodeWorkerBackend({ baseUrl: "http://127.0.0.1:4096" }).capabilities();
  assert.equal(openCodeCapabilities.backend, "opencode");
  assert.equal(openCodeCapabilities.supportsPermissions, true);
  assert.equal(openCodeCapabilities.supportsFileDiff, true);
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
    "packages/graph-ir/src/index.ts",
    "packages/runner-local/src/index.ts",
    "packages/worker-mock/src/index.ts",
    "packages/gate-engine/src/index.ts",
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
});

test("MVP v0.2 compatibility package boundaries re-export existing framework", async () => {
  const graphIr = await import("../packages/graph-ir/src/index.ts");
  const workerMock = await import("../packages/worker-mock/src/index.ts");
  const gateEngine = await import("../packages/gate-engine/src/index.ts");
  const spec = JSON.parse(readFileSync(join(process.cwd(), "examples/flows/review-backed-coding-flow.v0.3.json"), "utf8"));

  assert.equal(graphIr.validateFlowSpec(spec).ok, true);
  assert.equal(new workerMock.MockWorkerBackend().name(), "fake");
  assert.deepEqual(gateEngine.evaluateReviewGate({ gate: spec.nodes.find((node) => node.id === "review_gate").gate, reviewVerdict: null, evidenceRefs: [] }), {
    verdict: "INSUFFICIENT_MATERIALS",
    summary: "Missing ReviewVerdictArtifact",
    missingEvidence: ["review_verdict_artifact"],
    nextNodeId: "verify"
  });
});

test("run event sources are headless CrewBeeFlow clients and subsystems", () => {
  const runEvents = readFileSync(join(process.cwd(), "packages/contracts/src/run-events.ts"), "utf8");
  assert.match(runEvents, /"cli"/);
  assert.match(runEvents, /"api"/);
  assert.match(runEvents, /"local-runner"/);
  assert.match(runEvents, /"sandbox"/);
  assert.match(runEvents, /"studio"/);
  assert.match(runEvents, /"parallel_wave\.started"/);
  assert.match(runEvents, /"gate\.insufficient_materials"/);
});

test("document set matches CrewBeeFlow MVP engineering plan", () => {
  for (const file of ["ARCHITECTURE.md", "FLOW_SPEC.md", "LOCAL_RUNNER.md", "OPENCODE_BACKEND.md", "ARTIFACTS.md", "GATES.md", "SANDBOX.md", "STATE_STORE.md", "CLI.md", "API.md", "SECURITY.md", "TEST_PLAN.md", "ROADMAP.md"]) {
    assert.equal(existsSync(join(process.cwd(), "docs", file)), true, `missing ${file}`);
  }
});
