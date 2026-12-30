import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";

const ROOT = path.resolve(import.meta.dirname, "..", "..", "..");
const CHECKPOINT_SCRIPT = path.join(ROOT, ".agents", "scripts", "checkpoint.mjs");

function makeWorkspace(t) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "uaw-checkpoint-"));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  spawnSync("git", ["init", "-q"], { cwd: dir });
  return dir;
}

function put(root, rel, content) {
  const full = path.join(root, rel);
  fs.mkdirSync(path.dirname(full), { recursive: true });
  fs.writeFileSync(full, content, "utf8");
}

function runCheckpoint(dir, args) {
  return spawnSync(process.execPath, [CHECKPOINT_SCRIPT, ...args, "--root", dir], {
    encoding: "utf8",
  });
}

test("checkpoint.mjs reports idle on clean workspace and clears existing checkpoint", (t) => {
  const dir = makeWorkspace(t);
  const idle = runCheckpoint(dir, ["status", "--json"]);
  assert.equal(idle.status, 0, idle.stderr);
  const idleJson = JSON.parse(idle.stdout);
  assert.equal(idleJson.recommendedAction, "idle");

  put(dir, ".agents/.cache/checkpoint.json", JSON.stringify({ schemaVersion: 1, interrupted: true }));
  const cleared = runCheckpoint(dir, ["clear"]);
  assert.equal(cleared.status, 0, cleared.stderr);
  assert.equal(fs.existsSync(path.join(dir, ".agents", ".cache", "checkpoint.json")), false);
});

test("checkpoint.mjs returns await_gate_1 when active feature baseline is not signed off", (t) => {
  const dir = makeWorkspace(t);
  put(dir, ".specify/features/demo-feature/baseline.md", "# Baseline\nStatus: DRAFT\n");
  const res = runCheckpoint(dir, ["status", "--json"]);
  assert.equal(res.status, 0, res.stderr);
  const data = JSON.parse(res.stdout);
  assert.equal(data.recommendedAction, "await_gate_1");
  assert.equal(data.activeFeature.slug, "demo-feature");
  assert.equal(data.activeFeature.baselineSignedOff, false);
});

test("checkpoint.mjs returns resume_now with next task when baseline is signed off and session interrupted", (t) => {
  const dir = makeWorkspace(t);
  put(dir, ".specify/features/quota-demo/baseline.md", "# Baseline\nStatus: SIGNED-OFF v1.0\n");
  put(dir, ".specify/features/quota-demo/plan.md", "# Plan\n1. Do work\n");
  put(dir, ".specify/features/quota-demo/tasks.md", "- [x] T-01 Done\n- [ ] T-02 Finish parser\n- [ ] T-03 Add tests\n");
  put(
    dir,
    ".agents/.cache/checkpoint.json",
    JSON.stringify({
      schemaVersion: 1,
      interrupted: true,
      stopReason: "ERROR",
      stopError: "quota exhausted",
      lastUserInput: "Implement parser feature",
      recentFiles: ["src/parser.ts"],
      lastCommand: { command: "npm test", failed: true, error: "exit 1" },
    }),
  );

  const res = runCheckpoint(dir, ["status", "--json"]);
  assert.equal(res.status, 0, res.stderr);
  const data = JSON.parse(res.stdout);
  assert.equal(data.recommendedAction, "resume_now");
  assert.equal(data.activeFeature.slug, "quota-demo");
  assert.equal(data.activeFeature.doneCount, 1);
  assert.equal(data.activeFeature.pendingCount, 2);
  assert.match(data.activeFeature.nextTask, /T-02 Finish parser/);
  assert.equal(data.checkpoint.interrupted, true);

  const textRes = runCheckpoint(dir, ["status"]);
  assert.equal(textRes.status, 0);
  assert.match(textRes.stdout, /UAW Resume Status: resume_now/);
  assert.match(textRes.stdout, /T-02 Finish parser/);
});

test("checkpoint.mjs returns await_gate_0 when docs/foundation/05-quality-and-gate0.md is DRAFT, and proceeds when SIGNED-OFF", (t) => {
  const dir = makeWorkspace(t);
  put(
    dir,
    "docs/foundation/05-quality-and-gate0.md",
    "# Quality Strategy & Gate 0\n\nGate 0 Status: DRAFT\n",
  );
  const draftRes = runCheckpoint(dir, ["status", "--json"]);
  assert.equal(draftRes.status, 0, draftRes.stderr);
  const draftData = JSON.parse(draftRes.stdout);
  assert.equal(draftData.recommendedAction, "await_gate_0");
  assert.equal(draftData.foundationGate0.exists, true);
  assert.equal(draftData.foundationGate0.signedOff, false);

  put(
    dir,
    "docs/foundation/05-quality-and-gate0.md",
    "# Quality Strategy & Gate 0\n\nGate 0 Status: SIGNED-OFF v1.0\n",
  );
  const signedRes = runCheckpoint(dir, ["status", "--json"]);
  assert.equal(signedRes.status, 0, signedRes.stderr);
  const signedData = JSON.parse(signedRes.stdout);
  assert.equal(signedData.foundationGate0.exists, true);
  assert.equal(signedData.foundationGate0.signedOff, true);
  assert.equal(signedData.recommendedAction, "idle");
});

test("checkpoint.mjs detects in-progress item in sharded docs/backlog/ and falls back to docs/PRODUCT_BACKLOG_ROADMAP.md", (t) => {
  const dirIndex = makeWorkspace(t);
  put(
    dirIndex,
    "docs/backlog/README.md",
    "# Backlog\n- [x] L1 Data Core\n- [/] US-AUTH-01 User Login\n- [ ] US-AUTH-02 Logout\n",
  );
  const indexRes = runCheckpoint(dirIndex, ["status", "--json"]);
  assert.equal(indexRes.status, 0, indexRes.stderr);
  const indexData = JSON.parse(indexRes.stdout);
  assert.equal(indexData.recommendedAction, "resume_now");
  assert.match(indexData.git.inProgressStory, /US-AUTH-01/);

  const dirShard = makeWorkspace(t);
  put(
    dirShard,
    "docs/backlog/README.md",
    "# Backlog\n- [ ] US-01 Login\n",
  );
  put(
    dirShard,
    "docs/backlog/epics/EPIC-01-demo/US-01-login.md",
    "---\nid: US-01\nepic: EPIC-01\nstatus: in_progress\n---\n# US-01 Login\n",
  );
  const shardRes = runCheckpoint(dirShard, ["status", "--json"]);
  assert.equal(shardRes.status, 0, shardRes.stderr);
  const shardData = JSON.parse(shardRes.stdout);
  assert.equal(shardData.recommendedAction, "resume_now");
  assert.match(shardData.git.inProgressStory, /US-01/);

  const dirLegacy = makeWorkspace(t);
  put(
    dirLegacy,
    "docs/PRODUCT_BACKLOG_ROADMAP.md",
    "# Product Backlog\n- [x] US-00 Setup\n- [/] US-09 Legacy Story\n",
  );
  const legacyRes = runCheckpoint(dirLegacy, ["status", "--json"]);
  assert.equal(legacyRes.status, 0, legacyRes.stderr);
  const legacyData = JSON.parse(legacyRes.stdout);
  assert.equal(legacyData.recommendedAction, "resume_now");
  assert.match(legacyData.git.inProgressStory, /US-09 Legacy Story/);
});
