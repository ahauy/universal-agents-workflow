#!/usr/bin/env node
/**
 * Layer 1 Static Framework Integrity Gate
 *
 * Usage:
 *   node .agents/scripts/check-framework.mjs [--root DIR] [--json]
 *
 * Exits 0 when all checks pass, 1 on any violation. Zero external dependencies.
 */

import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const SEMVER_RE = /^\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?(?:\+[0-9A-Za-z.-]+)?$/;
const VALID_TARGET_TYPES = new Set(["skill", "rule", "agent", "config", "mcp"]);
const PLACEHOLDER_RE = /[<>*{}$]/;
const JS_EXTS = new Set([".js", ".mjs", ".cjs"]);

const ROOT_DOC_FILES = [
  "AGENTS.md",
  "GEMINI.md",
  "CONTEXT.md",
  "README.md",
  ".agents/AGENTS.md",
  ".agents/SKILLS.md",
];

const PY_AST_SNIPPET = [
  "import ast, sys",
  "errors = []",
  "for p in sys.argv[1:]:",
  "    try:",
  "        with open(p, 'r', encoding='utf-8') as f:",
  "            ast.parse(f.read(), filename=p)",
  "    except Exception as exc:",
  "        errors.append(f'{p}: {exc}')",
  "if errors:",
  "    sys.stderr.write('\\n'.join(errors) + '\\n')",
  "    sys.exit(1)",
].join("\n");

function toPosix(relPath) {
  return relPath.split(path.sep).join("/");
}

function isPlainObject(value) {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

function isNonEmptyString(value) {
  return typeof value === "string" && value.trim().length > 0;
}

function readJsonFile(filePath) {
  const raw = fs.readFileSync(filePath, "utf8");
  return JSON.parse(raw);
}

function walkFiles(dir, predicate, maxDepth = Infinity, depth = 0) {
  if (!fs.existsSync(dir) || depth > maxDepth) return [];
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  const results = [];
  for (const entry of entries) {
    if (entry.name === ".git" || entry.name === "node_modules" || entry.name === "__pycache__") {
      continue;
    }
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...walkFiles(full, predicate, maxDepth, depth + 1));
    } else if (predicate(full, entry.name)) {
      results.push(full);
    }
  }
  return results.sort();
}

function checkVersion(root) {
  const violations = [];
  const filePath = path.join(root, "version.json");
  if (!fs.existsSync(filePath)) {
    return ["version.json is missing"];
  }
  let data;
  try {
    data = readJsonFile(filePath);
  } catch (err) {
    return [`version.json is invalid JSON: ${err.message}`];
  }
  if (!isPlainObject(data)) {
    return ["version.json must be a JSON object"];
  }
  if (!isNonEmptyString(data.version) || !SEMVER_RE.test(data.version.trim())) {
    violations.push(`version.json has invalid semver version: ${JSON.stringify(data.version)}`);
  }
  if (!isNonEmptyString(data.releaseDate)) {
    violations.push("version.json requires a non-empty releaseDate");
  }
  if (!isNonEmptyString(data.highlights)) {
    violations.push("version.json requires non-empty highlights");
  }
  if (!isNonEmptyString(data.changelogUrl)) {
    violations.push("version.json requires a non-empty changelogUrl");
  }
  return violations;
}

function validateCatalogItem(root, item, seenIds) {
  if (!isPlainObject(item) || !isNonEmptyString(item.id)) {
    return ["catalog item missing non-empty string id"];
  }
  const issues = [];
  if (seenIds.has(item.id)) {
    issues.push(`duplicate catalog item id: ${item.id}`);
  }
  seenIds.add(item.id);
  if (!VALID_TARGET_TYPES.has(item.target_type)) {
    issues.push(`catalog item ${item.id} has invalid target_type: ${item.target_type}`);
  }
  const needsFile = item.target_type !== "mcp";
  const missingSource =
    needsFile && (!isNonEmptyString(item.source_path) || !fs.existsSync(path.resolve(root, item.source_path)));
  if (missingSource) {
    issues.push(`catalog item ${item.id} source_path not found: ${item.source_path}`);
  }
  return issues;
}

function validateCatalogItems(root, items) {
  const seenIds = new Set();
  return items.flatMap((item) => validateCatalogItem(root, item, seenIds));
}

function checkCatalog(root) {
  const violations = [];
  const runtimePath = path.join(root, ".agents", "catalog.json");
  const authorityPath = path.join(root, "optional-stack-skills", "catalog.json");
  if (!fs.existsSync(runtimePath)) {
    return [".agents/catalog.json is missing"];
  }
  let runtimeData;
  try {
    runtimeData = readJsonFile(runtimePath);
  } catch (err) {
    return [`.agents/catalog.json is invalid JSON: ${err.message}`];
  }
  if (fs.existsSync(authorityPath)) {
    try {
      readJsonFile(authorityPath);
    } catch (err) {
      violations.push(`optional-stack-skills/catalog.json is invalid JSON: ${err.message}`);
    }
    const runtimeBytes = fs.readFileSync(runtimePath);
    const authorityBytes = fs.readFileSync(authorityPath);
    if (!runtimeBytes.equals(authorityBytes)) {
      violations.push(".agents/catalog.json is not byte-identical to optional-stack-skills/catalog.json");
    }
  }
  if (!isPlainObject(runtimeData) || !Array.isArray(runtimeData.items)) {
    violations.push(".agents/catalog.json must contain an items array");
    return violations;
  }
  return [...violations, ...validateCatalogItems(root, runtimeData.items)];
}

function extractEntryCommands(entry) {
  if (!isPlainObject(entry)) return [];
  const defs = Array.isArray(entry.hooks) ? entry.hooks : [entry];
  return defs
    .filter((def) => isPlainObject(def) && typeof def.command === "string")
    .map((def) => def.command);
}

function collectHookCommands(hooksConfig) {
  const eventMaps = Object.values(hooksConfig).filter(isPlainObject);
  const entryLists = eventMaps.flatMap((events) => Object.values(events).filter(Array.isArray));
  return entryLists.flatMap((entries) => entries.flatMap(extractEntryCommands));
}

function findMissingHookScripts(root, cmd) {
  const matches = [...cmd.matchAll(/scripts\/hooks\/([^\s"']+)/g)];
  return matches
    .filter((m) => !fs.existsSync(path.join(root, ".agents", "scripts", "hooks", m[1])))
    .map((m) => `.agents/hooks.json references missing script: scripts/hooks/${m[1]}`);
}

function checkHooks(root) {
  const hooksPath = path.join(root, ".agents", "hooks.json");
  if (!fs.existsSync(hooksPath)) {
    return [".agents/hooks.json is missing"];
  }
  let data;
  try {
    data = readJsonFile(hooksPath);
  } catch (err) {
    return [`.agents/hooks.json is invalid JSON: ${err.message}`];
  }
  if (!isPlainObject(data)) {
    return [".agents/hooks.json must be a JSON object"];
  }
  return collectHookCommands(data).flatMap((cmd) => findMissingHookScripts(root, cmd));
}

function stripMarkdownCode(markdown) {
  return markdown
    .replace(/```[\s\S]*?```|~~~[\s\S]*?~~~/g, "")
    .replace(/``[^`\n]+``|`[^`\n]+`/g, "");
}

function normalizeRelativeHref(rawHref) {
  const token = rawHref.trim().split(/\s+/)[0].replace(/^<|>$/g, "");
  const clean = token.split("#")[0].split("?")[0];
  if (!clean || clean.includes("://")) return null;
  if (/^(?:mailto:|tel:|data:)/i.test(clean)) return null;
  if (PLACEHOLDER_RE.test(clean)) return null;
  return clean;
}

function collectInstructionMarkdownFiles(root) {
  const files = ROOT_DOC_FILES
    .map((rel) => path.join(root, rel))
    .filter((abs) => fs.existsSync(abs));
  const isMd = (_full, name) => name.endsWith(".md");
  const isSkill = (_full, name) => name === "SKILL.md";
  return [
    ...files,
    ...walkFiles(path.join(root, ".agents", "docs"), isMd, 0),
    ...walkFiles(path.join(root, ".agents", "skills"), isSkill, 2),
    ...walkFiles(path.join(root, ".agents", "skill-library"), isSkill, 2),
    ...walkFiles(path.join(root, ".agents", "rules"), isMd),
    ...walkFiles(path.join(root, "docs"), isMd),
    ...walkFiles(path.join(root, "adr"), isMd, 0),
  ];
}

function findBrokenLinksInFile(root, filePath) {
  const cleaned = stripMarkdownCode(fs.readFileSync(filePath, "utf8"));
  const relFile = toPosix(path.relative(root, filePath));
  const matches = [...cleaned.matchAll(/(?<!!)\[[^\]]*\]\(([^)]+)\)/g)];
  const violations = [];
  for (const match of matches) {
    const targetRel = normalizeRelativeHref(match[1]);
    if (!targetRel) continue;
    const resolved = path.resolve(path.dirname(filePath), targetRel);
    if (!fs.existsSync(resolved)) {
      violations.push(`broken relative link in ${relFile}: ${match[1].trim()}`);
    }
  }
  return violations;
}

function checkMarkdownLinks(root) {
  return collectInstructionMarkdownFiles(root).flatMap((filePath) =>
    findBrokenLinksInFile(root, filePath),
  );
}

function discoverSkillFiles(root) {
  const isSkill = (_full, name) => name === "SKILL.md";
  const hot = walkFiles(path.join(root, ".agents", "skills"), isSkill, 2);
  const cold = walkFiles(path.join(root, ".agents", "skill-library"), isSkill, 2);
  return [...hot, ...cold]
    .map((abs) => toPosix(path.relative(root, abs)))
    .filter((rel) => /^\.agents\/(?:skills|skill-library)\/[^/]+\/[^/]+\/SKILL\.md$/.test(rel))
    .sort();
}

function checkSkillOrphans(root) {
  const indexPath = path.join(root, ".agents", "SKILLS.md");
  if (!fs.existsSync(indexPath)) {
    return [".agents/SKILLS.md is missing"];
  }
  const indexText = fs.readFileSync(indexPath, "utf8");
  const diskSkills = discoverSkillFiles(root);
  const indexedMatches = indexText.match(/\.agents\/(?:skills|skill-library)\/[^\s`|)]+\/SKILL\.md/g) || [];
  const indexedSet = new Set(indexedMatches);
  const violations = [];

  for (const rel of diskSkills) {
    if (!indexedSet.has(rel)) {
      violations.push(`orphan skill missing from .agents/SKILLS.md: ${rel}`);
    }
  }
  for (const rel of indexedSet) {
    if (!fs.existsSync(path.join(root, rel))) {
      violations.push(`.agents/SKILLS.md references missing skill: ${rel}`);
    }
  }
  return violations;
}

const SKILL_FRONTMATTER_KEYS = new Set(["name", "description", "license", "compatibility", "metadata", "allowed-tools"]);
const SKILL_NAME_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

function readSkillFrontmatter(file) {
  const match = /^---\r?\n([\s\S]*?)\r?\n---\r?\n/.exec(fs.readFileSync(file, "utf8"));
  if (!match) return null;
  const lines = match[1].split(/\r?\n/);
  const keys = lines.map((l) => /^([A-Za-z0-9_-]+):/.exec(l)).filter(Boolean).map((m) => m[1]);
  const field = (key) => {
    const start = lines.findIndex((l) => l.startsWith(`${key}:`));
    if (start === -1) return "";
    const parts = [lines[start].slice(key.length + 1)];
    for (let i = start + 1; i < lines.length && !/^[A-Za-z0-9_-]+:/.test(lines[i]); i += 1) parts.push(lines[i]);
    return parts.join(" ").replace(/\s+/g, " ").trim().replace(/^[>|]-?\s*/, "").replace(/^"(.*)"$/, "$1").replace(/^'(.*)'$/, "$1");
  };
  return { keys, name: field("name"), description: field("description") };
}

/** Harnesses (Antigravity, Codex, Gemini CLI, Claude Code) only scan `.agents/skills/<name>/SKILL.md`. */
function checkSkillDiscovery(root) {
  const violations = [];
  const base = path.join(root, ".agents", "skills");
  if (!fs.existsSync(base)) return violations;
  for (const entry of fs.readdirSync(base, { withFileTypes: true })) {
    if (!entry.isDirectory()) continue;
    const rel = `.agents/skills/${entry.name}`;
    const file = path.join(base, entry.name, "SKILL.md");
    if (!fs.existsSync(file)) {
      violations.push(`not discoverable (nested/category dir without SKILL.md): ${rel}`);
      continue;
    }
    const fm = readSkillFrontmatter(file);
    if (!fm) {
      violations.push(`${rel}/SKILL.md has no YAML frontmatter`);
      continue;
    }
    if (fm.name !== entry.name) violations.push(`${rel}: name "${fm.name}" must equal directory name`);
    if (!SKILL_NAME_RE.test(fm.name) || fm.name.length > 64) violations.push(`${rel}: invalid skill name "${fm.name}"`);
    if (!fm.description || fm.description.length > 1024) violations.push(`${rel}: description must be 1..1024 chars (got ${fm.description.length})`);
    for (const key of fm.keys) {
      if (!SKILL_FRONTMATTER_KEYS.has(key)) violations.push(`${rel}: frontmatter key "${key}" is not in the Agent Skills standard (move it under metadata)`);
    }
  }
  return violations;
}

const WRITE_HOOK_RE = /secret-leak-blocker|config-protection|auto-format-on-edit|post-edit-quality-check|prisma-safety-guard/;

/** Write-side guards must match the current Antigravity edit tools, not only legacy names. */
function checkHookMatchers(root) {
  const violations = [];
  const hooksPath = path.join(root, ".agents", "hooks.json");
  if (!fs.existsSync(hooksPath)) return violations;
  let config;
  try {
    config = readJsonFile(hooksPath);
  } catch {
    return violations; // checkHooks reports invalid JSON
  }
  for (const [hookName, spec] of Object.entries(config)) {
    if (!isPlainObject(spec)) continue;
    for (const event of ["PreToolUse", "PostToolUse"]) {
      for (const group of Array.isArray(spec[event]) ? spec[event] : []) {
        const commands = extractEntryCommands(group).join(" ");
        if (!WRITE_HOOK_RE.test(commands) || group.matcher === undefined) continue;
        let re;
        try {
          re = new RegExp(`^(?:${group.matcher})$`);
        } catch {
          violations.push(`${hookName}.${event}: matcher is not a valid regex`);
          continue;
        }
        for (const tool of ["write_file", "edit_file"]) {
          if (!re.test(tool)) violations.push(`${hookName}.${event}: matcher "${group.matcher}" does not match ${tool}`);
        }
      }
    }
  }
  return violations;
}

function checkJsSyntax(root, scriptsDir) {
  const violations = [];
  const jsFiles = walkFiles(scriptsDir, (full) => JS_EXTS.has(path.extname(full)));
  for (const file of jsFiles) {
    const res = spawnSync(process.execPath, ["--check", file], { encoding: "utf8" });
    if (res.status !== 0) {
      const rel = toPosix(path.relative(root, file));
      const detail = (res.stderr || res.stdout || "syntax error").trim().split("\n")[0];
      violations.push(`JS syntax error in ${rel}: ${detail}`);
    }
  }
  return violations;
}

function checkPythonSyntax(scriptsDir) {
  const pyFiles = walkFiles(scriptsDir, (_full, name) => name.endsWith(".py"));
  if (pyFiles.length === 0) return [];
  const res = spawnSync("python3", ["-B", "-c", PY_AST_SNIPPET, ...pyFiles], { encoding: "utf8" });
  if (res.status === 0) return [];
  const detail = (res.stderr || res.stdout || "python ast.parse failed").trim();
  return detail.split("\n").filter(Boolean).map((line) => `Python syntax error: ${line}`);
}

function checkShellSyntax(root) {
  const installSh = path.join(root, "install.sh");
  if (!fs.existsSync(installSh)) return [];
  const res = spawnSync("bash", ["-n", installSh], { encoding: "utf8" });
  if (res.status === 0) return [];
  const detail = (res.stderr || res.stdout || "bash -n failed").trim().split("\n")[0];
  return [`Shell syntax error in install.sh: ${detail}`];
}

function checkSyntax(root) {
  const scriptsDir = path.join(root, ".agents", "scripts");
  return [
    ...checkJsSyntax(root, scriptsDir),
    ...checkPythonSyntax(scriptsDir),
    ...checkShellSyntax(root),
  ];
}

export function runFrameworkChecks(rootInput = process.cwd()) {
  const root = path.resolve(rootInput);
  const checks = [
    { name: "version", violations: checkVersion(root) },
    { name: "catalog", violations: checkCatalog(root) },
    { name: "hooks", violations: checkHooks(root) },
    { name: "markdown-links", violations: checkMarkdownLinks(root) },
    { name: "skill-orphans", violations: checkSkillOrphans(root) },
    { name: "skill-discovery", violations: checkSkillDiscovery(root) },
    { name: "hook-matchers", violations: checkHookMatchers(root) },
    { name: "syntax", violations: checkSyntax(root) },
  ];
  const allViolations = checks.flatMap((c) =>
    c.violations.map((message) => ({ check: c.name, message })),
  );
  return {
    root,
    ok: allViolations.length === 0,
    checks: checks.map((c) => ({
      name: c.name,
      ok: c.violations.length === 0,
      count: c.violations.length,
    })),
    violations: allViolations,
  };
}

function parseArgs(argv) {
  const opts = { root: process.cwd(), json: false, help: false };
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === "--root" && argv[i + 1]) opts.root = argv[++i];
    else if (arg === "--json") opts.json = true;
    else if (arg === "--help" || arg === "-h") opts.help = true;
  }
  return opts;
}

function formatTextReport(report) {
  const lines = [];
  for (const check of report.checks) {
    const status = check.ok ? "PASS" : "FAIL";
    lines.push(`[${status}] ${check.name} (${check.count} violation(s))`);
  }
  for (const v of report.violations) {
    lines.push(`  - [${v.check}] ${v.message}`);
  }
  return lines.join("\n") + "\n";
}

function main() {
  const opts = parseArgs(process.argv.slice(2));
  if (opts.help) {
    process.stdout.write("Usage: node .agents/scripts/check-framework.mjs [--root DIR] [--json]\n");
    return 0;
  }
  const report = runFrameworkChecks(opts.root);
  if (opts.json) {
    process.stdout.write(JSON.stringify(report, null, 2) + "\n");
  } else {
    process.stdout.write(formatTextReport(report));
  }
  return report.ok ? 0 : 1;
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  process.exit(main());
}
