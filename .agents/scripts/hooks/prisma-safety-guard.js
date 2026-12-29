#!/usr/bin/env node
/**
 * Lifecycle Hook - Prisma Database Safety & Schema Sync Guard
 *
 * 1. PreToolUse on `run_command`:
 *    Blocks destructive database operations (`prisma migrate reset`, `prisma db push --force-reset`)
 *    to prevent accidental local database data wipes.
 *
 * 2. PostToolUse on file editing tools:
 *    Detects modifications to `schema.prisma` and runs `pnpm --filter api prisma generate`
 *    (or outputs a sync reminder) to keep the generated client types up to date.
 */

"use strict";

const fs = require("fs");
const path = require("path");
const { execSync } = require("child_process");
const {
  readStdinJson,
  outputJson,
  extractCommandLine,
  extractTargetFilePath,
  resolveWorkspaceRoot,
  log,
} = require("../lib/utils");

const DESTRUCTIVE_PRISMA_COMMANDS = [
  /prisma\s+migrate\s+reset\b/i,
  /prisma\s+db\s+push\s+.*--force-reset\b/i,
  /prisma\s+db\s+push\s+.*--accept-data-loss\b/i,
];

function evaluate(input) {
  const toolName = input?.toolCall?.name || "";
  const commandLine = extractCommandLine(input);

  if (toolName !== "run_command" || !commandLine) {
    return { decision: "allow" };
  }

  for (const pattern of DESTRUCTIVE_PRISMA_COMMANDS) {
    if (!pattern.test(commandLine)) continue;

    if (process.env.ALLOW_PRISMA_RESET === "1") {
      log("ALLOW_PRISMA_RESET=1 set. Allowing destructive Prisma command.");
      return { decision: "allow" };
    }

    const reason = [
      `BLOCKED: Potentially destructive Prisma command detected: "${commandLine}".`,
      "This command will reset the database and delete all existing data.",
      "If this is intentional, use regular non-destructive migrations (`prisma migrate dev`) or set ALLOW_PRISMA_RESET=1.",
    ].join(" ");

    log(`Blocked destructive Prisma command: ${commandLine}`);
    return { decision: "deny", reason };
  }

  return { decision: "allow" };
}

function syncPrismaClient() {
  log("Detected schema.prisma modification. Syncing Prisma client...");
  try {
    const root = resolveWorkspaceRoot();
    const prismaCmd = fs.existsSync(path.join(root, "pnpm-lock.yaml"))
      ? "pnpm exec prisma generate"
      : "npx prisma generate";
    execSync(prismaCmd, {
      cwd: root,
      stdio: "pipe",
      timeout: 30000,
    });
    log("Prisma client generated successfully.");
  } catch (err) {
    log(
      `Note: Prisma client auto-generate skipped or failed: ${err.message}. Remember to run 'prisma generate' when database is ready.`,
    );
  }
}

async function main() {
  const input = await readStdinJson();
  const toolName = input?.toolCall?.name || "";
  const filePath = extractTargetFilePath(input);

  if (toolName === "run_command") {
    return outputJson(evaluate(input));
  }

  if (filePath && /schema\.prisma$/i.test(filePath)) {
    syncPrismaClient();
  }

  outputJson({});
}

module.exports = { evaluate, syncPrismaClient };

if (require.main === module) {
  main().catch((err) => {
    log(`Error in prisma-safety-guard: ${err.message}`);
    outputJson({});
  });
}
