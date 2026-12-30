import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";

const ROOT = path.resolve(import.meta.dirname, "..", "..", "..");
const CHECK_FRAMEWORK = path.join(ROOT, ".agents", "scripts", "check-framework.mjs");
const DISPATCHER = path.join(ROOT, ".agents", "scripts", "hooks", "run-command-dispatcher.js");
const PRISMA_GUARD = path.join(ROOT, ".agents", "scripts", "hooks", "prisma-safety-guard.js");
const INSTALL_HOOKS = path.join(ROOT, ".agents", "scripts", "install-hooks.js");
const VERIFY_FAST = path.join(ROOT, ".agents", "scripts", "verify-fast.mjs");

function writeFixtureFile(root, relPath, content) {
  const full = path.join(root, relPath);
  fs.mkdirSync(path.dirname(full), { recursive: true });
  fs.writeFileSync(full, content, "utf8");
}

function createValidFrameworkFixture(t) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "uaw-check-"));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));

  writeFixtureFile(
    dir,
    "version.json",
    JSON.stringify({
      version: "1.2.0",
      releaseDate: "2026-12-29",
      highlights: "Fixture release",
      changelogUrl: "https://example.com/releases",
    }),
  );
  const catalog = JSON.stringify({
    items: [
      {
        id: "demo-skill",
        target_type: "skill",
        source_path: ".agents/skills/demo",
      },
      {
        id: "demo-mcp",
        target_type: "mcp",
        source_path: "https://example.com/mcp",
      },
    ],
  });
  writeFixtureFile(dir, "optional-stack-skills/catalog.json", catalog);
  writeFixtureFile(dir, ".agents/catalog.json", catalog);
  writeFixtureFile(
    dir,
    ".agents/hooks.json",
    JSON.stringify({
      guard: {
        PreToolUse: [
          { matcher: "run_command", hooks: [{ type: "command", command: "node scripts/hooks/ok.js" }] },
        ],
      },
    }),
  );
  writeFixtureFile(dir, ".agents/scripts/hooks/ok.js", "module.exports = {};\n");
  writeFixtureFile(dir, ".agents/scripts/sample.py", "def ok():\n    return 1\n");
  writeFixtureFile(
    dir,
    ".agents/skills/demo/SKILL.md",
    "---\nname: demo\ndescription: \"Demo hot skill for check-framework fixture.\"\n---\n# Demo\nSee `[ignored](missing.md)`.\n",
  );
  writeFixtureFile(dir, ".agents/SKILLS.md", "| `demo` | `.agents/skills/demo/SKILL.md` |\n");
  writeFixtureFile(dir, "AGENTS.md", "See [skills](.agents/SKILLS.md).\n");
  writeFixtureFile(dir, "install.sh", "#!/usr/bin/env bash\necho ok\n");
  return dir;
}

function runCheck(rootDir) {
  const res = spawnSync(process.execPath, [CHECK_FRAMEWORK, "--root", rootDir, "--json"], {
    encoding: "utf8",
  });
  return { status: res.status, report: JSON.parse(res.stdout) };
}

function execHookScript(scriptPath, payload, { cwd = ROOT, env = process.env } = {}) {
  const res = spawnSync(process.execPath, [scriptPath], {
    input: JSON.stringify(payload),
    cwd,
    env,
    encoding: "utf8",
  });
  const parsed = res.stdout.trim() ? JSON.parse(res.stdout) : {};
  const denied =
    res.status === 2 ||
    parsed.decision === "deny" ||
    parsed?.hookSpecificOutput?.permissionDecision === "deny";
  return { status: res.status, stderr: res.stderr, parsed, denied };
}

function antigravityRun(command, opts) {
  return execHookScript(DISPATCHER, { toolCall: { name: "run_command", args: { command } } }, opts);
}

function claudeRun(command, opts) {
  return execHookScript(
    DISPATCHER,
    { hook_event_name: "PreToolUse", tool_name: "Bash", tool_input: { command }, cwd: opts?.cwd || ROOT },
    opts,
  );
}

function createFakeMainGitEnv(t) {
  const binDir = fs.mkdtempSync(path.join(os.tmpdir(), "uaw-git-shim-"));
  t.after(() => fs.rmSync(binDir, { recursive: true, force: true }));
  const gitShim = path.join(binDir, "git");
  fs.writeFileSync(
    gitShim,
    [
      "#!/usr/bin/env sh",
      'if [ "$2" = "--is-inside-work-tree" ]; then echo true; exit 0; fi',
      'if [ "$2" = "--abbrev-ref" ]; then echo main; exit 0; fi',
      "exit 0",
    ].join("\n") + "\n",
    { mode: 0o755 },
  );
  return { ...process.env, PATH: `${binDir}${path.delimiter}${process.env.PATH}` };
}

test("check-framework.mjs passes on the live repository", () => {
  const { status, report } = runCheck(ROOT);
  assert.equal(status, 0, JSON.stringify(report.violations, null, 2));
  assert.equal(report.ok, true);
  assert.equal(report.violations.length, 0);
});

test("check-framework.mjs passes valid fixture and writes zero __pycache__ artifacts", (t) => {
  const dir = createValidFrameworkFixture(t);
  const { status, report } = runCheck(dir);
  assert.equal(status, 0, JSON.stringify(report.violations, null, 2));
  assert.equal(fs.existsSync(path.join(dir, ".agents", "scripts", "__pycache__")), false);
});

test("check-framework.mjs detects broken relative markdown link", (t) => {
  const dir = createValidFrameworkFixture(t);
  writeFixtureFile(dir, "AGENTS.md", "See [missing](docs/does-not-exist.md).\n");
  const { status, report } = runCheck(dir);
  assert.equal(status, 1);
  assert.ok(report.violations.some((v) => v.check === "markdown-links"));
});

test("check-framework.mjs detects orphan skill not indexed in SKILLS.md", (t) => {
  const dir = createValidFrameworkFixture(t);
  writeFixtureFile(dir, ".agents/skill-library/engineering/orphan/SKILL.md", "# Orphan\n");
  const { status, report } = runCheck(dir);
  assert.equal(status, 1);
  assert.ok(report.violations.some((v) => v.check === "skill-orphans"));
});

test("check-framework.mjs detects catalog byte mismatch", (t) => {
  const dir = createValidFrameworkFixture(t);
  writeFixtureFile(dir, ".agents/catalog.json", '{"items":[]}\n');
  const { status, report } = runCheck(dir);
  assert.equal(status, 1);
  assert.ok(report.violations.some((v) => v.check === "catalog"));
});

test("check-framework.mjs detects nested hot category dir in skill-discovery", (t) => {
  const dir = createValidFrameworkFixture(t);
  writeFixtureFile(
    dir,
    ".agents/skills/engineering/nested/SKILL.md",
    "---\nname: nested\ndescription: \"Nested skill.\"\n---\n# Nested\n",
  );
  const { status, report } = runCheck(dir);
  assert.equal(status, 1);
  assert.ok(report.violations.some((v) => v.check === "skill-discovery" && v.message.includes("not discoverable")));
});

test("check-framework.mjs detects non-standard frontmatter key in skill-discovery", (t) => {
  const dir = createValidFrameworkFixture(t);
  writeFixtureFile(
    dir,
    ".agents/skills/demo/SKILL.md",
    "---\nname: demo\ndescription: \"Demo.\"\ntriggers:\n  - \"/demo\"\n---\n# Demo\n",
  );
  const { status, report } = runCheck(dir);
  assert.equal(status, 1);
  assert.ok(report.violations.some((v) => v.check === "skill-discovery" && v.message.includes("triggers")));
});

test("check-framework.mjs detects write hook matcher missing write_file or edit_file", (t) => {
  const dir = createValidFrameworkFixture(t);
  writeFixtureFile(dir, ".agents/scripts/hooks/secret-leak-blocker.js", "module.exports = {};\n");
  writeFixtureFile(
    dir,
    ".agents/hooks.json",
    JSON.stringify({
      "secret-leak-blocker": {
        PreToolUse: [
          {
            matcher: "write_to_file|replace_file_content",
            hooks: [{ type: "command", command: "node scripts/hooks/secret-leak-blocker.js" }],
          },
        ],
      },
    }),
  );
  const { status, report } = runCheck(dir);
  assert.equal(status, 1);
  assert.ok(report.violations.some((v) => v.check === "hook-matchers" && v.message.includes("write_file")));
  assert.ok(report.violations.some((v) => v.check === "hook-matchers" && v.message.includes("edit_file")));
});

test("run-command-dispatcher.js blocks unsafe commands across Antigravity and Claude Code", (t) => {
  const pmDir = fs.mkdtempSync(path.join(os.tmpdir(), "uaw-disp-pm-"));
  t.after(() => fs.rmSync(pmDir, { recursive: true, force: true }));
  writeFixtureFile(pmDir, "pnpm-lock.yaml", "lockfileVersion: '9.0'\n");
  fs.mkdirSync(path.join(pmDir, ".agents"), { recursive: true });

  const mainEnv = createFakeMainGitEnv(t);
  const blockedCases = [
    { label: "--no-verify", cmd: 'git commit --no-verify -m "feat: ok"', opts: {} },
    { label: "force push", cmd: "git push --force origin main", opts: {} },
    { label: "npm in pnpm", cmd: "npm install left-pad", opts: { cwd: pmDir } },
    { label: "bad commit msg", cmd: 'git commit -m "wip stuff"', opts: {} },
    { label: "direct main commit", cmd: 'git commit -m "feat(core): add check"', opts: { env: mainEnv } },
    { label: "prisma reset", cmd: "npx prisma migrate reset --force", opts: {} },
  ];

  for (const tc of blockedCases) {
    assert.equal(antigravityRun(tc.cmd, tc.opts).denied, true, `antigravity should block ${tc.label}`);
    assert.equal(claudeRun(tc.cmd, tc.opts).denied, true, `claude-code should block ${tc.label}`);
  }
});

test("run-command-dispatcher.js allows safe commands across both harnesses", (t) => {
  const pmDir = fs.mkdtempSync(path.join(os.tmpdir(), "uaw-disp-safe-"));
  t.after(() => fs.rmSync(pmDir, { recursive: true, force: true }));
  writeFixtureFile(pmDir, "pnpm-lock.yaml", "lockfileVersion: '9.0'\n");
  fs.mkdirSync(path.join(pmDir, ".agents"), { recursive: true });

  for (const cmd of ["git status", "echo hello", "pnpm add left-pad"]) {
    assert.equal(antigravityRun(cmd, { cwd: pmDir }).denied, false, `antigravity should allow ${cmd}`);
    assert.equal(claudeRun(cmd, { cwd: pmDir }).denied, false, `claude-code should allow ${cmd}`);
  }
});

test("prisma-safety-guard.js PostToolUse handles schema.prisma without ReferenceError", (t) => {
  const sandbox = fs.mkdtempSync(path.join(os.tmpdir(), "uaw-prisma-"));
  const binDir = fs.mkdtempSync(path.join(os.tmpdir(), "uaw-npx-shim-"));
  t.after(() => fs.rmSync(sandbox, { recursive: true, force: true }));
  t.after(() => fs.rmSync(binDir, { recursive: true, force: true }));
  fs.mkdirSync(path.join(sandbox, ".agents"), { recursive: true });
  fs.writeFileSync(path.join(binDir, "npx"), "#!/usr/bin/env sh\nexit 0\n", { mode: 0o755 });
  const env = { ...process.env, PATH: `${binDir}${path.delimiter}${process.env.PATH}` };

  const ag = execHookScript(
    PRISMA_GUARD,
    { toolCall: { name: "write_to_file", args: { target_file: "prisma/schema.prisma" } } },
    { cwd: sandbox, env },
  );
  assert.equal(ag.status, 0);
  assert.equal(ag.stderr.includes("ReferenceError"), false, ag.stderr);

  const cc = execHookScript(
    PRISMA_GUARD,
    { hook_event_name: "PostToolUse", tool_name: "Write", tool_input: { file_path: "prisma/schema.prisma" } },
    { cwd: sandbox, env },
  );
  assert.equal(cc.status, 0);
  assert.equal(cc.stderr.includes("ReferenceError"), false, cc.stderr);
});

test("install-hooks.js translates consolidated hooks.json cleanly for claude-code", (t) => {
  const target = fs.mkdtempSync(path.join(os.tmpdir(), "uaw-hooks-install-"));
  t.after(() => fs.rmSync(target, { recursive: true, force: true }));
  fs.mkdirSync(path.join(target, ".agents"), { recursive: true });
  fs.copyFileSync(path.join(ROOT, ".agents", "hooks.json"), path.join(target, ".agents", "hooks.json"));

  const res = spawnSync(
    process.execPath,
    [INSTALL_HOOKS, "--target", target, "--harness", "claude-code"],
    { encoding: "utf8" },
  );
  assert.equal(res.status, 0, res.stderr || res.stdout);
  const settings = JSON.parse(fs.readFileSync(path.join(target, ".claude", "settings.json"), "utf8"));
  const bashGroups = settings.hooks.PreToolUse.filter((g) => g.matcher === "Bash");
  assert.equal(bashGroups.length, 1);
  assert.equal(bashGroups[0].hooks.length, 1);
  assert.match(bashGroups[0].hooks[0].command, /run-command-dispatcher\.js$/);
});

test("verify-fast.mjs --json exits 0", () => {
  if (process.env.UAW_VERIFY_FAST_ACTIVE === "1") {
    const help = spawnSync(process.execPath, [VERIFY_FAST, "--help"], { encoding: "utf8" });
    assert.equal(help.status, 0);
    return;
  }
  const res = spawnSync(process.execPath, [VERIFY_FAST, "--root", ROOT, "--json"], {
    encoding: "utf8",
  });
  assert.equal(res.status, 0, res.stderr || res.stdout);
  const summary = JSON.parse(res.stdout);
  assert.equal(summary.ok, true);
  assert.equal(summary.failed, 0);
  assert.ok(summary.total > 0);
});
