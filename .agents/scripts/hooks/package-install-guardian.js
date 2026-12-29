#!/usr/bin/env node
/**
 * PreToolUse Hook - Universal Package Manager & Lockfile Guardian
 *
 * Runs before `run_command` in Antigravity.
 * Dynamically detects active project lockfiles (pnpm, npm, yarn, bun, poetry, cargo)
 * and blocks mismatched package managers to prevent lockfile corruption.
 */

"use strict";

const fs = require("fs");
const path = require("path");
const {
  readStdinJson,
  outputJson,
  extractCommandLine,
  resolveWorkspaceRoot,
  log,
} = require("../lib/utils");

function detectActivePackageManager(workspaceRoot) {
  if (fs.existsSync(path.join(workspaceRoot, "pnpm-lock.yaml"))) return "pnpm";
  if (fs.existsSync(path.join(workspaceRoot, "yarn.lock"))) return "yarn";
  if (fs.existsSync(path.join(workspaceRoot, "bun.lockb"))) return "bun";
  if (fs.existsSync(path.join(workspaceRoot, "package-lock.json")))
    return "npm";
  if (fs.existsSync(path.join(workspaceRoot, "poetry.lock"))) return "poetry";
  return null;
}

const PM_GUARD_RULES = {
  pnpm: {
    pattern: /(?:^|[;&|`]\s*)(?:npm|yarn|bun)\s+(?:install|i|add)\b/i,
    label: "non-pnpm",
    reason: [
      "BLOCKED: Detected mismatched package manager command in a pnpm workspace.",
      "This repository uses `pnpm-lock.yaml`. Please use `pnpm` to avoid lockfile corruption:",
      "  - To install dependencies: pnpm install",
      "  - To add a dependency: pnpm add <package>",
    ].join("\n"),
  },
  npm: {
    pattern: /(?:^|[;&|`]\s*)(?:pnpm|yarn|bun)\s+(?:install|i|add)\b/i,
    label: "non-npm",
    reason: [
      "BLOCKED: Detected mismatched package manager command in an npm workspace.",
      "This repository uses `package-lock.json`. Please use `npm` to avoid lockfile divergence:",
      "  - To install dependencies: npm install",
      "  - To add a dependency: npm install <package>",
    ].join("\n"),
  },
  yarn: {
    pattern: /(?:^|[;&|`]\s*)(?:npm|pnpm|bun)\s+(?:install|i|add)\b/i,
    label: "non-yarn",
    reason: [
      "BLOCKED: Detected mismatched package manager command in a Yarn workspace.",
      "This repository uses `yarn.lock`. Please use `yarn` to avoid lockfile divergence:",
      "  - To install dependencies: yarn install",
      "  - To add a dependency: yarn add <package>",
    ].join("\n"),
  },
  poetry: {
    pattern: /(?:^|[;&|`]\s*)pip\s+install\b/i,
    label: "non-poetry",
    reason: [
      "BLOCKED: Detected bare `pip install` in a Poetry-managed Python workspace.",
      "This repository uses `poetry.lock`. Please use `poetry` to manage dependencies:",
      "  - To add a package: poetry add <package>",
      "  - To install existing: poetry install",
    ].join("\n"),
  },
};

function evaluate(input) {
  const commandLine = extractCommandLine(input);
  if (!commandLine) {
    return { decision: "allow" };
  }

  const workspaceRoot = resolveWorkspaceRoot();
  const activePM = detectActivePackageManager(workspaceRoot);
  const rule = activePM ? PM_GUARD_RULES[activePM] : null;

  if (!rule || !rule.pattern.test(commandLine.trim())) {
    return { decision: "allow" };
  }

  log(`Blocked ${rule.label} command: "${commandLine}"`);
  return { decision: "deny", reason: rule.reason };
}

async function main() {
  const input = await readStdinJson();
  outputJson(evaluate(input));
}

module.exports = { evaluate, detectActivePackageManager };

if (require.main === module) {
  main().catch((err) => {
    log(`Error in package-install-guardian: ${err.message}`);
    outputJson({ decision: "allow" });
  });
}
