import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";

const REPO_ROOT = process.cwd();
const SCRIPT_PATH = path.join(REPO_ROOT, ".agents/scripts/eval-context.mjs");

const FIXTURE_FILES = Object.freeze([
  "AGENTS.md",
  "GEMINI.md",
  ".agents/SKILLS.md",
  ".agents/evaluations/context-eval-scenarios.json",
]);

const FIXTURE_DIRS = Object.freeze([
  ".agents/skills",
  ".agents/skill-library",
]);

function createTempFixture(t) {
  const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), "uaw-eval-context-"));
  t.after(() => fs.rmSync(tempDir, { recursive: true, force: true }));

  for (const relFile of FIXTURE_FILES) {
    const dest = path.join(tempDir, relFile);
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    fs.copyFileSync(path.join(REPO_ROOT, relFile), dest);
  }
  for (const relDir of FIXTURE_DIRS) {
    const src = path.join(REPO_ROOT, relDir);
    if (fs.existsSync(src)) {
      fs.cpSync(src, path.join(tempDir, relDir), { recursive: true });
    }
  }
  return tempDir;
}

function runEvalCli(args) {
  const result = spawnSync(process.execPath, [SCRIPT_PATH, ...args], { encoding: "utf8" });
  const parsed = result.stdout.trim() ? JSON.parse(result.stdout) : null;
  return { status: result.status, stderr: result.stderr, json: parsed };
}

function writeSkill(rootDir, relSkillDir, frontmatter, body) {
  const dir = path.join(rootDir, relSkillDir);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, "SKILL.md"), `---\n${frontmatter}\n---\n${body}\n`, "utf8");
}

test("Test 1: live repository passes eval-context.mjs --json and --fail-on-trim with zero REJECT/TRIM", () => {
  const { status, stderr, json } = runEvalCli(["--root", REPO_ROOT, "--json"]);
  assert.equal(stderr, "");
  assert.equal(status, 0);
  assert.equal(json.passed, true);
  assert.equal(json.lanes.contract.valid, true);
  assert.equal(json.lanes.total, 16);
  assert.equal(json.lanes.passedCount, 16);
  assert.equal(json.routing.total, 17);
  assert.equal(json.routing.passedCount, 17);
  assert.equal(json.routing.retiredPresent.length, 0);
  assert.equal(json.roi.skillInventory.total, 25);
  assert.equal(json.roi.skillInventory.hot, 10);
  assert.equal(json.roi.skillInventory.cold, 15);
  assert.equal(json.roi.skillInventory.matchesExpectedCount, true);
  assert.equal(json.roi.counts.REJECT, 0);
  assert.equal(json.roi.counts.TRIM, 0);
  assert.ok(json.roi.tokenMetrics.deferredColdFrontmatterTokens > 0);
  assert.match(json.roi.tokenMetrics.estimateDisclaimer, /chars \/ 4/i);
  assert.match(json.roi.tokenMetrics.estimateDisclaimer, /no.*monetary|not.*monetary/i);

  const strict = runEvalCli(["--root", REPO_ROOT, "--json", "--fail-on-trim"]);
  assert.equal(strict.stderr, "");
  assert.equal(strict.status, 0);
  assert.equal(strict.json.passed, true);
  assert.equal(strict.json.roi.counts.TRIM, 0);
});

test("Test 2a: fixture with >12 hot skills triggers REJECT and exits 1", (t) => {
  const tempDir = createTempFixture(t);
  for (const idx of [1, 2, 3, 4, 5]) {
    writeSkill(
      tempDir,
      `.agents/skills/extra-hot-${idx}`,
      `name: extra-hot-${idx}\ndescription: Temporary hot skill ${idx} used only to exceed the hot budget.`,
      `# Extra Hot ${idx}\nShort valid body.`,
    );
  }
  const { status, json } = runEvalCli(["--root", tempDir, "--json"]);
  assert.equal(status, 1);
  assert.equal(json.passed, false);
  assert.ok(json.roi.counts.REJECT >= 1);
  assert.ok(json.roi.rejected.some((item) => item.id === "hot-skill-tier"));
});

test("Test 2b: fixture with missing SKILL.md description triggers REJECT and exits 1", (t) => {
  const tempDir = createTempFixture(t);
  writeSkill(
    tempDir,
    ".agents/skill-library/engineering/broken-desc-skill",
    "name: broken-desc-skill\ndescription: short",
    "# Broken Skill\nMissing detailed frontmatter description.",
  );
  const { status, json } = runEvalCli(["--root", tempDir, "--json"]);
  assert.equal(status, 1);
  assert.equal(json.passed, false);
  assert.ok(json.roi.counts.REJECT >= 1);
  assert.ok(json.roi.rejected.some((item) => item.id === "broken-desc-skill"));
});

test("Test 3: fixture with T3 trigger removed from AGENTS.md fails contract and lane evaluation", (t) => {
  const tempDir = createTempFixture(t);
  const agentsPath = path.join(tempDir, "AGENTS.md");
  const original = fs.readFileSync(agentsPath, "utf8");
  const mutated = original
    .split(/\r?\n/)
    .filter((line) => !/^\|\s*T3\s*\|/.test(line.trim()))
    .join("\n");
  fs.writeFileSync(agentsPath, mutated, "utf8");

  const { status, json } = runEvalCli(["--root", tempDir, "--json"]);
  assert.equal(status, 1);
  assert.equal(json.passed, false);
  assert.equal(json.lanes.contract.valid, false);
  assert.ok(json.lanes.contract.missingTriggers.includes("T3"));
  assert.equal(json.lanes.passed, false);
  const t3Case = json.lanes.results.find((r) => r.id === "LANE-09");
  assert.equal(t3Case.passed, false);
  assert.equal(t3Case.actualTriggers.includes("T3"), false);
});

test("Test 4a: oversized SKILL.md (>320 lines, no references/) triggers TRIM and exits 1 under --fail-on-trim", (t) => {
  const tempDir = createTempFixture(t);
  const longBody = Array.from({ length: 340 }, (_, i) => `Line ${i + 1}: unique domain note`).join("\n");
  writeSkill(
    tempDir,
    ".agents/skill-library/engineering/oversized-fixture-skill",
    "name: oversized-fixture-skill\ndescription: Oversized fixture skill without references subdirectory.",
    longBody,
  );
  const relaxed = runEvalCli(["--root", tempDir, "--json"]);
  assert.equal(relaxed.status, 0);
  assert.ok(relaxed.json.roi.trimmed.some((item) => item.id === "oversized-fixture-skill"));

  const strict = runEvalCli(["--root", tempDir, "--json", "--fail-on-trim"]);
  assert.equal(strict.status, 1);
  assert.equal(strict.json.passed, false);
  assert.ok(strict.json.roi.counts.TRIM >= 1);
});

test("Test 4b: highly duplicated SKILL.md against AGENTS.md triggers TRIM and exits 1 under --fail-on-trim", (t) => {
  const tempDir = createTempFixture(t);
  const agentsLines = fs
    .readFileSync(path.join(tempDir, "AGENTS.md"), "utf8")
    .split(/\r?\n/)
    .filter((line) => line.trim().length >= 30 && !line.trim().startsWith("|"))
    .slice(0, 25)
    .join("\n");
  writeSkill(
    tempDir,
    ".agents/skill-library/engineering/duplicated-fixture-skill",
    "name: duplicated-fixture-skill\ndescription: Fixture skill duplicating AGENTS.md directive lines.",
    agentsLines,
  );
  const strict = runEvalCli(["--root", tempDir, "--json", "--fail-on-trim"]);
  assert.equal(strict.status, 1);
  const entry = strict.json.roi.trimmed.find((item) => item.id === "duplicated-fixture-skill");
  assert.ok(entry);
  assert.ok(entry.overlapRatio >= 0.35);
});
