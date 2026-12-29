#!/usr/bin/env node
/**
 * Layer 2 Parallel Fast & Full Verification Runner
 *
 * Usage:
 *   node .agents/scripts/verify-fast.mjs [--root DIR] [--full] [--json]
 *
 * Runs static/contract gates plus discovered Python and Node tests in parallel.
 * Zero external dependencies.
 */

import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";

const SLOW_PY_TESTS = new Set(["test-installers.py", "test-update-integration.py"]);
const SLOW_NODE_TESTS = new Set(["test-derived-updates.mjs"]);

function parseArgs(argv) {
  const opts = { root: process.cwd(), full: false, json: false, help: false };
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === "--root" && argv[i + 1]) opts.root = argv[++i];
    else if (arg === "--full") opts.full = true;
    else if (arg === "--json") opts.json = true;
    else if (arg === "--help" || arg === "-h") opts.help = true;
  }
  return opts;
}

function listTestFiles(testDir, matcher) {
  if (!fs.existsSync(testDir)) return [];
  return fs
    .readdirSync(testDir)
    .filter((name) => matcher(name))
    .sort();
}

function buildStaticTasks(root, full) {
  const scriptsDir = path.join(root, ".agents", "scripts");
  const tasks = [
    {
      name: "validate-agents",
      cmd: "python3",
      args: ["-B", path.join(scriptsDir, "validate-agents.py"), "--root", root, "--strict"],
    },
    {
      name: "skill-index",
      cmd: process.execPath,
      args: [path.join(scriptsDir, "build-skill-index.mjs"), "--root", root, "--check"],
    },
    {
      name: "catalog-parity",
      cmd: process.execPath,
      args: [path.join(scriptsDir, "build-skill-index.mjs"), "--root", root, "--catalog-check"],
    },
    {
      name: "check-framework",
      cmd: process.execPath,
      args: [path.join(scriptsDir, "check-framework.mjs"), "--root", root],
    },
  ];

  const evalPath = path.join(scriptsDir, "eval-context.mjs");
  if (fs.existsSync(evalPath)) {
    tasks.push({
      name: "eval-context",
      cmd: process.execPath,
      args: [evalPath, "--root", root],
    });
  } else if (full) {
    tasks.push({
      name: "eval-context",
      missingError: "Required script missing in --full mode: .agents/scripts/eval-context.mjs",
    });
  }
  return tasks;
}

function buildTestTasks(root, full) {
  const testDir = path.join(root, ".agents", "scripts", "test");
  const pyFiles = listTestFiles(testDir, (n) => n.startsWith("test-") && n.endsWith(".py"));
  const nodeFiles = listTestFiles(
    testDir,
    (n) => n.startsWith("test-") && (n.endsWith(".js") || n.endsWith(".mjs")),
  );

  const selectedPy = pyFiles.filter((name) => full || !SLOW_PY_TESTS.has(name));
  const selectedNode = nodeFiles.filter((name) => full || !SLOW_NODE_TESTS.has(name));

  const pyTasks = selectedPy.map((name) => ({
    name: `py:${name}`,
    cmd: "python3",
    args: ["-B", path.join(testDir, name)],
  }));

  const nodeTasks = selectedNode.map((name) => ({
    name: `node:${name}`,
    cmd: process.execPath,
    args: name.endsWith(".mjs") ? ["--test", path.join(testDir, name)] : [path.join(testDir, name)],
  }));

  return [...pyTasks, ...nodeTasks];
}

function runTask(task, root) {
  if (task.missingError) {
    return Promise.resolve({
      name: task.name,
      ok: false,
      exitCode: 1,
      durationMs: 0,
      output: task.missingError,
    });
  }
  const start = Date.now();
  return new Promise((resolve) => {
    const child = spawn(task.cmd, task.args, {
      cwd: root,
      env: { ...process.env, UAW_VERIFY_FAST_ACTIVE: "1", PYTHONDONTWRITEBYTECODE: "1" },
      stdio: ["ignore", "pipe", "pipe"],
    });
    let stdout = "";
    let stderr = "";
    child.stdout.on("data", (chunk) => {
      stdout += chunk.toString();
    });
    child.stderr.on("data", (chunk) => {
      stderr += chunk.toString();
    });
    child.on("error", (err) => {
      resolve({
        name: task.name,
        ok: false,
        exitCode: 1,
        durationMs: Date.now() - start,
        output: err.message,
      });
    });
    child.on("close", (code) => {
      const exitCode = typeof code === "number" ? code : 1;
      const combined = [stdout.trim(), stderr.trim()].filter(Boolean).join("\n");
      resolve({
        name: task.name,
        ok: exitCode === 0,
        exitCode,
        durationMs: Date.now() - start,
        output: exitCode === 0 ? "" : combined.slice(-2000),
      });
    });
  });
}

async function runPool(tasks, root, concurrency) {
  const results = new Array(tasks.length);
  let nextIndex = 0;

  async function worker() {
    while (nextIndex < tasks.length) {
      const current = nextIndex++;
      results[current] = await runTask(tasks[current], root);
    }
  }

  const workerCount = Math.min(concurrency, tasks.length);
  await Promise.all(Array.from({ length: workerCount }, () => worker()));
  return results;
}

export async function runVerify({ root = process.cwd(), full = false } = {}) {
  const resolvedRoot = path.resolve(root);
  const start = Date.now();
  const tasks = [...buildStaticTasks(resolvedRoot, full), ...buildTestTasks(resolvedRoot, full)];
  const concurrency = Math.max(1, Math.min(6, os.cpus().length));
  const results = await runPool(tasks, resolvedRoot, concurrency);
  const passed = results.filter((r) => r.ok).length;
  const failed = results.length - passed;

  return {
    root: resolvedRoot,
    mode: full ? "full" : "fast",
    concurrency,
    ok: failed === 0,
    total: results.length,
    passed,
    failed,
    durationMs: Date.now() - start,
    results,
  };
}

function formatTextSummary(summary) {
  const lines = [
    `verify-fast (${summary.mode}, concurrency=${summary.concurrency}): ${summary.passed}/${summary.total} passed in ${summary.durationMs}ms`,
  ];
  for (const r of summary.results) {
    const tag = r.ok ? "PASS" : "FAIL";
    lines.push(`  [${tag}] ${r.name} (${r.durationMs}ms)`);
    if (!r.ok && r.output) {
      const indented = r.output
        .split("\n")
        .map((l) => `        ${l}`)
        .join("\n");
      lines.push(indented);
    }
  }
  return lines.join("\n") + "\n";
}

async function main() {
  const opts = parseArgs(process.argv.slice(2));
  if (opts.help) {
    process.stdout.write("Usage: node .agents/scripts/verify-fast.mjs [--root DIR] [--full] [--json]\n");
    return 0;
  }
  const summary = await runVerify({ root: opts.root, full: opts.full });
  if (opts.json) {
    process.stdout.write(JSON.stringify(summary, null, 2) + "\n");
  } else {
    process.stdout.write(formatTextSummary(summary));
  }
  return summary.ok ? 0 : 1;
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  main().then((code) => process.exit(code));
}
