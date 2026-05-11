import test from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";

test("LocalArtifactStore persists payloads with refs, hashes, listing, and delete", async () => {
  const { createArtifactRefId, LocalArtifactStore } = await import("../packages/artifact-store/src/index.ts");
  const rootDir = await mkdtemp(join(tmpdir(), "crewbee-flow-artifacts-"));
  try {
    const artifactStore = new LocalArtifactStore({ rootDir });
    const ref = await artifactStore.put({
      runId: "run_1",
      nodeId: "implement",
      attempt: 1,
      artifactId: "implementation_manifest",
      type: "PatchArtifact",
      title: "Implementation manifest",
      mediaType: "application/json",
      payload: { summary: "done" }
    });

    assert.equal(ref.artifactRefId, createArtifactRefId({ runId: "run_1", nodeId: "implement", attempt: 1, artifactId: "implementation_manifest" }));
    assert.match(ref.contentHash, /^[a-f0-9]{64}$/);
    assert.equal(Buffer.from(await artifactStore.get(ref)).toString("utf8"), JSON.stringify({ summary: "done" }));
    assert.deepEqual((await artifactStore.list({ runId: "run_1" })).map((item) => item.artifactRefId), [ref.artifactRefId]);

    await artifactStore.delete(ref);
    assert.deepEqual(await artifactStore.list({ runId: "run_1" }), []);
  } finally {
    await rm(rootDir, { recursive: true, force: true });
  }
});

test("LocalArtifactStore constrains artifact paths to its root", async () => {
  const { LocalArtifactStore } = await import("../packages/artifact-store/src/index.ts");
  const rootDir = await mkdtemp(join(tmpdir(), "crewbee-flow-artifacts-"));
  try {
    const artifactStore = new LocalArtifactStore({ rootDir });
    const ref = await artifactStore.put({
      runId: "..",
      nodeId: "../node",
      attempt: 1,
      artifactId: "../artifact",
      type: "test",
      mediaType: "text/plain",
      payload: "safe"
    });
    assert.equal(Buffer.from(await artifactStore.get(ref)).toString("utf8"), "safe");

    const forgedRef = { ...ref, uri: pathToFileURL(join(rootDir, "..", "outside.txt")).toString() };
    await assert.rejects(() => artifactStore.get(forgedRef), /escapes local store root/);
    await assert.rejects(() => artifactStore.delete(forgedRef), /escapes local store root/);
    assert.deepEqual((await artifactStore.list({ runId: ".." })).map((item) => item.artifactRefId), [ref.artifactRefId]);
  } finally {
    await rm(rootDir, { recursive: true, force: true });
  }
});

test("InMemoryStateStore supports MVP flow runs, node runs, events, artifacts, and gate decisions", async () => {
  const { InMemoryStateStore } = await import("../packages/state-store/src/index.ts");
  const stateStore = new InMemoryStateStore();
  const flowSpec = {
    schemaVersion: "crewbee.flow.v0",
    flowId: "review-backed-coding-flow-lite",
    version: "v1",
    title: "Review-backed coding task",
    nodes: [],
    edges: []
  };

  const run = await stateStore.createFlowRun({ flowSpec, projectPath: "/repo", task: "Fix bug" });
  assert.equal(run.status, "created");
  await stateStore.updateFlowRun(run.runId, { status: "running" });

  const nodeRun = await stateStore.createNodeRun({ runId: run.runId, nodeId: "explore", attempt: 1 });
  assert.equal(nodeRun.status, "pending");
  await stateStore.updateNodeRun(nodeRun.nodeRunId, { status: "completed" });

  await stateStore.appendEvent({ id: "evt_1", runId: run.runId, nodeId: "explore", type: "node.completed", source: "flow", payload: {}, sequence: 1, timestamp: "2026-01-01T00:00:00.000Z" });
  assert.deepEqual((await stateStore.listEvents(run.runId)).map((event) => event.id), ["evt_1"]);

  const artifactRef = { artifactRefId: "ref_1", artifactId: "exploration_manifest", runId: run.runId, nodeId: "explore", type: "DiscoveryArtifact", attempt: 1, mediaType: "application/json", uri: "file:///tmp/ref", contentHash: "0".repeat(64), createdAt: "2026-01-01T00:00:00.000Z" };
  await stateStore.createArtifactRef(artifactRef);
  assert.deepEqual((await stateStore.listArtifactRefs(run.runId)).map((ref) => ref.artifactRefId), ["ref_1"]);

  await stateStore.createGateDecision({ id: "gd_1", runId: run.runId, nodeId: "review", attempt: 1, decision: "PASS", reason: "All good", createdAt: "2026-01-01T00:00:00.000Z" });
  assert.equal((await stateStore.listGateDecisions(run.runId))[0].decision, "PASS");
});

test("LocalRunner persists created run, node records, and initial ready events", async () => {
  const { InMemoryStateStore } = await import("../packages/state-store/src/index.ts");
  const { LocalRunner } = await import("../packages/runner-local/src/index.ts");
  const stateStore = new InMemoryStateStore();
  const runner = new LocalRunner({ stateStore });
  const flowSpec = {
    schemaVersion: "crewbee.flow.v0",
    flowId: "runner-smoke",
    version: "v1",
    title: "Runner smoke",
    nodes: [
      { id: "plan", kind: "agent", title: "Plan", agent: { agentId: "coding-leader", prompt: { type: "inline", text: "plan" } } },
      { id: "finalize", kind: "finalize", title: "Finalize", dependsOn: ["plan"], agent: { agentId: "coding-leader", prompt: { type: "inline", text: "finalize" } } }
    ]
  };

  const handle = await runner.start({ flowSpec, projectPath: "/repo", task: "test" });
  assert.equal(handle.status, "running");
  assert.deepEqual((await stateStore.listEvents(handle.runId)).map((event) => event.type), ["flow.started", "node.ready"]);
});
