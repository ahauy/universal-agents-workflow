#!/usr/bin/env node
/**
 * Deterministic Session Checkpoint & Recovery Inspector
 *
 * Aggregates 5 read-only disk sources so `/command-resume` (`/resume`) can
 * recover unfinished work on any harness — even after sudden quota exhaustion
 * or crashes where no LLM handoff could be written.
 *
 * Usage:
 *   node .agents/scripts/checkpoint.mjs status [--root DIR] [--json]
 *   node .agents/scripts/checkpoint.mjs clear [--root DIR]
 */

import fs from "node:fs";
import path from "node:path";
import { execSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const CHECKPOINT_REL = path.join(".agents", ".cache", "checkpoint.json");
const ACTIVE_METRICS_REL = path.join(".specify", "metrics", "active.json");
const FEATURES_REL = path.join(".specify", "features");
const HANDOFFS_REL = path.join(".agents", "handoffs");
const ROADMAP_REL = path.join("docs", "PRODUCT_BACKLOG_ROADMAP.md");

function readJsonIfExists(filePath) {
  try {
    const data = JSON.parse(fs.readFileSync(filePath, "utf8"));
    return data && typeof data === "object" && !Array.isArray(data) ? data : null;
  } catch {
    return null;
  }
}

function readTextIfExists(filePath) {
  try {
    return fs.readFileSync(filePath, "utf8");
  } catch {
    return "";
  }
}

function gitCmd(root, args) {
  try {
    return execSync(`git ${args}`, {
      cwd: root,
      encoding: "utf8",
      stdio: ["ignore", "pipe", "ignore"],
    }).trim();
  } catch {
    return "";
  }
}

function inspectFeatureDir(root, slug) {
  const dir = path.join(root, FEATURES_REL, slug);
  const baselinePath = path.join(dir, "baseline.md");
  const planPath = path.join(dir, "plan.md");
  const tasksPath = path.join(dir, "tasks.md");
  const packPath = path.join(dir, "context-pack.md");
  const mtimes = [baselinePath, planPath, tasksPath, packPath]
    .filter((p) => fs.existsSync(p))
    .map((p) => fs.statSync(p).mtimeMs);
  if (mtimes.length === 0) return null;

  const baselineText = readTextIfExists(baselinePath);
  const tasksText = readTextIfExists(tasksPath);
  const doneMatches = tasksText.match(/^\s*-\s*\[[xX]\]\s+.+$/gm) || [];
  const pendingMatches = tasksText.match(/^\s*-\s*\[\s\]\s+.+$/gm) || [];
  const remainingTasks = pendingMatches
    .slice(0, 5)
    .map((line) => line.replace(/^\s*-\s*\[\s\]\s+/, "").trim());

  return {
    slug,
    latestMtimeMs: Math.max(...mtimes),
    hasBaseline: fs.existsSync(baselinePath),
    baselineSignedOff: /SIGNED-OFF/i.test(baselineText),
    hasPlan: fs.existsSync(planPath),
    hasContextPack: fs.existsSync(packPath),
    doneCount: doneMatches.length,
    pendingCount: pendingMatches.length,
    nextTask: remainingTasks[0] || null,
    remainingTasks,
  };
}

function findActiveFeature(root, activeStory) {
  const base = path.join(root, FEATURES_REL);
  if (!fs.existsSync(base)) return null;
  const entries = fs
    .readdirSync(base, { withFileTypes: true })
    .filter((e) => e.isDirectory())
    .map((e) => inspectFeatureDir(root, e.name))
    .filter(Boolean);

  if (activeStory) {
    const exact = entries.find((f) => f.slug === activeStory);
    if (exact && (exact.pendingCount > 0 || !exact.baselineSignedOff || !exact.hasPlan)) {
      return exact;
    }
  }
  const inFlight = entries
    .filter((f) => f.pendingCount > 0 || (f.hasBaseline && !f.baselineSignedOff) || (f.hasBaseline && !f.hasPlan))
    .sort((a, b) => b.latestMtimeMs - a.latestMtimeMs);
  return inFlight[0] || null;
}

function findLatestHandoff(root) {
  const dir = path.join(root, HANDOFFS_REL);
  if (!fs.existsSync(dir)) return null;
  const files = fs
    .readdirSync(dir, { withFileTypes: true })
    .filter((e) => e.isFile() && e.name.endsWith(".md") && e.name.toLowerCase() !== "readme.md")
    .map((e) => {
      const full = path.join(dir, e.name);
      return { name: e.name, full, mtimeMs: fs.statSync(full).mtimeMs };
    })
    .sort((a, b) => b.mtimeMs - a.mtimeMs);
  if (files.length === 0) return null;

  const text = readTextIfExists(files[0].full);
  const titleMatch = /^#\s+(.+)$/m.exec(text);
  const nextSection = text.split(/^##\s+4\.\s+Immediate Next Step.*$/m)[1] || "";
  const nextLines = nextSection
    .split(/^##\s+/m)[0]
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean)
    .slice(0, 3);
  return {
    path: `${HANDOFFS_REL}/${files[0].name}`.split(path.sep).join("/"),
    title: titleMatch ? titleMatch[1].trim() : files[0].name,
    nextSteps: nextLines,
  };
}

function inspectGitAndRoadmap(root) {
  const branch = gitCmd(root, "rev-parse --abbrev-ref HEAD") || null;
  const head = gitCmd(root, "rev-parse --short HEAD") || null;
  const rawStatus = gitCmd(root, "status --porcelain");
  const lines = rawStatus ? rawStatus.split("\n").filter(Boolean) : [];
  const hasConflicts = lines.some((l) => /^(?:UU|AA|DD|AU|UA|DU|UD)\s/.test(l));
  const modifiedFiles = lines.map((l) => l.slice(3).trim()).filter(Boolean);

  const roadmapText = readTextIfExists(path.join(root, ROADMAP_REL));
  const inProgressMatch = /^\s*[-*]\s*\[\/\]\s+(.+)$/m.exec(roadmapText);
  return {
    branch,
    head,
    dirtyCount: modifiedFiles.length,
    hasConflicts,
    modifiedFiles: modifiedFiles.slice(0, 12),
    inProgressStory: inProgressMatch ? inProgressMatch[1].trim() : null,
  };
}

function decideAction({ checkpoint, activeMetrics, activeFeature, latestHandoff, git }) {
  if (git.hasConflicts) return "resolve_conflicts";
  if (activeFeature && activeFeature.hasBaseline && !activeFeature.baselineSignedOff) {
    return "await_gate_1";
  }
  if (
    activeFeature &&
    activeFeature.baselineSignedOff &&
    (!activeFeature.hasPlan || activeFeature.doneCount + activeFeature.pendingCount === 0)
  ) {
    return "await_gate_2";
  }
  const hasActiveWork =
    Boolean(activeFeature && activeFeature.pendingCount > 0) ||
    Boolean(activeMetrics) ||
    Boolean(checkpoint && checkpoint.interrupted) ||
    Boolean(checkpoint && Array.isArray(checkpoint.recentFiles) && checkpoint.recentFiles.length > 0 && git.dirtyCount > 0) ||
    Boolean(git.inProgressStory) ||
    Boolean(latestHandoff);
  return hasActiveWork ? "resume_now" : "idle";
}

export function collectCheckpointStatus(rootInput = process.cwd()) {
  const root = path.resolve(rootInput);
  const checkpoint = readJsonIfExists(path.join(root, CHECKPOINT_REL));
  const activeMetrics = readJsonIfExists(path.join(root, ACTIVE_METRICS_REL));
  const activeFeature = findActiveFeature(root, activeMetrics?.story || null);
  const latestHandoff = findLatestHandoff(root);
  const git = inspectGitAndRoadmap(root);
  const recommendedAction = decideAction({ checkpoint, activeMetrics, activeFeature, latestHandoff, git });
  return {
    root,
    recommendedAction,
    checkpoint,
    activeMetrics,
    activeFeature,
    latestHandoff,
    git,
  };
}

export function clearCheckpoint(rootInput = process.cwd()) {
  const target = path.join(path.resolve(rootInput), CHECKPOINT_REL);
  if (!fs.existsSync(target)) return false;
  fs.rmSync(target, { force: true });
  return true;
}

export function formatStatusText(status) {
  const { recommendedAction, checkpoint, activeMetrics, activeFeature, latestHandoff, git } = status;
  const lane = activeMetrics?.lane || (activeFeature ? "full" : "unknown");
  const story = activeMetrics?.story || activeFeature?.slug || git.inProgressStory || "none";
  const stopLabel = checkpoint?.stopReason
    ? `${checkpoint.stopReason}${checkpoint.interrupted ? " (INTERRUPTED)" : ""}${checkpoint.stopError ? `: ${checkpoint.stopError}` : ""}`
    : "no auto-checkpoint recorded";
  const progress = activeFeature
    ? `${activeFeature.doneCount}/${activeFeature.doneCount + activeFeature.pendingCount} tasks done; next: ${activeFeature.nextTask || "none"}`
    : checkpoint?.recentFiles?.length
      ? `recent files: ${checkpoint.recentFiles.slice(0, 4).join(", ")}`
      : "no active feature task list";
  const lines = [
    `UAW Resume Status: ${recommendedAction}`,
    `  Branch & Tree : ${git.branch || "N/A"} @ ${git.head || "none"} (${git.dirtyCount} dirty${git.hasConflicts ? ", CONFLICTS" : ""})`,
    `  Lane & Target : ${lane} / ${story}`,
    `  Last Session  : ${stopLabel}${checkpoint?.lastUserInput ? ` | prompt: "${checkpoint.lastUserInput.slice(0, 120)}"` : ""}`,
    `  Progress      : ${progress}`,
  ];
  if (checkpoint?.lastCommand) {
    lines.push(
      `  Last Command  : ${checkpoint.lastCommand.command} (${checkpoint.lastCommand.failed ? "FAILED" : "ok"})`,
    );
  }
  if (latestHandoff) {
    lines.push(`  Latest Handoff: ${latestHandoff.path} (${latestHandoff.title})`);
  }
  return lines.join("\n") + "\n";
}

function parseArgs(argv) {
  const opts = { command: "status", root: process.cwd(), json: false, help: false };
  const positional = [];
  for (let i = 0; i < argv.length; i += 1) {
    const a = argv[i];
    if (a === "--root" && argv[i + 1]) opts.root = argv[++i];
    else if (a === "--json") opts.json = true;
    else if (a === "--help" || a === "-h") opts.help = true;
    else positional.push(a);
  }
  if (positional[0]) opts.command = positional[0];
  return opts;
}

function main() {
  const opts = parseArgs(process.argv.slice(2));
  if (opts.help) {
    process.stdout.write("Usage: node .agents/scripts/checkpoint.mjs <status|clear> [--root DIR] [--json]\n");
    return 0;
  }
  if (opts.command === "clear") {
    const removed = clearCheckpoint(opts.root);
    process.stdout.write(removed ? "Cleared .agents/.cache/checkpoint.json\n" : "No checkpoint file to clear.\n");
    return 0;
  }
  const status = collectCheckpointStatus(opts.root);
  process.stdout.write(opts.json ? JSON.stringify(status, null, 2) + "\n" : formatStatusText(status));
  return 0;
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) process.exit(main());
