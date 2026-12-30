#!/usr/bin/env node
/**
 * Generates .agents/SKILLS.md — the single skill catalog (mục lục).
 *
 * Why this exists: every `SKILL.md` inside `.agents/skills/` is auto-discovered
 * by the harness and its name + description is injected into the system prompt
 * of every request and every subagent. Sixty-five of those cost ~7k tokens
 * before the model reads the user's first word. Moving the long tail to
 * `.agents/skill-library/` removes that cost, and this catalog replaces the
 * discovery that was lost: one table, read on demand, one skill opened at a time.
 *
 * The group map below is the only curation this file needs. If a skill is added
 * or moved, `--check` fails until the map is updated — the catalog cannot rot
 * silently.
 *
 * Usage:
 *   node .agents/scripts/build-skill-index.mjs           # write SKILLS.md
 *   node .agents/scripts/build-skill-index.mjs --check   # verify, no write
 */

"use strict";

import fs from "node:fs";
import path from "node:path";
import ownership from "./derived-state.cjs";

const HOT_DIR = ".agents/skills";
const COLD_DIR = ".agents/skill-library";
const CATALOG = ".agents/catalog.json";
const OUTPUT = ".agents/SKILLS.md";
const MAX_WHEN_CHARS = 120;

/**
 * Skills allowed to stay in the indexed tier. Everything else belongs in the
 * library. Used by `--prune` to clean up projects that were installed before
 * the two-tier split: their old copies still sit in `.agents/skills/` and would
 * be re-indexed on every request.
 */
const HOT_NAMES = new Set([
  "intake-classifier",
  "ponytail",
  "skills-index",
  "command-continue-project",
  "command-generate-backlog",
  "command-git-push",
  "command-skill-setup",
  "command-update",
]);

/** Cold skills, grouped by the phase where a developer reaches for them. */
const GROUPS = {
  "Intake & Business Analysis": [
    "domain-baseline",
    "grilling",
    "wayfinder",
  ],
  "Planning & Architecture": [
    "technical-planning",
    "codebase-design",
    "prototype",
  ],
  Implementation: [
    "implementation-orchestrator",
    "diagnosing-bugs",
    "resolving-merge-conflicts",
  ],
  "UI, Review & Docs": [
    "design-taste",
    "technical-documentation",
    "verification-before-completion",
  ],
  "Minimal code (ponytail)": [
    "ponytail-review",
  ],
  "Productivity & meta": [
    "wait-what",
    "handoff",
  ],
};

/** Highest-value rows: symptom first, because that is how a model notices it needs one. */
const PICK_FAST = [
  ["New request, unclear size or scope", "intake-classifier"],
  ["Scope is vague, hidden design branches, or need async questionnaire", "grilling"],
  ["Full-lane elicitation, domain model, requirements.md, IEEE 29148 validation, Gate 1 handover", "domain-baseline"],
  ["Multi-session roadmap of decision tickets on an issue tracker", "wayfinder"],
  ["Technical spec.md, plan.md, tasks.md, Gate 2 consistency review, or greenfield scaffold", "technical-planning"],
  ["Design deep modules, clean seams, or wire polyglot boundary linters", "codebase-design"],
  ["Implement an approved Full feature across scoped vertical slices", "implementation-orchestrator"],
  ["Bug reproduced, root cause unknown", "diagnosing-bugs"],
  ["Resolve an in-progress git merge or rebase conflict hunk-by-hunk", "resolving-merge-conflicts"],
  ["Build or review marketing/product UI, motion physics, or a11y without AI slop", "design-taste"],
  ["Over-engineered diff / bloated repo", "ponytail-review"],
  ["Write architecture/feature docs, agent governance, or plain-language text user guides", "technical-documentation"],
  ["Verify lane completion, acceptance criteria, and zero Critical bugs before done", "verification-before-completion"],
  ["Compact active session state and decisions for a fresh agent window", "handoff"],
  ["Unsure which skill or phase applies", "skills-index"],
];

function parseFrontmatter(text) {
  const match = /^---\n([\s\S]*?)\n---\n/.exec(text);
  return match ? match[1] : "";
}

function readField(frontmatter, field) {
  const lines = frontmatter.split("\n");
  const start = lines.findIndex((line) => line.startsWith(`${field}:`));
  if (start === -1) return "";
  const collected = [lines[start].slice(field.length + 1)];
  for (let i = start + 1; i < lines.length; i += 1) {
    if (/^[a-zA-Z_-]+:/.test(lines[i])) break;
    collected.push(lines[i]);
  }
  return collected
    .join(" ")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/^[>|]-?\s*/, "")
    .replace(/^"(.*)"$/, "$1")
    .replace(/^'(.*)'$/, "$1");
}

function firstSentence(description) {
  const sentence = description.split(/(?<=[.!?])\s/)[0] || description;
  if (sentence.length <= MAX_WHEN_CHARS) return sentence;
  return `${sentence.slice(0, MAX_WHEN_CHARS).replace(/\s+\S*$/, "")}…`;
}

function readMetadataField(frontmatter, key) {
  const lines = frontmatter.split("\n");
  const start = lines.findIndex((line) => /^metadata:\s*$/.test(line));
  if (start === -1) return "";
  const re = new RegExp(`^[ \\t]+${key}:[ \\t]*(.*)$`);
  for (let i = start + 1; i < lines.length; i += 1) {
    if (/^[a-zA-Z0-9_-]+:/.test(lines[i])) break;
    const match = re.exec(lines[i]);
    if (match) return match[1].trim().replace(/^"(.*)"$/, "$1").replace(/^'(.*)'$/, "$1");
  }
  return "";
}

function collectSkills(dir, { flatOnly = false } = {}) {
  const out = [];
  if (!fs.existsSync(dir)) return out;
  for (const group of fs.readdirSync(dir).sort()) {
    const groupDir = path.posix.join(dir, group);
    ownership.resolve(process.cwd(),groupDir);
    if (!fs.statSync(groupDir).isDirectory()) continue;
    const hasDirectSkill = fs.existsSync(path.posix.join(groupDir, "SKILL.md"));
    if (flatOnly && !hasDirectSkill) continue;
    const names = hasDirectSkill ? [""] : fs.readdirSync(groupDir).sort();
    for (const child of names) {
      const name = child || group;
      const skillDir = child ? path.posix.join(groupDir,child) : groupDir;
      ownership.resolve(process.cwd(),skillDir);
      if (!fs.statSync(skillDir).isDirectory()) continue;
      const skillFile = path.posix.join(skillDir, "SKILL.md");
      ownership.resolve(process.cwd(),skillFile);
      if (!fs.existsSync(skillFile)) continue;
      const frontmatter = parseFrontmatter(fs.readFileSync(skillFile, "utf8"));
      out.push({
        name,
        group: child ? group : "",
        path: skillFile,
        description: readField(frontmatter, "description"),
        invocation: readField(frontmatter, "invocation") || readMetadataField(frontmatter, "invocation"),
      });
    }
  }
  return out;
}

function escapeCell(value) {
  return value.replace(/\|/g, "\\|");
}

function render() {
  const hot = collectSkills(HOT_DIR, { flatOnly: true });
  const cold = collectSkills(COLD_DIR);
  const coldByName = new Map(cold.map((skill) => [skill.name, skill]));
  const grouped = new Set(Object.values(GROUPS).flat());

  // Optional stack packs (flutter, swift, go, ...) land in the library when the
  // user installs them. They are not part of the shipped catalog, so they are
  // listed separately instead of failing the check. A stale GROUPS entry is
  // still an error: that is how a rename gets caught.
  const errors = [];
  for (const name of grouped) {
    if (!coldByName.has(name)) errors.push(`group map points at a missing skill: ${name}`);
  }
  const installedPacks = cold
    .filter((skill) => !grouped.has(skill.name))
    .sort((a, b) => a.name.localeCompare(b.name));
  if (errors.length > 0) {
    console.error("Skill catalog is out of sync:");
    for (const error of errors) console.error(`  - ${error}`);
    console.error("\nUpdate GROUPS in .agents/scripts/build-skill-index.mjs.");
    process.exit(1);
  }

  const lines = [];
  lines.push("# Skill Catalog (mục lục)");
  lines.push("");
  lines.push("> Read this file when you need to pick a skill — it is **not** injected into");
  lines.push("> the system prompt. Then open exactly one `SKILL.md` from the path column.");
  lines.push("> Never load the whole library.");
  lines.push("");
  lines.push("| Tier | Location | Cost | Contents |");
  lines.push("| --- | --- | --- | --- |");
  lines.push(
    `| Hot | \`${HOT_DIR}/\` | name + description on every request | ${hot.length} entry points and slash commands |`,
  );
  lines.push(`| Cold | \`${COLD_DIR}/\` | zero until read | ${cold.length} on-demand skills |`);
  lines.push("");
  lines.push(
    `Regenerate with \`node .agents/scripts/build-skill-index.mjs\`; verify with \`--check\`.`,
  );
  lines.push("");

  lines.push("## Pick fast (symptom → skill)");
  lines.push("");
  lines.push("| Symptom | Skill |");
  lines.push("| --- | --- |");
  for (const [symptom, skill] of PICK_FAST) {
    lines.push(`| ${escapeCell(symptom)} | \`${skill}\` |`);
  }
  lines.push("");

  lines.push(`## Hot set — already in the system prompt (${hot.length})`);
  lines.push("");
  lines.push("| Skill | When | Path |");
  lines.push("| --- | --- | --- |");
  for (const skill of hot) {
    lines.push(
      `| \`${skill.name}\` | ${escapeCell(firstSentence(skill.description))} | \`${skill.path}\` |`,
    );
  }
  lines.push("");

  for (const [groupName, names] of Object.entries(GROUPS)) {
    lines.push(`## ${groupName} (${names.length})`);
    lines.push("");
    lines.push("| Skill | When | Path |");
    lines.push("| --- | --- | --- |");
    for (const name of names) {
      const skill = coldByName.get(name);
      lines.push(
        `| \`${name}\` | ${escapeCell(firstSentence(skill.description))} | \`${skill.path}\` |`,
      );
    }
    lines.push("");
  }

  if (installedPacks.length > 0) {
    lines.push(`## Installed packs — not in the shipped catalog (${installedPacks.length})`);
    lines.push("");
    lines.push(
      "Added by the installer from `optional-stack-skills/`. Read one when the",
    );
    lines.push("project's stack matches; they are cold, so they cost nothing until then.");
    lines.push("");
    lines.push("| Skill | When | Path |");
    lines.push("| --- | --- | --- |");
    for (const skill of installedPacks) {
      lines.push(
        `| \`${skill.name}\` | ${escapeCell(firstSentence(skill.description))} | \`${skill.path}\` |`,
      );
    }
    lines.push("");
  }

  lines.push("## How to use a cold skill");
  lines.push("");
  lines.push("1. Find the row that matches the situation (or the symptom in *Pick fast*).");
  lines.push("2. Read that one `SKILL.md` with the file-read tool.");
  lines.push("3. Follow it. Do not read sibling skills unless it explicitly points at one.");
  lines.push("4. A cold skill has no `skill` tool entry — the file read **is** the load.");
  lines.push("");

  return { content: lines.join("\n"), hot, cold };
}

function findStaleHotCopies() {
  const stale = [];
  if (!fs.existsSync(HOT_DIR) || !fs.existsSync(COLD_DIR)) return stale;

  // Match by name, not by group: a skill may have moved groups or flattened
  // between framework versions, and the duplicate is still a duplicate.
  const coldNames = new Set(collectSkills(COLD_DIR).map((skill) => skill.name));

  for (const entry of fs.readdirSync(HOT_DIR)) {
    const entryDir = path.posix.join(HOT_DIR, entry);
    ownership.resolve(process.cwd(), entryDir);
    if (!fs.statSync(entryDir).isDirectory()) continue;
    if (fs.existsSync(path.posix.join(entryDir, "SKILL.md"))) {
      if (!HOT_NAMES.has(entry) && coldNames.has(entry)) stale.push(entryDir);
      continue;
    }
    for (const name of fs.readdirSync(entryDir)) {
      const dir = path.posix.join(entryDir, name);
      if (!fs.statSync(dir).isDirectory()) continue;
      if (!fs.existsSync(path.posix.join(dir, "SKILL.md"))) continue;
      if (HOT_NAMES.has(name)) continue;
      if (coldNames.has(name)) stale.push(dir);
    }
  }
  return stale;
}

/**
 * Legacy nested hot skills (`.agents/skills/<group>/<name>/SKILL.md`) are not
 * discoverable under the flat Agent Skills standard. When a flat counterpart
 * exists (or the skill is in HOT_NAMES), record it for safe hash-verified pruning.
 */
function findLegacyNestedHotCopies() {
  const legacy = [];
  if (!fs.existsSync(HOT_DIR)) return legacy;

  for (const group of fs.readdirSync(HOT_DIR).sort()) {
    const groupDir = path.posix.join(HOT_DIR, group);
    ownership.resolve(process.cwd(), groupDir);
    if (!fs.statSync(groupDir).isDirectory()) continue;
    if (fs.existsSync(path.posix.join(groupDir, "SKILL.md"))) continue;
    for (const name of fs.readdirSync(groupDir).sort()) {
      const dir = path.posix.join(groupDir, name);
      ownership.resolve(process.cwd(), dir);
      if (!fs.statSync(dir).isDirectory()) continue;
      if (!fs.existsSync(path.posix.join(dir, "SKILL.md"))) continue;
      const flatSkill = path.posix.join(HOT_DIR, name, "SKILL.md");
      if (fs.existsSync(flatSkill) || HOT_NAMES.has(name)) {
        legacy.push({ dir, groupDir, name });
      }
    }
  }
  return legacy;
}

/**
 * Optional stack packs (flutter, swift, go, ...) used to be installed into the
 * hot tier. On projects installed before the split they are still there and are
 * re-indexed on every request. The catalog is the source of truth for where a
 * pack belongs, so relocate exactly those and nothing else — a skill the user
 * added by hand is never moved.
 */
function readCatalog(file) {
  const data = JSON.parse(fs.readFileSync(ownership.resolve(process.cwd(),file),"utf8"));
  if (!ownership.object(data) || !Array.isArray(data.items)) throw new Error("Invalid catalog");
  const ids = new Set();
  const destinations = [];
  for (const item of data.items) {
    if (!ownership.object(item) || typeof item.id !== "string" || !item.id || ids.has(item.id)) throw new Error("Invalid/duplicate catalog ID");
    ids.add(item.id);
    if (!(item.target_type === "mcp" && /^https:\/\//.test(item.source_path))) ownership.relative(item.source_path);
    ownership.relative(item.target_path);
    ownership.resolve(process.cwd(),item.target_path,false);
    if (fs.existsSync(item.source_path)) {
      ownership.resolve(process.cwd(),item.source_path);
      const files = fs.statSync(item.source_path).isDirectory() ? treeFiles(item.source_path) : [item.source_path];
      for (const source of files) {
        const target = item.target_path + source.slice(item.source_path.length);
        if (destinations.includes(target)) throw new Error(`Overlapping catalog file: ${target}`);
        destinations.push(target);
      }
    }
    if (item.included_in_core && item.source_path !== item.target_path) throw new Error("Invalid core catalog mapping");
  }
  return data;
}
function optionalPackTargets() {
  const file = fs.existsSync("optional-stack-skills/catalog.json") ? "optional-stack-skills/catalog.json" : CATALOG;
  if (!fs.existsSync(file)) return new Map();
  return new Map(readCatalog(file).items.filter(item => item.target_path.startsWith(`${COLD_DIR}/`)).map(item => [item.id,item.target_path]));
}
function registryHashes() {
  const file = ownership.resolve(process.cwd(),".agents/workflow-source.json");
  if (!fs.existsSync(file)) return {};
  const data = JSON.parse(fs.readFileSync(file,"utf8"));
  if (!ownership.object(data) || (data.schemaVersion !== undefined && data.schemaVersion !== 2)) throw new Error("Invalid source registry");
  const hashes = data.fileHashes || data.manifest || {};
  if (!ownership.object(hashes)) throw new Error("Invalid registry hashes");
  for (const [key, hash] of Object.entries(hashes)) {
    const pieces = key.split("=>");
    if (pieces.length > 2 || !/^[a-f0-9]{64}$/.test(hash)) throw new Error("Invalid registry hash");
    for (const rel of pieces) ownership.relative(rel);
  }
  return hashes;
}
function treeFiles(dir) {
  ownership.resolve(process.cwd(),dir);
  return fs.readdirSync(dir).flatMap(name => {
    const rel = `${dir}/${name}`;
    ownership.resolve(process.cwd(),rel);
    return fs.statSync(rel).isDirectory() ? treeFiles(rel) : [rel];
  });
}
function provenTree(dir, hashes) {
  return treeFiles(dir).every(file => ownership.hash(fs.readFileSync(file)) === hashes[file]);
}
function pruneStaleHotCopies(quiet, hashes, targets) {
  let conflicts = 0;
  let updated = 0;
  for (const { dir, groupDir } of findLegacyNestedHotCopies()) {
    if (!provenTree(dir, hashes)) {
      conflicts++;
      console.log(`Kept customized legacy hot tree: ${dir}`);
      continue;
    }
    fs.rmSync(dir, { recursive: true });
    if (fs.existsSync(groupDir) && fs.readdirSync(groupDir).length === 0) {
      fs.rmdirSync(groupDir);
    }
    updated++;
  }
  for (const dir of findStaleHotCopies()) {
    const name = path.posix.basename(dir);
    const cold = collectSkills(COLD_DIR).find(skill => skill.name === name);
    const destination = path.posix.dirname(cold.path);
    const hotFiles = treeFiles(dir);
    const coldFiles = treeFiles(destination);
    const equal = hotFiles.length === coldFiles.length && hotFiles.every(file => {
      const counterpart = destination + file.slice(dir.length);
      return fs.existsSync(counterpart) && fs.lstatSync(counterpart).isFile() && fs.readFileSync(file).equals(fs.readFileSync(counterpart));
    });
    if (!equal || !provenTree(dir,hashes)) { conflicts++; console.log(`Kept unverified/differing hot tree: ${dir}`); continue; }
    fs.rmSync(dir,{recursive:true});
    const parentDir = path.posix.dirname(dir);
    if (parentDir !== HOT_DIR && fs.existsSync(parentDir) && fs.readdirSync(parentDir).length === 0) {
      fs.rmdirSync(parentDir);
    }
    updated++;
  }
  for (const skill of collectSkills(HOT_DIR)) {
    const target = targets.get(skill.name);
    const dir = path.posix.dirname(skill.path);
    if (HOT_NAMES.has(skill.name) || !target || fs.existsSync(target)) continue;
    if (!provenTree(dir,hashes)) { conflicts++; console.log(`Kept unverified hot tree: ${dir}`); continue; }
    ownership.resolve(process.cwd(),target);
    fs.mkdirSync(path.dirname(target),{recursive:true});
    fs.renameSync(dir,target);
    updated++;
  }
  return {updated,conflicts};
}
function mirrorCatalog(write) {
  const source = "optional-stack-skills/catalog.json";
  readCatalog(source);
  const content = fs.readFileSync(source);
  if (write) ownership.atomic(ownership.resolve(process.cwd(),CATALOG),content);
  else if (!fs.existsSync(CATALOG) || !fs.readFileSync(CATALOG).equals(content)) throw new Error("Runtime catalog mirror is stale; run --catalog-write in the framework source checkout");
}

function main() {
  const rootIndex = process.argv.indexOf("--root");
  if (rootIndex !== -1) process.chdir(process.argv[rootIndex + 1]);
  const stateRel = ".agents/derived-state-index.json";
  const state = ownership.load(process.cwd(),stateRel,rel => rel === OUTPUT);
  const hashes = registryHashes();
  const targets = optionalPackTargets();
  ownership.resolve(process.cwd(),OUTPUT);
  if (process.argv.includes("--validate-only")) return;
  if (process.argv.includes("--catalog-check") || process.argv.includes("--catalog-write")) {
    mirrorCatalog(process.argv.includes("--catalog-write"));
    return;
  }
  const checkOnly = process.argv.includes("--check");
  const prune = process.argv.includes("--prune");
  const quiet = process.argv.includes("--quiet");

  // Always regenerate after pruning, even when nothing was removed: a stale
  // catalog (a description edited without a re-run) must not survive an install.
  const normalized = prune && !checkOnly ? pruneStaleHotCopies(quiet,hashes,targets) : {updated:0,conflicts:0};

  const { content, hot, cold } = render();

  if (checkOnly) {
    if (fs.existsSync("optional-stack-skills/catalog.json")) mirrorCatalog(false);
    if (!fs.existsSync(OUTPUT)) {
      console.error(`${OUTPUT} is missing. Run without --check to generate it.`);
      process.exit(1);
    }
    if (fs.readFileSync(OUTPUT, "utf8") !== content) {
      console.error(`${OUTPUT} is stale. Run without --check to regenerate.`);
      process.exit(1);
    }
    // The hot set is the only part that costs tokens on every request and every
    // subagent. Guard it so a new skill cannot quietly join the expensive tier.
    const hotChars = hot.reduce((sum, skill) => sum + skill.name.length + skill.description.length, 0);
    if (hot.length > 12 || hotChars > 2500) {
      console.error(
        `Hot set is too large: ${hot.length} skills, ${hotChars} chars. ` +
          "Move non-command skills to .agents/skill-library/ (limit: 12 skills, 2500 chars).",
      );
      process.exit(1);
    }
    if (!quiet) {
      console.log(`OK: ${OUTPUT} covers ${hot.length} hot + ${cold.length} cold skills.`);
    }
    const stale = findStaleHotCopies();
    if (stale.length > 0) {
      console.error(
        `${stale.length} skill(s) exist in both tiers and are being indexed twice. ` +
          "Run: node .agents/scripts/build-skill-index.mjs --prune",
      );
      process.exit(1);
    }
    const legacy = findLegacyNestedHotCopies();
    if (legacy.length > 0) {
      console.error(
        `${legacy.length} legacy nested hot skill(s) found under ${HOT_DIR}/<group>/. ` +
          "Run: node .agents/scripts/build-skill-index.mjs --prune",
      );
      process.exit(1);
    }
    return;
  }

  if (!state.outputs[OUTPUT] && hashes[OUTPUT]) state.outputs[OUTPUT] = {kind:"file",source:OUTPUT,hash:hashes[OUTPUT]};
  const written = ownership.write(process.cwd(),OUTPUT,content,OUTPUT,state);
  if (written) ownership.store(process.cwd(),stateRel,state);
  else console.log(`Kept customized or unverified ${OUTPUT}`);
  ownership.summary("index",normalized.updated + Number(written),normalized.conflicts + Number(!written));
  if (!quiet && written) {
    console.log(`Wrote ${OUTPUT} (${hot.length} hot + ${cold.length} cold skills).`);
  }
}

try { main(); }
catch (error) { console.error(`build-skill-index: ${error.message}`); ownership.summary("index",0,0,1); process.exitCode=1; }
