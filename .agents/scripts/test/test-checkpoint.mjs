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
