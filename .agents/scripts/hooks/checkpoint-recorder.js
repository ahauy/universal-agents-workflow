#!/usr/bin/env node
/**
 * Lifecycle Hook - Zero-LLM Auto-Checkpoint Recorder
 *
 * Runs on PostToolUse (file edits + shell commands) and Stop (including ERROR /
 * MAX_TOKEN_BUDGET_EXCEEDED). Records a lightweight, gitignored breadcrumb in
 * `.agents/.cache/checkpoint.json` so `/command-resume` (`/resume`) can recover
 * unfinished work in a fresh session even after sudden quota exhaustion.
 *
 * Zero LLM tokens, zero network calls, fail-open on unexpected errors.
 */

"use strict";

const fs = require("fs");
const path = require("path");
const {
  readStdinJson,
  outputJson,
  isGitRepo,
  getGitBranch,
  getGitHead,
  extractTargetFilePath,
  extractCommandLine,
  log,
} = require("../lib/utils");

const CHECKPOINT_REL = path.join(".agents", ".cache", "checkpoint.json");
const MAX_RECENT_FILES = 8;
const RESUME_PROMPT_RE = /^\s*\/(?:command-)?(?:resume|continue-session)\b/i;
const INTERRUPT_REASONS = new Set([
  "ERROR",
  "MAX_TOKEN_BUDGET_EXCEEDED",
  "MAX_INVOCATIONS",
  "MAX_FORCED_INVOCATIONS",
]);
const REDACT_PATTERNS = [
  /-----BEGIN\s+(?:[A-Z0-9_-]+\s+)?PRIVATE\s+KEY-----/gi,
  /\bAKIA[0-9A-Z]{16}\b/g,
  /\b(?:ghp|gho|ghu|ghs|ghr)_[A-Za-z0-9_]{20,}\b/g,
  /\bgithub_pat_[A-Za-z0-9_]{20,}\b/g,
  /\bsk_live_[0-9A-Za-z]{16,}\b/g,
];

function resolveRoot(input) {
  let root =
    process.env.WORKSPACE_ROOT ||
    (typeof input?.cwd === "string" && input.cwd) ||
    process.cwd();
  const base = path.basename(root);
  if (base === "hooks" || base === "scripts") root = path.resolve(root, "../..");
  if (path.basename(root) === ".agents") root = path.resolve(root, "..");
  return root;
}

function redact(text, maxLen) {
  if (typeof text !== "string") return "";
  let out = text.trim();
  for (const re of REDACT_PATTERNS) out = out.replace(re, "[REDACTED]");
  return out.length > maxLen ? out.slice(0, maxLen) : out;
}

function readJsonSafe(filePath) {
  try {
    const parsed = JSON.parse(fs.readFileSync(filePath, "utf8"));
    return parsed && typeof parsed === "object" && !Array.isArray(parsed) ? parsed : {};
  } catch {
    return {};
  }
}

function writeAtomicJson(filePath, data) {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  const tmp = `${filePath}.${process.pid}.${Date.now()}.tmp`;
  try {
    fs.writeFileSync(tmp, JSON.stringify(data, null, 2) + "\n", "utf8");
    fs.renameSync(tmp, filePath);
  } finally {
    if (fs.existsSync(tmp)) fs.unlinkSync(tmp);
  }
}

function normalizeRelFile(root, rawFile) {
  if (!rawFile || typeof rawFile !== "string") return "";
  const abs = path.isAbsolute(rawFile) ? rawFile : path.resolve(root, rawFile);
  const rel = path.relative(root, abs).split(path.sep).join("/");
  if (!rel || rel.startsWith("..") || rel.startsWith(".agents/.cache/")) return "";
  return rel;
}

function isStopEvent(input) {
  const event = input?.hookEventName || input?.hook_event_name || "";
  return event === "Stop" || typeof input?.terminationReason === "string";
}

function buildCheckpoint(prev, input, root) {
  const now = new Date().toISOString();
  const stop = isStopEvent(input);
  const toolName = input?.toolCall?.name || "";
  const gitActive = isGitRepo(root);
  const rawPrompt = typeof input?.lastUserInput === "string" ? input.lastUserInput : "";
  const nextPrompt =
    rawPrompt.trim() && !RESUME_PROMPT_RE.test(rawPrompt)
      ? redact(rawPrompt, 400)
      : prev.lastUserInput || null;

  const relFile = normalizeRelFile(root, extractTargetFilePath(input));
  const prevFiles = Array.isArray(prev.recentFiles) ? prev.recentFiles : [];
  const recentFiles = relFile
    ? [relFile, ...prevFiles.filter((f) => f !== relFile)].slice(0, MAX_RECENT_FILES)
    : prevFiles;

  const cmd = toolName === "run_command" ? extractCommandLine(input) : "";
  const ignoreCmd = !cmd || /checkpoint\.mjs\b/.test(cmd);
  const lastCommand = ignoreCmd
    ? prev.lastCommand || null
    : {
        command: redact(cmd, 240),
        failed: Boolean(input?.error),
        error: input?.error ? redact(String(input.error), 200) : null,
        at: now,
      };

  const stopReason = stop ? input?.terminationReason || "STOP" : prev.stopReason || null;
  const stopError = stop && input?.error ? redact(String(input.error), 300) : null;
  const interrupted = stop ? INTERRUPT_REASONS.has(stopReason) : false;

  return {
    schemaVersion: 1,
    updatedAt: now,
    conversationId: input?.conversationId || prev.conversationId || null,
    branch: gitActive ? getGitBranch(root) : prev.branch || null,
    head: gitActive ? getGitHead(root) : prev.head || null,
    lastUserInput: nextPrompt,
    lastEvent: stop ? "Stop" : "PostToolUse",
    stopReason,
    stopError,
    interrupted,
    recentFiles,
    lastCommand,
  };
}

async function main() {
  const input = await readStdinJson();
  const stop = isStopEvent(input);
  try {
    const root = resolveRoot(input);
    const dest = path.join(root, CHECKPOINT_REL);
    const prev = readJsonSafe(dest);
    const next = buildCheckpoint(prev, input, root);
    writeAtomicJson(dest, next);
  } catch (err) {
    log(`checkpoint-recorder skipped write: ${err.message}`);
  }
  outputJson(stop ? { decision: "allow" } : {});
}

module.exports = { buildCheckpoint, isStopEvent, redact };

if (require.main === module) {
  main().catch((err) => {
    log(`Error in checkpoint-recorder: ${err.message}`);
    outputJson({});
  });
}
