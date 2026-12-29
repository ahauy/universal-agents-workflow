# Requirements

## 1. Context

Universal Agents Workflow (UAW) relies on instruction contracts, hooks, installers, and a 3-Way Hash updater to keep AI-assisted development predictable. Without deterministic static checks, consolidated hook execution, runtime updater invariants, redacted diagnostics, and offline context/routing benchmarks, regressions in Markdown links, catalog parity, installer ignore rules, updater safety, hook latency, or skill-routing quality can slip in silently. This feature introduces seven layers of zero-dependency deterministic controls across three focused packages while preserving ADR 0003 download-only distribution and the 50-skill (`9 hot / 41 cold`) ceiling.

## 2. Behavior

- **BR-7L-001 (Static Integrity & Single-Process Command Guards):** Framework metadata (`version.json`, catalog copies, `.agents/hooks.json`), instruction Markdown relative links, skill-index completeness, and script syntax must be statically verifiable offline without writing bytecode artifacts. All `PreToolUse` `run_command` guardrails must execute in one Node.js process via a short-circuiting dispatcher while preserving standalone hook execution and fixing missing module imports in `prisma-safety-guard.js`.
- **BR-7L-002 (Runtime Updater Postconditions & Exhaustive Invariant Proofs):** Every `sync_tree()` execution must enforce Design-by-Contract postconditions for Zero Deletion, Protected File byte-for-byte SHA-256 preservation, and non-interactive (`--yes`) protection against unowned overwrites or silent manifest adoption. Updater transitions, production-lifecycle gate predicates, randomized multi-update workspaces, and `install.sh`/`install.ps1` ignore-block & mode parity must be verified deterministically.
- **BR-7L-003 (Redacted Workspace Diagnostics):** `update-engine.py --doctor` must inspect workspace metadata, manifest drift, derived state, and local tooling availability without crashing on corrupt metadata, without reading secret-bearing files (`.env*`, `*.pem`, `*.key`), and with deterministic regex redaction of credentials/tokens in all reported strings.
- **BR-7L-004 (Deterministic Context ROI & Routing Governance):** Offline evaluation must verify that `AGENTS.md` §2 documents all `T1`–`T7` triggers and Fast/Full budgets, deterministically classify lane escalation scenarios, route developer symptoms unambiguously across the 50-skill catalog (with zero retired skills), and audit context token estimates (`chars / 4`, explicitly non-billing) and directive overlap into `KEEP / TRIM / REJECT` buckets.

## 3. Requirements

- **REQ-7L-001 (Package 1 — Static Gate, Command Hook Dispatcher, Parallel Verifier & CI):**
  - *Derived from:* `BR-7L-001`
  - Provide `.agents/scripts/check-framework.mjs` (`--root`, `--json`) checking `version.json`, catalog parity & `source_path` existence, `.agents/hooks.json` script targets, Markdown relative links (ignoring fenced code blocks, inline backticks, anchors, URLs, and placeholders), orphan/unindexed skills against `.agents/SKILLS.md`, and zero-`.pyc` syntax (`node --check`, Python `ast.parse`, `bash -n install.sh`).
  - Refactor the 7 `run_command` hooks to export `evaluate(input)` + `require.main === module` guard, fix missing `fs`/`path` imports in `prisma-safety-guard.js`, add `.agents/scripts/hooks/run-command-dispatcher.js`, and consolidate `.agents/hooks.json` `PreToolUse` `run_command` entries into one `run-command-guardrails` entry while preserving `PostToolUse` and other hooks.
  - Provide `.agents/scripts/verify-fast.mjs` (`--root`, `--full`, `--json`) running checks in parallel, `.github/workflows/verify.yml` running `--full` on `push`/`pull_request`, and `.agents/scripts/test/test-static-and-fast.mjs`.
- **REQ-7L-002 (Package 2 — Sync Contracts, Differential Parity, BFS/Property Proofs & `--doctor`):**
  - *Derived from:* `BR-7L-002`, `BR-7L-003`
  - Add `snapshot_sync_contracts`, `verify_sync_contracts`, and `diagnose_workspace` inside `.agents/scripts/update-state.py` (no third `.py` module) and wire contract enforcement + `--doctor [--json]` in `.agents/scripts/update-engine.py` (keeping `< 760` lines).
  - Align `$ignoreFull` and `$ignoreHybrid` in `install.ps1` with `install.sh` by adding the missing `.claude/settings.json` comment and entry.
  - Provide `.agents/scripts/test/test-invariants-and-doctor.py` covering exhaustive 3-Way Hash single-step + multi-step BFS proofs, exhaustive production-lifecycle gate predicate proofs, seeded property fuzzing (`Random(20261229)` across 40 workspaces × 3 updates), installer differential parity, and `--doctor` / secret-redaction checks.
- **REQ-7L-003 (Package 3 — Deterministic Context ROI & Routing Evaluation):**
  - *Derived from:* `BR-7L-004`
  - Provide `.agents/evaluations/context-eval-scenarios.json` (budgets, 16 `laneScenarios`, 15 `routingScenarios`), `.agents/scripts/eval-context.mjs` (`--root`, `--scenarios`, `--json`, `--fail-on-trim`), and `.agents/scripts/test/test-eval-context.mjs`.
- **REQ-7L-004 (Governance, ADR & Documentation Alignment):**
  - *Derived from:* `BR-7L-001`, `BR-7L-002`, `BR-7L-003`, `BR-7L-004`
  - Record `adr/0009-seven-layer-ai-engineering-controls.md`, feature guide `docs/features/seven-layer-ai-controls/README.md` indexed in `docs/features/README.md`, surgical updates to `.agents/docs/token-budget.md`, and Full-lane governance/acceptance artifacts under `.specify/features/seven-layer-ai-controls/`.

## 4. Acceptance criteria & user stories

### User stories

- **US-7L-001 (Maintainer static & fast-loop checks — Package 1):** As a framework maintainer, I want one static integrity gate, a single-process `run_command` hook dispatcher, a parallel `verify-fast.mjs` runner, and zero-dependency CI so structural drift and guardrail regressions fail fast in seconds.
- **US-7L-002 (Workspace owner updater safety & diagnostics — Package 2):** As a target-repo maintainer, I want runtime postcondition contracts, exhaustive state-space and property proofs, aligned `install.sh`/`install.ps1` ignore blocks, and a redacted `--doctor` command so upgrades never delete/corrupt my files or leak secrets when diagnosing drift.
- **US-7L-003 (Workflow author context & routing audit — Package 3):** As a workflow author, I want an offline deterministic benchmark over `AGENTS.md` T1–T7 triggers, 50-skill routing, and token ROI (`KEEP / TRIM / REJECT`) so context bloat or routing ambiguity is caught before release.

### Acceptance criteria

- Total skill count remains exactly 50 (`9 hot / 41 cold`); zero external npm/pip dependencies or TLA+/Z3 runtimes added; zero `.pyc` artifacts left under `.agents/`.
- `check-framework.mjs --root . --json` exits `0` on the live repo and fails on temp fixtures with broken relative links, orphan skills, or catalog mismatches.
- `run-command-dispatcher.js` blocks unsafe commands across Antigravity and Claude Code payloads, allows safe commands, preserves 22/22 standalone `test-hooks.js` checks, and `prisma-safety-guard.js` `PostToolUse` does not crash on `schema.prisma`.
- `verify-fast.mjs --full` and `.github/workflows/verify.yml` execute the full verification battery with zero `npm install`.
- `sync_tree()` enforces all three postconditions (`ValueError("Sync contract violation: ...")` on breach); `test-invariants-and-doctor.py` passes exhaustive BFS, lifecycle predicate, 40×3 seeded property, installer parity, and `--doctor` redaction tests with zero leaked secret substrings.
- `eval-context.mjs --root . --json` exits `0` with `16/16` lane scenarios, `15/15` routing scenarios, `0` `REJECT` findings, and positive cold-tier frontmatter deferral; temp fixtures trigger `REJECT`, `AGENTS.md` contract failure, and `--fail-on-trim` failure as specified.
- `validate-agents.py --root . --strict`, skill index/catalog checks, ADR 0009, indexed feature guide, and independent Gate 3 Tri-Pass review (`APPROVE`, zero Critical/High) all pass.
