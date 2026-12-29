# Technical Specification — Seven-Layer AI Engineering Controls

## 1. Architecture & Constraints

Zero-dependency implementation using Node.js built-ins and Python 3 stdlib only (preserving ADR 0003). Every created/edited file stays `< 800` lines, functions `< 50` lines, nesting `< 3` levels, immutable style where applicable. Total skills remain 50 (`9 hot / 41 cold`); zero `SKILL.md` files added.

## 2. Package 1 — Static Gate, Command Hook Dispatcher & Parallel Verifier

### `.agents/scripts/check-framework.mjs`
- **CLI:** `node .agents/scripts/check-framework.mjs [--root DIR] [--json]` (exit `0` clean, `1` on violations).
- **Checks:**
  1. `version.json`: valid JSON with semver `version`, non-empty `releaseDate`, `highlights`, `changelogUrl`.
  2. Catalog parity & paths: `optional-stack-skills/catalog.json` (when present under `--root`) byte-identical to `.agents/catalog.json`; unique `id`s; `target_type` in `{skill, rule, agent, config, mcp}`; every non-MCP `source_path` exists under `--root`.
  3. `.agents/hooks.json`: valid JSON object; every `command` referencing `scripts/hooks/<file>` resolves to `.agents/scripts/hooks/<file>`.
  4. Instruction Markdown link integrity across `AGENTS.md`, `GEMINI.md`, `CONTEXT.md`, `README.md`, `.agents/AGENTS.md`, `.agents/SKILLS.md`, `.agents/docs/*.md`, `.agents/skills/*/*/SKILL.md`, `.agents/skill-library/*/*/SKILL.md`, `.agents/rules/**/*.md`, `docs/**/*.md`, `adr/*.md`. Strip fenced code blocks (triple-backtick and `~~~`) and inline backtick spans before extracting `[label](href)`; skip empty targets, `#anchors`, `://`, `mailto:`, and placeholder tokens (`< > * { } $`); fail on missing relative targets.
  5. Skill index parity: every `SKILL.md` under `.agents/skills/*/*/` and `.agents/skill-library/*/*/` appears in `.agents/SKILLS.md`, and every `.agents/.../SKILL.md` link in `.agents/SKILLS.md` exists on disk.
  6. Zero-`.pyc` static syntax gate: `node --check` on `.agents/scripts/**/*.{js,mjs,cjs}`, single `python3 -c` running `ast.parse` on `.agents/scripts/**/*.py` (no `py_compile`), and `bash -n install.sh` when present.

### `.agents/scripts/hooks/run-command-dispatcher.js` & Hook Consolidation
- Fix missing `fs`/`path` imports in `.agents/scripts/hooks/prisma-safety-guard.js`.
- Each of the 7 `run_command` hooks (`block-no-verify.js`, `git-guardrails.js`, `package-install-guardian.js`, `enforce-commit-convention.js`, `prevent-direct-main-commit.js`, `prisma-safety-guard.js`, `pre-push-test.js`) exports `evaluate(input)` returning `{ decision: "allow" }` or `{ decision: "deny", reason: "..." }` and guards standalone CLI execution with `if (require.main === module)`.
- `run-command-dispatcher.js` reads stdin JSON once via `readStdinJson()`, runs the 6 fast evaluators in deterministic order followed by `pre-push-test`, short-circuits on first `deny`, emits `outputJson(result)`, and fails open (`{ decision: "allow" }`) on unexpected exceptions.
- `.agents/hooks.json` consolidates `PreToolUse` `run_command` hooks into one `run-command-guardrails` entry (`matcher: "run_command"`, `command: "node scripts/hooks/run-command-dispatcher.js"`, `timeout: 120`), preserving `prisma-safety-guard` `PostToolUse` and all other hook entries.

### `.agents/scripts/verify-fast.mjs` & `.github/workflows/verify.yml`
- **CLI:** `node .agents/scripts/verify-fast.mjs [--root DIR] [--full] [--json]`.
- Runs checks in parallel (concurrency `Math.min(6, os.cpus().length)`): static/contract gates (`validate-agents.py --strict`, `build-skill-index.mjs --check`, `build-skill-index.mjs --catalog-check`, `check-framework.mjs`, and `eval-context.mjs` when present or required under `--full`), fast Python tests (`test-*.py` excluding `test-installers.py` and `test-update-integration.py`), and fast Node tests (`test-*.{js,mjs}` excluding `test-derived-updates.mjs`). `--full` adds `test-installers.py`, `test-update-integration.py`, and `test-derived-updates.mjs`.
- `.github/workflows/verify.yml` triggers on `push` and `pull_request` (`ubuntu-latest`, Node 22 + Python 3.12, zero `npm install`) executing `node .agents/scripts/verify-fast.mjs --full`.

## 3. Package 2 — Updater Postconditions, Proofs & Redacted `--doctor`

### `.agents/scripts/update-state.py` & `.agents/scripts/update-engine.py`
- **Packaging invariant:** All new updater/doctor helpers live in `update-state.py` (no third `.py` module) so isolated temp installs copying only `update-engine.py` + `update-state.py` continue to work; `update-engine.py` remains `< 760` lines.
- **Sync postconditions:** `snapshot_sync_contracts(target_dir, files, manifest, is_protected_fn, protected, exceptions, non_interactive)` before `sync_tree()` and `verify_sync_contracts(snapshot, target_dir, manifest)` after:
  1. Every pre-existing file in `target_dir` still exists after `sync_tree()` (Zero Deletion).
  2. Every pre-existing protected file (excluding exceptions) preserves its exact SHA-256 digest.
  3. Under `non_interactive=True`, any pre-existing file whose pre-sync SHA-256 differed from `manifest.get(key)` (or lacked a manifest entry) preserves both its file SHA-256 and its pre-sync `manifest.get(key)`.
  4. Any breach raises `ValueError("Sync contract violation: ...")`.
- **Redacted `--doctor`:** Added to mutually exclusive action group in `update-engine.py` alongside `--check`/`--apply`/`--sync`, with optional `--json`. Calls `diagnose_workspace(target_dir, default_protected, protected_exceptions)` in `update-state.py`:
  - Returns JSON/text with `healthy`, `schemaVersion`, `version`, `gitMode`, `selectedPacks`, `manifestCount`, `drift` (`modifiedOwned`, `missingOwned`, `protectedPresent`, `conflictSidecars`), `derivedState` (`.agents/SKILLS.md`, `.agents/harness-manifest.json`, `.agents/derived-state-index.json`, `.agents/derived-state-hooks.json`), and `tooling` (`python`, `node`, `git`).
  - Corrupt `.agents/workflow-source.json` reports `healthy: false` with redacted error and exits `1`; valid workspaces exit `0`.
  - Never reads `.env*`, `*.pem`, `*.key`, or non-JSON user file contents; redacts AWS keys (`AKIA[0-9A-Z]{16}`), API tokens (`sk-[A-Za-z0-9_-]{16,}`), GitHub tokens (`gh[pousr]_[A-Za-z0-9]{20,}`), URL credentials (`://[^/\s:@]+:[^/\s@]+@`), and `token|secret|password|api_key` key/value pairs to `[REDACTED]`.
- **Installer parity (`install.ps1`):** Add missing `# Generated by .agents/scripts/install-hooks.js - regenerate, never commit` and `.claude/settings.json` lines to `$ignoreFull` and `$ignoreHybrid` to match `install.sh`.
- **Verification (`.agents/scripts/test/test-invariants-and-doctor.py`):** Exhaustive 3-Way Hash single-step + multi-step BFS proofs, exhaustive production-lifecycle gate predicate proofs, seeded `Random(20261229)` 40×3 fuzzing, installer differential parity, and `--doctor` secret-redaction tests.

## 4. Package 3 — Deterministic Context ROI & Routing Evaluator

### `.agents/evaluations/context-eval-scenarios.json` & `.agents/scripts/eval-context.mjs`
- **CLI:** `node .agents/scripts/eval-context.mjs [--root DIR] [--scenarios FILE] [--json] [--fail-on-trim]`.
- **Budgets:** `maxHotSkills: 12`, `expectedTotalSkills: 50`, `expectedHotSkills: 9`, `expectedColdSkills: 41`, `maxHotFrontmatterTokens: 600`, `maxAgentsMdTokens: 3200`, `trimSkillLinesThreshold: 320`, `trimRuleOverlapRatio: 0.35`.
- **Four checks:**
  1. Parse `AGENTS.md` §2 to assert `T1`–`T7` and Fast (`40k`) / Full (`250k`) budgets exist, then classify 16 deterministic `laneScenarios` (5 Fast/read-only, 11 Full covering `T1`–`T7` and multi-triggers).
  2. Parse `.agents/SKILLS.md` and all 50 `SKILL.md` frontmatters to verify 15/15 `routingScenarios` resolve unambiguously and 0 retired skills exist.
  3. Compute `Math.round(chars / 4)` text-size estimates (explicitly non-billing), cold-tier frontmatter deferral savings, and directive overlap across `AGENTS.md`, `GEMINI.md`, `.agents/rules/common/*.md`, and all 50 skills, classifying each into `KEEP`, `TRIM`, or `REJECT`.
  4. Exit `0` iff 100% lane/routing pass and `REJECT == 0` (and `TRIM == 0` when `--fail-on-trim` is set).
