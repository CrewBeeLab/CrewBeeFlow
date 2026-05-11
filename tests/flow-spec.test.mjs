import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

test("example review-backed flow has expected DAG shape", () => {
  const spec = JSON.parse(readFileSync(join(process.cwd(), "examples/flows/review-backed-coding-flow-lite.flow.json"), "utf8"));
  assert.equal(spec.schemaVersion, "crewbee.flow.v0");
  assert.equal(spec.flowId, "review-backed-coding-flow-lite");
  assert.equal(spec.defaults.maxParallel, 2);
  assert.equal(spec.nodes.length, 9);
  assert.deepEqual(spec.nodes.map((node) => node.id), ["plan", "discover_codebase", "risk_check", "join_findings", "implement", "verify", "review_gate", "implement_fix", "finalize"]);
  assert.deepEqual(spec.nodes.find((node) => node.id === "join_findings").dependsOn, ["discover_codebase", "risk_check"]);
  assert.deepEqual(spec.nodes.find((node) => node.id === "implement").dependsOn, ["join_findings"]);
  assert.equal(spec.nodes.find((node) => node.id === "review_gate").gate.kind, "review_verdict");
});

test("FlowSpec framework treats edges as executable dependencies", async () => {
  const { getNodeDependencyIds, getReadyNodeIds } = await import("../packages/flow-spec/src/index.ts");
  const spec = JSON.parse(readFileSync(join(process.cwd(), "examples/flows/review-backed-coding-flow-lite.flow.json"), "utf8"));

  assert.deepEqual(getNodeDependencyIds(spec, "review_gate"), ["verify"]);
  assert.deepEqual(getReadyNodeIds(spec, new Set(["plan"]), new Set(["plan"])), ["discover_codebase", "risk_check"]);
  assert.deepEqual(getReadyNodeIds(spec, new Set(["plan", "discover_codebase", "risk_check"]), new Set(["plan", "discover_codebase", "risk_check"])), ["join_findings"]);
  assert.deepEqual(getReadyNodeIds(spec, new Set(["plan", "discover_codebase", "risk_check", "join_findings"]), new Set(["plan", "discover_codebase", "risk_check", "join_findings"])), ["implement"]);
});

test("FlowSpec validation rejects missing artifact inputs and gate artifacts", async () => {
  const { validateFlowSpec } = await import("../packages/flow-spec/src/index.ts");
  const validSpec = JSON.parse(readFileSync(join(process.cwd(), "examples/flows/review-backed-coding-flow-lite.flow.json"), "utf8"));
  assert.equal(validateFlowSpec(validSpec).ok, true);

  const invalidInputSpec = structuredClone(validSpec);
  invalidInputSpec.nodes.find((node) => node.id === "implement").inputs[0].artifactId = "MissingArtifact";
  assert.match(validateFlowSpec(invalidInputSpec).errors.join("\n"), /requires missing artifact: MissingArtifact/);

  const invalidGateSpec = structuredClone(validSpec);
  invalidGateSpec.nodes.find((node) => node.id === "review_gate").gate.requiredArtifacts = ["MissingVerdict"];
  assert.match(validateFlowSpec(invalidGateSpec).errors.join("\n"), /requires missing artifact: MissingVerdict/);

  const downstreamInputSpec = structuredClone(validSpec);
  downstreamInputSpec.nodes.find((node) => node.id === "implement").inputs[0].artifactId = "FinalReportArtifact";
  assert.match(validateFlowSpec(downstreamInputSpec).errors.join("\n"), /requires missing artifact: FinalReportArtifact/);

  const duplicateNodeArtifactSpec = structuredClone(validSpec);
  duplicateNodeArtifactSpec.nodes.find((node) => node.id === "plan").outputs.push({ id: "PlanArtifact", type: "PlanArtifact", title: "Plan dup", mediaType: "application/json" });
  assert.match(validateFlowSpec(duplicateNodeArtifactSpec).errors.join("\n"), /duplicate output artifact/);
});

test("ready set does not schedule failure-edge nodes from completed-only state", async () => {
  const { getNodeDependencyIds, getReadyNodeIds, getSuccessPathDependencyIds } = await import("../packages/flow-spec/src/index.ts");
  const spec = {
    schemaVersion: "crewbee.flow.v0",
    flowId: "failure-branch",
    version: "v1",
    title: "Failure branch",
    nodes: [
      { id: "build", kind: "verification", title: "Build", verification: { outputArtifactId: "BuildResult", commands: [] } },
      { id: "recover", kind: "agent", title: "Recover", agent: { agentId: "coding-leader", prompt: { type: "inline", text: "fix" } } }
    ],
    edges: [{ from: "build", to: "recover", when: "failure" }]
  };

  assert.deepEqual(getNodeDependencyIds(spec, "recover"), ["build"]);
  assert.deepEqual(getSuccessPathDependencyIds(spec, "recover"), []);
  assert.deepEqual(getReadyNodeIds(spec, new Set(), new Set()), ["build"]);
  assert.deepEqual(getReadyNodeIds(spec, new Set(["build"]), new Set(["build"])), []);
});

test("v0.2 NodeSpec uses nested agent, verification, gate, inputs, and outputs", () => {
  const spec = JSON.parse(readFileSync(join(process.cwd(), "examples/flows/review-backed-coding-flow-lite.flow.json"), "utf8"));
  const planNode = spec.nodes.find((node) => node.id === "plan");
  assert.equal(planNode.agent.agentId, "coding-leader");
  assert.equal(planNode.agent.writePolicy, "read_only");
  assert.equal(planNode.agent.prompt.type, "template_ref");
  assert.equal(planNode.outputs[0].id, "PlanArtifact");
  assert.equal(planNode.outputs[0].type, "PlanArtifact");
  assert.equal(planNode.outputs[0].mediaType, "application/json");

  const verifyNode = spec.nodes.find((node) => node.id === "verify");
  assert.equal(verifyNode.verification.outputArtifactId, "VerificationArtifact");
  assert.ok(verifyNode.verification.commands.length > 0);

  const gateNode = spec.nodes.find((node) => node.id === "review_gate");
  assert.equal(gateNode.gate.reviewArtifactId, "ReviewVerdictArtifact");
  assert.equal(gateNode.gate.passVerdict, "OKAY");
  assert.equal(gateNode.gate.rejectVerdict, "REJECT");

  const joinNode = spec.nodes.find((node) => node.id === "join_findings");
  assert.deepEqual(joinNode.join, { strategy: "all_completed" });
  assert.ok(joinNode.inputs.length >= 2);
});

test("engineering v0.2 lite flow validates and exposes two-node parallel wave", async () => {
  const { getReadyNodeIds, validateFlowSpec } = await import("../packages/flow-spec/src/index.ts");
  const spec = JSON.parse(readFileSync(join(process.cwd(), "examples/flows/review-backed-coding-flow-lite.flow.json"), "utf8"));

  assert.equal(validateFlowSpec(spec).ok, true);
  assert.equal(spec.defaults.maxParallel, 2);
  assert.deepEqual(getReadyNodeIds(spec, new Set(), new Set()), ["plan"]);
  assert.deepEqual(getReadyNodeIds(spec, new Set(["plan"]), new Set(["plan"])), ["discover_codebase", "risk_check"]);
  assert.deepEqual(spec.nodes.find((node) => node.id === "join_findings").dependsOn, ["discover_codebase", "risk_check"]);
  assert.deepEqual(spec.nodes.find((node) => node.id === "implement").dependsOn, ["join_findings"]);
  assert.equal(spec.nodes.find((node) => node.id === "implement_fix").when, "ReviewVerdictArtifact.verdict == 'REJECT'");
  assert.deepEqual(getReadyNodeIds(spec, new Set(["plan", "discover_codebase", "risk_check", "join_findings", "implement", "verify", "review_gate"]), new Set(["plan", "discover_codebase", "risk_check", "join_findings", "implement", "verify", "review_gate"])), []);
});

test("WorkerBackend contracts expose backend capabilities", async () => {
  const { FakeWorkerBackend } = await import("../packages/testkit/src/index.ts");
  const { OpenCodeWorkerBackend } = await import("../packages/backend-opencode/src/index.ts");

  const fakeCapabilities = await new FakeWorkerBackend().capabilities();
  assert.equal(fakeCapabilities.backend, "fake");
  assert.equal(fakeCapabilities.supportsAsyncPrompt, true);
  assert.equal(fakeCapabilities.supportsSubagents, false);
  assert.equal(fakeCapabilities.supportsCancel, true);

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

test("repository scaffold matches CrewBeeFlow MVP v0.2 engineering plan", () => {
  for (const file of [
    "apps/cli/src/index.ts",
    "packages/flow-spec/src/index.ts",
    "packages/contracts/src/index.ts",
    "packages/runner-local/src/index.ts",
    "packages/backend-mock/src/index.ts",
    "packages/gate-engine/src/index.ts",
    "packages/backend-opencode/src/index.ts",
    "packages/artifact-store/src/index.ts",
    "packages/state-store/src/index.ts",
    "packages/flow-kernel/src/index.ts",
    "packages/testkit/src/index.ts"
  ]) {
    assert.equal(existsSync(join(process.cwd(), file)), true, `missing ${file}`);
  }

  assert.equal(existsSync(join(process.cwd(), "apps/studio/src/index.ts")), false);
});

test("MVP v0.2 gate engine evaluates artifact required and review verdict gates", async () => {
  const gateEngine = await import("../packages/gate-engine/src/index.ts");
  const spec = JSON.parse(readFileSync(join(process.cwd(), "examples/flows/review-backed-coding-flow-lite.flow.json"), "utf8"));

  assert.deepEqual(gateEngine.evaluateReviewGate({ gate: spec.nodes.find((node) => node.id === "review_gate").gate, reviewVerdict: null, evidenceRefs: [] }), {
    decision: "INSUFFICIENT_MATERIALS",
    reason: "Missing ReviewVerdictArtifact",
    missingArtifacts: ["ReviewVerdictArtifact"]
  });
  assert.deepEqual(gateEngine.evaluateArtifactRequiredGate({ runId: "run", nodeId: "review_gate", requiredArtifacts: ["PatchArtifact", "VerificationArtifact"], artifactRefs: [{ artifactRefId: "ref_1", artifactId: "PatchArtifact", runId: "run", nodeId: "implement", attempt: 1, type: "PatchArtifact", mediaType: "application/json", uri: "file:///patch.json", createdAt: "2026-01-01T00:00:00.000Z" }] }), {
    decision: "INSUFFICIENT_MATERIALS",
    reason: "Missing required artifacts: VerificationArtifact",
    missingArtifacts: ["VerificationArtifact"]
  });
  assert.deepEqual(gateEngine.evaluateReviewGate({ gate: spec.nodes.find((node) => node.id === "review_gate").gate, reviewVerdict: { verdict: "OKAY", reviewTarget: "COMPLETION", summary: "All good", blockingIssues: [], evidenceChecked: ["PatchArtifact"] }, evidenceRefs: [] }), {
    decision: "PASS",
    reason: "All good"
  });
  assert.deepEqual(gateEngine.evaluateReviewGate({ gate: spec.nodes.find((node) => node.id === "review_gate").gate, reviewVerdict: { verdict: "REJECT", reviewTarget: "COMPLETION", summary: "Fix needed", blockingIssues: ["Missing tests"], evidenceChecked: ["PatchArtifact"] }, evidenceRefs: [] }), {
    decision: "REJECT",
    reason: "Fix needed"
  });
});

test("ArtifactManifest v0 validation matches Flow Kernel output protocol", async () => {
  const { validateArtifactManifest } = await import("../packages/artifact-store/src/index.ts");
  const validManifest = {
    schemaVersion: "crewbee.artifact-manifest.v0",
    runId: "flowrun_1",
    nodeId: "review_gate",
    attempt: 1,
    artifacts: [{ artifactId: "ReviewVerdictArtifact", type: "ReviewVerdictArtifact", mediaType: "application/json", path: "review-verdict.json", summary: "OK", schemaRef: "schema://ReviewVerdictArtifact" }]
  };

  assert.equal(validateArtifactManifest(validManifest).ok, true);
  assert.match(validateArtifactManifest({ ...validManifest, schemaVersion: "crewbee.artifact-manifest.v1" }).errors.join("\n"), /schemaVersion must be crewbee\.artifact-manifest\.v0/);
  assert.match(validateArtifactManifest({ ...validManifest, artifacts: [{ artifactId: "ReviewVerdictArtifact" }] }).errors.join("\n"), /artifacts\[0\]\.type must be a non-empty string/);
});

test("run events match v0.2 Flow Kernel envelope", () => {
  const runEvents = readFileSync(join(process.cwd(), "packages/contracts/src/run-events.ts"), "utf8");
  assert.match(runEvents, /"flow" \| "worker" \| "artifact" \| "gate" \| "system"/);
  assert.match(runEvents, /timestamp: string/);
  assert.match(runEvents, /"parallel_wave\.started"/);
  assert.match(runEvents, /"join\.completed"/);
  assert.match(runEvents, /"worker\.session_created"/);
  assert.match(runEvents, /"gate\.insufficient_materials"/);
});

test("document set and golden fixture placeholders match CrewBeeFlow MVP v0.2 engineering plan", () => {
  for (const file of ["ARCHITECTURE.md", "FLOW_SPEC.md", "LOCAL_RUNNER.md", "WORKER_BACKEND.md", "OPENCODE_BACKEND.md", "ARTIFACTS.md", "GATES.md", "STATE_STORE.md", "CLI.md", "TEST_PLAN.md", "ROADMAP.md"]) {
    assert.equal(existsSync(join(process.cwd(), "docs", file)), true, `missing ${file}`);
  }
  for (const fixture of ["golden-ok-run", "golden-review-reject-run", "golden-missing-artifact-run", "golden-parallel-wave-run", "golden-worker-failure-run", "golden-cancel-run"]) {
    assert.equal(existsSync(join(process.cwd(), "examples/fixtures", fixture, "expected-final-state.json")), true, `missing ${fixture}`);
  }
});
