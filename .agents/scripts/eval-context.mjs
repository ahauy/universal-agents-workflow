#!/usr/bin/env node
/**
 * Deterministic offline Context ROI, Redundancy & Routing Evaluator (Layer 7).
 *
 * Evaluates AGENTS.md §2 contract & T1-T7 lane classification, 26-skill (11 hot / 15 cold) routing
 * distinctiveness via .agents/SKILLS.md + SKILL.md frontmatter, and Context
 * Token ROI / redundancy across AGENTS.md, GEMINI.md, optional .agents/rules/common/*,
 * and all hot/cold SKILL.md files.
 *
 * Usage:
 *   node .agents/scripts/eval-context.mjs [--root DIR] [--scenarios FILE] [--json] [--fail-on-trim]
 */

"use strict";

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const CHARS_PER_TOKEN = 4;
const REQUIRED_TRIGGERS = Object.freeze(["T1", "T2", "T3", "T4", "T5", "T6", "T7"]);
const DEFAULT_SCENARIOS_REL = ".agents/evaluations/context-eval-scenarios.json";
const ESTIMATE_DISCLAIMER =
  "Estimated via Math.round(chars / 4) text-size heuristic per harness-compatibility.md; " +
  "not actual model tokens, cache behavior, billed usage, or a guaranteed monetary savings claim.";

const STOP_WORDS = new Set([
  "a", "an", "and", "are", "as", "at", "be", "by", "for", "from", "in",
  "into", "is", "it", "of", "on", "or", "that", "the", "this", "to", "with",
]);

const TRIGGER_SEMANTICS = Object.freeze({
  T1: (desc) => /250/.test(desc) && /\b8\b/.test(desc),
  T2: (desc) => /schema|migration|data-loss/i.test(desc),
  T3: (desc) => /auth|rbac|billing|payment|pii/i.test(desc),
  T4: (desc) => /entity|service|api/i.test(desc),
  T5: (desc) => /\[!\]/.test(desc),
  T6: (desc) => /\/full|audit/i.test(desc),
  T7: (desc) => /business|unresolved|rule|default/i.test(desc),
});

export function estimateTokens(text) {
  return Math.round(text.length / CHARS_PER_TOKEN);
}

export function parseArgs(argv) {
  const initial = { rootDir: ".", scenariosPath: null, json: false, failOnTrim: false };
  return argv.reduce((acc, arg, idx) => {
    if (arg === "--json") return { ...acc, json: true };
    if (arg === "--fail-on-trim") return { ...acc, failOnTrim: true };
    if (arg === "--root" && argv[idx + 1]) return { ...acc, rootDir: argv[idx + 1] };
    if (arg === "--scenarios" && argv[idx + 1]) return { ...acc, scenariosPath: argv[idx + 1] };
    return acc;
  }, initial);
}

function readTextIfExists(filePath) {
  return fs.existsSync(filePath) ? fs.readFileSync(filePath, "utf8") : "";
}

export function parseFrontmatter(text) {
  const match = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/.exec(text);
  if (!match) return { frontmatter: "", body: text };
  return { frontmatter: match[1], body: match[2] };
}

export function readYamlField(frontmatter, field) {
  const lines = frontmatter.split(/\r?\n/);
  const start = lines.findIndex((line) => line.startsWith(`${field}:`));
  if (start === -1) return "";
  const rest = lines.slice(start + 1);
  const stopOffset = rest.findIndex((line) => /^[a-zA-Z_-]+:/.test(line));
  const slice = stopOffset === -1 ? rest : rest.slice(0, stopOffset);
  const raw = [lines[start].slice(field.length + 1), ...slice].join(" ");
  return raw
    .replace(/\s+/g, " ")
    .trim()
    .replace(/^[>|]-?\s*/, "")
    .replace(/^"(.*)"$/, "$1")
    .replace(/^'(.*)'$/, "$1");
}

function normalizeDirectiveLine(line) {
  return line
    .trim()
    .toLowerCase()
    .replace(/^[-*#>\d.\s]+/, "")
    .replace(/[`*_~]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

export function normalizeDirectiveLines(text) {
  return text
    .split(/\r?\n/)
    .map(normalizeDirectiveLine)
    .filter((line) => line.length >= 20 && !/^\|[-\s|]+\|$/.test(line) && !/^---+$/.test(line));
}

export function computeOverlapRatio(lines, referenceSet) {
  if (lines.length === 0) return { totalLines: 0, sharedLines: 0, ratio: 0 };
  const sharedLines = lines.filter((line) => referenceSet.has(line)).length;
  return { totalLines: lines.length, sharedLines, ratio: Number((sharedLines / lines.length).toFixed(4)) };
}

function extractSection2(agentsText) {
  const start = agentsText.search(/^##\s+2\./m);
  if (start === -1) return "";
  const rest = agentsText.slice(start);
  const nextHeading = rest.slice(1).search(/^##\s+/m);
  return nextHeading === -1 ? rest : rest.slice(0, nextHeading + 1);
}

function parseTriggerRows(section2) {
  const entries = section2
    .split(/\r?\n/)
    .map((line) => /^\|\s*(T[1-7])\s*\|\s*(.+?)\s*\|$/.exec(line.trim()))
    .filter(Boolean)
    .map((match) => [match[1], match[2]]);
  return new Map(entries);
}

function parseT1Thresholds(t1Desc) {
  const linesMatch = />\s*(\d+)\s*lines/i.exec(t1Desc || "");
  const filesMatch = />\s*(\d+)\s*files/i.exec(t1Desc || "");
  return {
    diffLines: linesMatch ? Number(linesMatch[1]) : 250,
    filesTouched: filesMatch ? Number(filesMatch[1]) : 8,
  };
}

export function parseAgentsContract(agentsText) {
  const section2 = extractSection2(agentsText);
  const triggerMap = parseTriggerRows(section2);
  const fastRow = /\|\s*\*\*Fast\*\*[^|\n]*\|[^|\n]*\|[^|\n]*\|\s*[^|\n]*?(\d+)k\s*\|/i.exec(section2);
  const fullRow = /\|\s*\*\*Full\*\*[^|\n]*\|[^|\n]*\|[^|\n]*\|\s*[^|\n]*?(\d+)k\s*\|/i.exec(section2);
  const fastBudgetK = fastRow ? Number(fastRow[1]) : null;
  const fullBudgetK = fullRow ? Number(fullRow[1]) : null;
  const readOnlyRulePresent = /read-only research does not\s+start a recursive ba/i.test(section2);
  const missingTriggers = REQUIRED_TRIGGERS.filter((id) => !triggerMap.has(id));
  const invalidSemantics = REQUIRED_TRIGGERS.filter(
    (id) => triggerMap.has(id) && !TRIGGER_SEMANTICS[id](triggerMap.get(id)),
  );
  const t1Thresholds = parseT1Thresholds(triggerMap.get("T1"));
  const valid =
    section2.length > 0 &&
    fastBudgetK === 40 &&
    fullBudgetK === 250 &&
    readOnlyRulePresent &&
    missingTriggers.length === 0 &&
    invalidSemantics.length === 0;
  return {
    valid,
    fastBudgetK,
    fullBudgetK,
    readOnlyRulePresent,
    t1Thresholds,
    declaredTriggers: Object.fromEntries(triggerMap),
    missingTriggers,
    invalidSemantics,
  };
}

function isTriggerActive(id, signals, contract) {
  if (!contract.declaredTriggers[id]) return false;
  const checks = {
    T1: () =>
      signals.expectedDiffLines > contract.t1Thresholds.diffLines ||
      signals.expectedFilesTouched > contract.t1Thresholds.filesTouched,
    T2: () => Boolean(signals.breakingDbSchemaOrDataLossMigration),
    T3: () => Boolean(signals.touchesAuthRbacBillingOrPii),
    T4: () => Boolean(signals.newCoreEntityServiceOrPublicApi),
    T5: () => Boolean(signals.roadmapStoryBlocked),
    T6: () => Boolean(signals.explicitFullOrAuditRequest),
    T7: () => Boolean(signals.unresolvedBusinessBehavior),
  };
  return checks[id] ? checks[id]() : false;
}

function sameList(a, b) {
  return a.length === b.length && a.every((item, idx) => item === b[idx]);
}

export function classifyLaneScenario(scenario, contract) {
  const signals = scenario.signals || {};
  const actualTriggers = REQUIRED_TRIGGERS.filter((id) => isTriggerActive(id, signals, contract));
  const isReadOnly = Boolean(signals.readOnly) && contract.readOnlyRulePresent && actualTriggers.length === 0;
  const actualLane = isReadOnly ? "read-only" : actualTriggers.length > 0 ? "full" : "fast";
  const actualRecursiveBa = false;
  const recursiveOk = scenario.recursiveBa === undefined || actualRecursiveBa === scenario.recursiveBa;
  const passed =
    actualLane === scenario.expectedLane &&
    sameList(actualTriggers, scenario.expectedTriggers || []) &&
    recursiveOk;
  return {
    id: scenario.id,
    title: scenario.title,
    expectedLane: scenario.expectedLane,
    actualLane,
    expectedTriggers: scenario.expectedTriggers || [],
    actualTriggers,
    actualRecursiveBa,
    passed,
  };
}

export function evaluateLanes(agentsText, laneScenarios) {
  const contract = parseAgentsContract(agentsText);
  const results = laneScenarios.map((scenario) => classifyLaneScenario(scenario, contract));
  const passedCount = results.filter((r) => r.passed).length;
  return {
    contract,
    total: results.length,
    passedCount,
    passed: contract.valid && passedCount === results.length,
    results,
  };
}

function listDirectories(dir) {
  if (!fs.existsSync(dir)) return [];
  return fs
    .readdirSync(dir)
    .sort()
    .map((entry) => ({ entry, fullPath: path.join(dir, entry) }))
    .filter((item) => fs.statSync(item.fullPath).isDirectory());
}

function readSkillRecord(rootDir, skillDir, dirName, tier) {
  const skillFile = path.join(skillDir, "SKILL.md");
  const text = fs.readFileSync(skillFile, "utf8");
  const { frontmatter, body } = parseFrontmatter(text);
  const name = readYamlField(frontmatter, "name");
  const description = readYamlField(frontmatter, "description");
  const refsDir = path.join(skillDir, "references");
  const hasReferencesDir = fs.existsSync(refsDir) && fs.statSync(refsDir).isDirectory();
  return {
    tier,
    dirName,
    name,
    effectiveName: name || dirName,
    description,
    relPath: path.relative(rootDir, skillFile).split(path.sep).join("/"),
    chars: text.length,
    lines: text.split(/\r?\n/).length,
    hasReferencesDir,
    frontmatterChars: (name || dirName).length + description.length,
    body,
  };
}

export function collectSkills(rootDir, relBase, tier) {
  const baseDir = path.join(rootDir, relBase);
  return listDirectories(baseDir).flatMap(({ entry: group, fullPath: groupDir }) => {
    const directSkill = path.join(groupDir, "SKILL.md");
    if (fs.existsSync(directSkill)) {
      return [readSkillRecord(rootDir, groupDir, group, tier)];
    }
    // Hot skills must be direct children: harnesses do not scan category folders.
    if (tier === "hot") return [];
    return listDirectories(groupDir)
      .filter(({ fullPath }) => fs.existsSync(path.join(fullPath, "SKILL.md")))
      .map(({ entry: name, fullPath }) => readSkillRecord(rootDir, fullPath, name, tier));
  });
}

export function parseSkillsIndex(indexText) {
  const lines = indexText.split(/\r?\n/);
  const pickFastStart = lines.findIndex((line) => /^##\s+Pick fast/i.test(line));
  const pickFastEnd =
    pickFastStart === -1
      ? -1
      : lines.slice(pickFastStart + 1).findIndex((line) => /^##\s+/.test(line));
  const pickFastLines =
    pickFastStart === -1
      ? []
      : lines.slice(pickFastStart + 1, pickFastEnd === -1 ? lines.length : pickFastStart + 1 + pickFastEnd);

  const pickFast = pickFastLines
    .map((line) => /^\|\s*(.+?)\s*\|\s*`([^`]+)`\s*\|$/.exec(line.trim()))
    .filter(Boolean)
    .map((m) => ({ symptom: m[1].trim(), skill: m[2].trim() }));

  const catalogEntries = lines
    .map((line) => /^\|\s*`([^`]+)`\s*\|\s*(.+?)\s*\|\s*`([^`]+)`\s*\|$/.exec(line.trim()))
    .filter(Boolean)
    .map((m) => ({ skill: m[1].trim(), when: m[2].trim(), relPath: m[3].trim() }));

  return { pickFast, catalogEntries };
}

function tokenize(text) {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim()
    .split(/\s+/)
    .filter((token) => token.length >= 2 && !STOP_WORDS.has(token));
}

function overlapCount(querySet, targetTokens) {
  const uniqueTarget = new Set(targetTokens);
  return [...querySet].filter((token) => uniqueTarget.has(token)).length;
}

function scoreSkillCandidate(querySet, skill, pickFastBySkill) {
  const symptomText = pickFastBySkill.get(skill.effectiveName) || "";
  const symptomTokens = [...new Set(tokenize(symptomText))];
  const nameTokens = tokenize(skill.effectiveName);
  const descTokens = tokenize(skill.description);
  const symptomHits = overlapCount(querySet, symptomTokens);
  const symptomRecall = symptomTokens.length > 0 ? symptomHits / symptomTokens.length : 0;
  const nameHits = overlapCount(querySet, nameTokens);
  const descHits = overlapCount(querySet, descTokens);
  const score = Number(
    (symptomHits * 3 + symptomRecall * 8 + nameHits * 2 + descHits * 0.75).toFixed(4),
  );
  return { skill: skill.effectiveName, tier: skill.tier, score };
}

function resolveRoutingScenario(scenario, skills, pickFastBySkill, retiredSet) {
  const querySet = new Set(tokenize(scenario.symptom));
  const ranked = skills
    .map((skill) => scoreSkillCandidate(querySet, skill, pickFastBySkill))
    .sort((a, b) => b.score - a.score || a.skill.localeCompare(b.skill));
  const top = ranked[0] || { skill: null, tier: null, score: 0 };
  const runnerUp = ranked[1] || { skill: null, tier: null, score: 0 };
  const unambiguous = top.score > 0 && top.score > runnerUp.score;
  const tierMatches = !scenario.expectedTier || top.tier === scenario.expectedTier;
  const passed =
    unambiguous &&
    top.skill === scenario.expectedSkill &&
    tierMatches &&
    !retiredSet.has(top.skill);
  return {
    id: scenario.id,
    symptom: scenario.symptom,
    expectedSkill: scenario.expectedSkill,
    resolvedSkill: top.skill,
    resolvedTier: top.tier,
    topScore: top.score,
    runnerUpSkill: runnerUp.skill,
    runnerUpScore: runnerUp.score,
    unambiguous,
    passed,
  };
}

function isRetiredSkillId(skillId, retiredSet) {
  return retiredSet.has(skillId) || skillId.startsWith("speckit-");
}

export function evaluateRouting(rootDir, skills, routingScenarios, retiredSkills) {
  const indexText = readTextIfExists(path.join(rootDir, ".agents/SKILLS.md"));
  const { pickFast, catalogEntries } = parseSkillsIndex(indexText);
  const pickFastBySkill = new Map(pickFast.map((row) => [row.skill, row.symptom]));
  const retiredSet = new Set(retiredSkills);
  const diskRetired = skills.filter((s) => isRetiredSkillId(s.effectiveName, retiredSet)).map((s) => s.effectiveName);
  const indexRetired = catalogEntries
    .filter((entry) => isRetiredSkillId(entry.skill, retiredSet))
    .map((entry) => entry.skill);
  const retiredPresent = [...new Set([...diskRetired, ...indexRetired])].sort();
  const results = routingScenarios.map((scenario) =>
    resolveRoutingScenario(scenario, skills, pickFastBySkill, retiredSet),
  );
  const passedCount = results.filter((r) => r.passed).length;
  return {
    pickFastCount: pickFast.length,
    catalogCount: catalogEntries.length,
    retiredPresent,
    total: results.length,
    passedCount,
    passed: retiredPresent.length === 0 && passedCount === results.length,
    results,
  };
}

function readCommonRules(rootDir) {
  const rulesDir = path.join(rootDir, ".agents/rules/common");
  if (!fs.existsSync(rulesDir)) return [];
  return fs
    .readdirSync(rulesDir)
    .filter((name) => name.endsWith(".md"))
    .sort()
    .map((name) => {
      const fullPath = path.join(rulesDir, name);
      const text = fs.readFileSync(fullPath, "utf8");
      return {
        name,
        relPath: path.relative(rootDir, fullPath).split(path.sep).join("/"),
        chars: text.length,
        lines: text.split(/\r?\n/).length,
        text,
      };
    });
}

function findDuplicateNames(skills) {
  const counts = skills.reduce((map, skill) => {
    const key = skill.effectiveName;
    return new Map([...map, [key, (map.get(key) || 0) + 1]]);
  }, new Map());
  return new Set([...counts.entries()].filter(([, count]) => count > 1).map(([name]) => name));
}

function classifySkillItem(skill, duplicates, retiredSet, agentsDirectiveSet, budgets) {
  const rejectReasons = [
    !skill.name ? "missing frontmatter name" : null,
    skill.description.length < 15 ? `frontmatter description too short (${skill.description.length} < 15 chars)` : null,
    isRetiredSkillId(skill.effectiveName, retiredSet) ? `retired skill ID present: ${skill.effectiveName}` : null,
    duplicates.has(skill.effectiveName) ? `duplicate skill name: ${skill.effectiveName}` : null,
  ].filter(Boolean);

  const overlap = computeOverlapRatio(normalizeDirectiveLines(skill.body), agentsDirectiveSet);
  const trimReasons = [
    skill.lines > budgets.trimSkillLinesThreshold && !skill.hasReferencesDir
      ? `exceeds ${budgets.trimSkillLinesThreshold} lines (${skill.lines}) without references/ subdirectory`
      : null,
    overlap.ratio >= budgets.trimRuleOverlapRatio
      ? `directive-line overlap with AGENTS.md is ${(overlap.ratio * 100).toFixed(1)}% (>= ${(budgets.trimRuleOverlapRatio * 100).toFixed(0)}%)`
      : null,
  ].filter(Boolean);

  const status = rejectReasons.length > 0 ? "REJECT" : trimReasons.length > 0 ? "TRIM" : "KEEP";
  return {
    id: skill.effectiveName,
    kind: "skill",
    tier: skill.tier,
    relPath: skill.relPath,
    lines: skill.lines,
    estimatedTokens: estimateTokens(skill.body),
    frontmatterTokens: Math.round(skill.frontmatterChars / CHARS_PER_TOKEN),
    hasReferencesDir: skill.hasReferencesDir,
    overlapRatio: overlap.ratio,
    status,
    reasons: status === "REJECT" ? rejectReasons : trimReasons,
  };
}

function classifyRuleItem(ruleFile, agentsDirectiveSet, budgets) {
  const overlap = computeOverlapRatio(normalizeDirectiveLines(ruleFile.text), agentsDirectiveSet);
  const trimReasons =
    overlap.ratio >= budgets.trimRuleOverlapRatio
      ? [`directive-line overlap with AGENTS.md is ${(overlap.ratio * 100).toFixed(1)}% (>= ${(budgets.trimRuleOverlapRatio * 100).toFixed(0)}%)`]
      : [];
  return {
    id: ruleFile.name,
    kind: "rule",
    tier: "common",
    relPath: ruleFile.relPath,
    lines: ruleFile.lines,
    estimatedTokens: estimateTokens(ruleFile.text),
    overlapRatio: overlap.ratio,
    status: trimReasons.length > 0 ? "TRIM" : "KEEP",
    reasons: trimReasons,
  };
}

function buildContractAuditItem(id, text, budgets) {
  const tokens = estimateTokens(text);
  const rejects =
    id !== "AGENTS.md"
      ? []
      : [
          text.length === 0 ? "AGENTS.md missing or empty" : null,
          tokens > budgets.maxAgentsMdTokens
            ? `AGENTS.md estimated tokens (${tokens}) exceed maxAgentsMdTokens (${budgets.maxAgentsMdTokens})`
            : null,
        ].filter(Boolean);
  return {
    id,
    kind: "contract",
    tier: "always-on",
    relPath: id,
    lines: text ? text.split(/\r?\n/).length : 0,
    estimatedTokens: tokens,
    status: rejects.length > 0 ? "REJECT" : "KEEP",
    reasons: rejects,
  };
}

function buildHotTierAuditItem(hotSkills, hotFrontmatterTokens, retiredInIndex, budgets) {
  const rejects = [
    hotSkills.length > budgets.maxHotSkills
      ? `hot skill count (${hotSkills.length}) exceeds maxHotSkills (${budgets.maxHotSkills})`
      : null,
    hotFrontmatterTokens > budgets.maxHotFrontmatterTokens
      ? `hot frontmatter tokens (${hotFrontmatterTokens}) exceed maxHotFrontmatterTokens (${budgets.maxHotFrontmatterTokens})`
      : null,
    retiredInIndex.length > 0 ? `retired skills listed in SKILLS.md: ${retiredInIndex.join(", ")}` : null,
  ].filter(Boolean);
  return {
    id: "hot-skill-tier",
    kind: "tier-budget",
    tier: "hot",
    relPath: ".agents/skills",
    lines: hotSkills.length,
    estimatedTokens: hotFrontmatterTokens,
    status: rejects.length > 0 ? "REJECT" : "KEEP",
    reasons: rejects,
  };
}

function computeTokenMetrics(agentsText, geminiText, hotSkills, coldSkills) {
  const hotFrontmatterChars = hotSkills.reduce((sum, s) => sum + s.frontmatterChars, 0);
  const coldFrontmatterChars = coldSkills.reduce((sum, s) => sum + s.frontmatterChars, 0);
  const hotFrontmatterTokens = Math.round(hotFrontmatterChars / CHARS_PER_TOKEN);
  const coldFrontmatterTokens = Math.round(coldFrontmatterChars / CHARS_PER_TOKEN);
  const allPreloadedFrontmatterTokens = hotFrontmatterTokens + coldFrontmatterTokens;
  const deferredFrontmatterPercent =
    allPreloadedFrontmatterTokens > 0
      ? Number(((coldFrontmatterTokens / allPreloadedFrontmatterTokens) * 100).toFixed(1))
      : 0;
  return {
    agentsMdChars: agentsText.length,
    agentsMdTokens: estimateTokens(agentsText),
    geminiMdChars: geminiText.length,
    geminiMdTokens: estimateTokens(geminiText),
    hotFrontmatterChars,
    hotFrontmatterTokens,
    coldFrontmatterChars,
    coldFrontmatterTokens,
    allPreloadedFrontmatterTokens,
    deferredColdFrontmatterChars: coldFrontmatterChars,
    deferredColdFrontmatterTokens: coldFrontmatterTokens,
    deferredFrontmatterPercent,
    estimateDisclaimer: ESTIMATE_DISCLAIMER,
  };
}

export function auditContextRoi(rootDir, agentsText, geminiText, skills, retiredSkills, retiredInIndex, budgets) {
  const hotSkills = skills.filter((s) => s.tier === "hot");
  const coldSkills = skills.filter((s) => s.tier === "cold");
  const tokenMetrics = computeTokenMetrics(agentsText, geminiText, hotSkills, coldSkills);
  const agentsDirectiveSet = new Set(normalizeDirectiveLines(agentsText));
  const duplicates = findDuplicateNames(skills);
  const retiredSet = new Set(retiredSkills);

  const items = [
    buildContractAuditItem("AGENTS.md", agentsText, budgets),
    buildContractAuditItem("GEMINI.md", geminiText, budgets),
    buildHotTierAuditItem(hotSkills, tokenMetrics.hotFrontmatterTokens, retiredInIndex, budgets),
    ...readCommonRules(rootDir).map((rule) => classifyRuleItem(rule, agentsDirectiveSet, budgets)),
    ...skills.map((skill) => classifySkillItem(skill, duplicates, retiredSet, agentsDirectiveSet, budgets)),
  ];
  const counts = items.reduce(
    (acc, item) => ({ ...acc, [item.status]: acc[item.status] + 1 }),
    { KEEP: 0, TRIM: 0, REJECT: 0 },
  );
  return {
    skillInventory: {
      total: skills.length,
      hot: hotSkills.length,
      cold: coldSkills.length,
      matchesExpectedCount:
        skills.length === budgets.expectedTotalSkills &&
        hotSkills.length === budgets.expectedHotSkills &&
        coldSkills.length === budgets.expectedColdSkills,
    },
    tokenMetrics,
    counts,
    rejected: items.filter((i) => i.status === "REJECT"),
    trimmed: items.filter((i) => i.status === "TRIM"),
    items,
  };
}

export function evaluateContext({ rootDir = ".", scenariosPath = null, failOnTrim = false } = {}) {
  const resolvedRoot = path.resolve(rootDir);
  const resolvedScenarios = scenariosPath
    ? path.resolve(scenariosPath)
    : path.join(resolvedRoot, DEFAULT_SCENARIOS_REL);
  const scenarios = JSON.parse(fs.readFileSync(resolvedScenarios, "utf8"));
  const agentsText = readTextIfExists(path.join(resolvedRoot, "AGENTS.md"));
  const geminiText = readTextIfExists(path.join(resolvedRoot, "GEMINI.md"));

  const hotSkills = collectSkills(resolvedRoot, ".agents/skills", "hot");
  const coldSkills = collectSkills(resolvedRoot, ".agents/skill-library", "cold");
  const allSkills = [...hotSkills, ...coldSkills];

  const lanes = evaluateLanes(agentsText, scenarios.laneScenarios);
  const routing = evaluateRouting(
    resolvedRoot,
    allSkills,
    scenarios.routingScenarios,
    scenarios.retiredSkills || [],
  );
  const roi = auditContextRoi(
    resolvedRoot,
    agentsText,
    geminiText,
    allSkills,
    scenarios.retiredSkills || [],
    routing.retiredPresent,
    scenarios.budgets,
  );

  const passed =
    lanes.passed &&
    routing.passed &&
    roi.counts.REJECT === 0 &&
    (!failOnTrim || roi.counts.TRIM === 0);

  return {
    passed,
    exitCode: passed ? 0 : 1,
    failOnTrim,
    rootDir: resolvedRoot,
    scenariosPath: resolvedScenarios,
    budgets: scenarios.budgets,
    lanes,
    routing,
    roi,
  };
}

function formatHumanSummary(report) {
  const { lanes, routing, roi } = report;
  const { tokenMetrics: tm, skillInventory: inv, counts } = roi;
  const lines = [
    `UAW Context Eval — ${report.passed ? "PASS" : "FAIL"} (exit ${report.exitCode})`,
    `  AGENTS.md §2 contract: ${lanes.contract.valid ? "VALID" : "INVALID"} (Fast ${lanes.contract.fastBudgetK ?? "?"}k / Full ${lanes.contract.fullBudgetK ?? "?"}k, missing: ${lanes.contract.missingTriggers.join(",") || "none"})`,
    `  Lane classification  : ${lanes.passedCount}/${lanes.total} passed`,
    `  Skill routing        : ${routing.passedCount}/${routing.total} passed (retired present: ${routing.retiredPresent.length})`,
    `  Skill inventory      : ${inv.total} total (${inv.hot} hot / ${inv.cold} cold)`,
    `  Token ROI (chars/4)  : AGENTS.md ~${tm.agentsMdTokens}t, GEMINI.md ~${tm.geminiMdTokens}t, hot index ~${tm.hotFrontmatterTokens}t, deferred cold index ~${tm.deferredColdFrontmatterTokens}t (${tm.deferredFrontmatterPercent}% deferred vs preloading all ${inv.total})`,
    `  Audit verdicts       : KEEP=${counts.KEEP} TRIM=${counts.TRIM} REJECT=${counts.REJECT}`,
    `  Note                 : ${tm.estimateDisclaimer}`,
  ];
  const extras = [
    ...roi.rejected.map((item) => `  [REJECT] ${item.relPath}: ${item.reasons.join("; ")}`),
    ...roi.trimmed.map((item) => `  [TRIM]   ${item.relPath}: ${item.reasons.join("; ")}`),
  ];
  return [...lines, ...extras].join("\n");
}

function runCli(argv) {
  const args = parseArgs(argv);
  const report = evaluateContext(args);
  if (args.json) {
    console.log(JSON.stringify(report, null, 2));
  } else {
    console.log(formatHumanSummary(report));
  }
  process.exit(report.exitCode);
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  runCli(process.argv.slice(2));
}
