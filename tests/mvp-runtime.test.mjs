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
      title: "Implementation manifest",
      mediaType: "application/json",
      payload: { summary: "done" }
    });

    assert.equal(ref.id, createArtifactRefId({ runId: "run_1", nodeId: "implement", attempt: 1, artifactId: "implementation_manifest" }));
    assert.equal(ref.sizeBytes, Buffer.byteLength(JSON.stringify({ summary: "done" })));
    assert.match(ref.sha256, /^[a-f0-9]{64}$/);
    assert.equal(Buffer.from(await artifactStore.get(ref)).toString("utf8"), JSON.stringify({ summary: "done" }));
    assert.deepEqual((await artifactStore.list({ runId: "run_1" })).map((item) => item.id), [ref.id]);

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
      mediaType: "text/plain",
      payload: "safe"
    });
    assert.equal(Buffer.from(await artifactStore.get(ref)).toString("utf8"), "safe");

    const forgedRef = { ...ref, uri: pathToFileURL(join(rootDir, "..", "outside.txt")).toString() };
    await assert.rejects(() => artifactStore.get(forgedRef), /escapes local store root/);
    await assert.rejects(() => artifactStore.delete(forgedRef), /escapes local store root/);
    assert.deepEqual((await artifactStore.list({ runId: ".." })).map((item) => item.id), [ref.id]);
  } finally {
    await rm(rootDir, { recursive: true, force: true });
  }
});

test("InMemoryStateStore supports MVP run events, artifacts, worker sessions, and gates", async () => {
  const { InMemoryStateStore } = await import("../packages/state-store/src/index.ts");
  const stateStore = new InMemoryStateStore();
  const flowSpec = {
    schemaVersion: "crewbee.flow.v1",
    flowId: "review-backed-coding-task",
    version: "v1",
    title: "Review-backed coding task",
    nodes: [],
    edges: []
  };

  const run = await stateStore.createFlowRun({ flowSpec, projectDir: "/repo" });
  assert.equal(run.status, "created");
  await stateStore.updateFlowRunStatus({ runId: run.id, status: "running" });

  const nodeRun = await stateStore.createNodeRun({ runId: run.id, nodeId: "explore", kind: "agent", attempt: 1 });
  assert.equal(nodeRun.status, "pending");
  await stateStore.updateNodeRun({ runId: run.id, nodeId: "explore", attempt: 1, status: "completed" });

  await stateStore.appendEvent({ id: "evt_1", runId: run.id, nodeId: "explore", attempt: 1, type: "node.completed", source: "local-runner", payload: {}, createdAt: "2026-01-01T00:00:00.000Z" });
  assert.deepEqual((await stateStore.listEvents({ runId: run.id })).map((event) => event.id), ["evt_1"]);

  const artifactRef = { id: "ref_1", artifactId: "exploration_manifest", runId: run.id, nodeId: "explore", attempt: 1, mediaType: "application/json", uri: "file:///tmp/ref", sha256: "0".repeat(64), sizeBytes: 2, createdAt: "2026-01-01T00:00:00.000Z" };
  await stateStore.putArtifactRef(artifactRef);
  assert.deepEqual((await stateStore.listArtifactRefs({ runId: run.id, nodeId: "explore" })).map((ref) => ref.id), ["ref_1"]);

  await stateStore.putWorkerSession({ runId: run.id, nodeId: "explore", attempt: 1, backend: "opencode", backendSessionId: "session_1", projectDir: "/repo" });
  assert.equal((await stateStore.getWorkerSession({ runId: run.id, nodeId: "explore", attempt: 1, backend: "opencode" }))?.backendSessionId, "session_1");

  await stateStore.putGateDecision({ runId: run.id, nodeId: "review_gate", decision: "approved", decidedBy: "user" });
  assert.equal((await stateStore.getGateDecision({ runId: run.id, nodeId: "review_gate" }))?.decision, "approved");
});

test("LocalRunner persists created run, node records, and initial ready events", async () => {
  const { InMemoryStateStore } = await import("../packages/state-store/src/index.ts");
  const { LocalRunner } = await import("../packages/runner-local/src/index.ts");
  const stateStore = new InMemoryStateStore();
  const runner = new LocalRunner({ stateStore });
  const flowSpec = {
    schemaVersion: "crewbee.flow.v1",
    flowId: "runner-smoke",
    version: "v1",
    title: "Runner smoke",
    nodes: [
      { id: "plan", kind: "noop", title: "Plan" },
      { id: "finalize", kind: "noop", title: "Finalize", dependsOn: ["plan"] }
    ],
    edges: [{ from: "plan", to: "finalize", when: "success" }]
  };

  const handle = await runner.startFlow({ flowSpec, projectDir: "/repo" });
  assert.equal(handle.status, "running");
  assert.deepEqual((await stateStore.listEvents({ runId: handle.runId })).map((event) => event.type), ["flow.created", "flow.started", "node.ready"]);
});
