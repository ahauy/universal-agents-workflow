# Seven-layer AI engineering controls — Acceptance Report

Date: 2026-12-29
Status: DEV_COMPLETE — verification passed; independent Gate 3 Round 1 `APPROVE` with zero Critical/High/Medium findings.

## Delivered

Preserved exactly **50 skills (`9 hot / 41 cold`)**, [ADR 0003](../../../adr/0003-download-only-distribution.md) zero-dependency download-only distribution (Node.js built-ins and Python 3 stdlib only; no npm/pip packages, no TLA+/Z3 runtimes, no new `SKILL.md`), and updater zero-deletion behavior across three packages ([ADR 0009](../../../adr/0009-seven-layer-ai-engineering-controls.md)):

1. **Package 1 (Layers 1, 2 & 6 — Static Gate, Fast Command Hooks & Parallel CI):**
   - Added `.agents/scripts/check-framework.mjs` (`version.json`, catalog byte parity & `source_path` targets, `.agents/hooks.json` paths, relative Markdown links ignoring fenced/inline code, `.agents/SKILLS.md` orphan checks, zero-`.pyc` `node --check` / Python `ast.parse` / `bash -n install.sh`). Fixed 2 stale catalog paths (`command-update`, `ponytail`) in `optional-stack-skills/catalog.json` and synced `.agents/catalog.json`.
   - Fixed missing `fs`/`path` imports in `.agents/scripts/hooks/prisma-safety-guard.js`; added `evaluate(input)` exports + `require.main === module` guards across all 7 `run_command` hooks; consolidated `PreToolUse` `run_command` guardrails into `.agents/scripts/hooks/run-command-dispatcher.js` via `.agents/hooks.json` (`run-command-guardrails`, `timeout: 120`) while preserving `PostToolUse` and standalone hook execution.
   - Added `.agents/scripts/verify-fast.mjs` (parallel runner with `--full` and `--json`), `.github/workflows/verify.yml` (Node 22 + Python 3.12, zero `npm install`), and `.agents/scripts/test/test-static-and-fast.mjs`.
2. **Package 2 (Layers 3, 4 & 5 — Sync Contracts, Proofs, Parity & Redacted `--doctor`):**
   - Added `snapshot_sync_contracts()` and `verify_sync_contracts()` in `.agents/scripts/update-state.py` wired around `sync_tree()` in `.agents/scripts/update-engine.py` (702 lines `< 760`, zero third `.py` module), enforcing Zero Deletion, Protected SHA-256 preservation, and `--yes` unowned immutability / no silent manifest adoption.
   - Added `update-engine.py --doctor [--json]` (`diagnose_workspace()` in `update-state.py`) reporting workspace health, drift, derived state, and tooling without opening `.env*`/`*.pem`/`*.key` or non-JSON user files, with regex redaction to `[REDACTED]`.
   - Fixed `$ignoreFull` and `$ignoreHybrid` parity in `install.ps1` (`.claude/settings.json` comment + entry) to match `install.sh`.
   - Added `.agents/scripts/test/test-invariants-and-doctor.py` covering 192-case single-step + multi-step BFS 3-Way Hash proofs, 640-state production-lifecycle gate predicate proof, 40×3 seeded property fuzzing (`Random(20261229)`), installer differential parity, and `--doctor` secret-redaction checks.
3. **Package 3 (Layer 7 — Deterministic Offline Context ROI & Routing Benchmark):**
   - Added `.agents/evaluations/context-eval-scenarios.json` (`maxAgentsMdTokens: 3200`, 16 lane scenarios, 15 routing scenarios, 6 retired IDs), `.agents/scripts/eval-context.mjs`, and `.agents/scripts/test/test-eval-context.mjs`.
4. **Governance & Documentation:**
   - Recorded Full-lane governance artifacts in `.specify/features/seven-layer-ai-controls/`, [ADR 0009](../../../adr/0009-seven-layer-ai-engineering-controls.md), indexed [feature guide](../../../docs/features/seven-layer-ai-controls/README.md), and surgical updates to [token-budget.md](../../../.agents/docs/token-budget.md).

## Independent Verification Evidence (Gate 3)

All suites executed independently in read-only mode by `verifier` (recorded in [Round 1 review](implementation/review-round-1.md)):

| Suite / Check | Result | Exact Counts |
| --- | --- | --- |
| `node .agents/scripts/verify-fast.mjs --full` | PASS (exit 0) | 18/18 checks passed in 4.76s (4,757ms) |
| `python3 -B .agents/scripts/validate-agents.py --root . --strict` | PASS (exit 0) | 25 agent + 86 instruction files: 0 errors, 0 warnings |
| `node .agents/scripts/build-skill-index.mjs --check` & `--catalog-check` | PASS (exit 0) | 50 skills (`9 hot / 41 cold`), catalog byte-identical |
| `node .agents/scripts/check-framework.mjs --root . --json` | PASS (exit 0) | 6/6 checks OK, 0 violations |
| `node .agents/scripts/eval-context.mjs --root . --json` | PASS (exit 0) | Contract VALID (`40k`/`250k`, `T1`–`T7`), lanes `16/16`, routing `15/15` (`0` retired), `KEEP=57 TRIM=6 REJECT=0`, `92.0%` cold frontmatter deferred |
| `python3 -B .agents/scripts/update-engine.py --doctor --json` | PASS (exit 0) | `healthy: true`, 0 errors, 0 secret leaks |
| `node --test` (4 `.mjs` suites) | PASS (exit 0) | 31/31 passed (`test-catalog`: 3, `test-derived-updates`: 12, `test-static-and-fast`: 10, `test-eval-context`: 6) |
| `node .agents/scripts/test/test-hooks.js` | PASS (exit 0) | 22/22 passed, 0 failed |
| Python `unittest` (8 `test-*.py` files via `python3 -B`) | PASS (exit 0) | 59 ran: 56 passed, 3 skipped (`pwsh` unavailable on macOS), 0 failed |
| Bytecode & scratch hygiene | PASS | 0 `.pyc` files, 0 `__pycache__` directories under `.agents/` |

## Review Verdict & Limits

- **Gate 3 Verdict:** Independent [Round 1](implementation/review-round-1.md) **`APPROVE`** — 0 Critical, 0 High, 0 Medium findings across Pass A (Standards & Security), Pass B (Spec Fidelity), and Pass C (`Lean already. Ship.`).
- **Low observations handled:**
  - `[SPEC-001]` Fixed `docs/features/seven-layer-ai-controls/README.md` table command from `python3 -m unittest ...` to `python3 -B .agents/scripts/test/test-invariants-and-doctor.py` in Phase 2.
  - `[ARCH-001]` Benign UTF-8 BOM on `install.ps1:1` logged for awareness; all installer tests and differential parity checks pass.
- **Limits:** Three PowerShell execution tests were skipped because `pwsh` is not installed on the macOS host (Windows PowerShell runtime execution is not certified here). `eval-context.mjs` token figures are `chars / 4` text-size estimates, not billed-token guarantees. No Git commit, push, or live release/deployment was performed.

[Feature guide](../../../docs/features/seven-layer-ai-controls/README.md) · [Independent review](implementation/review-round-1.md) · [ADR 0009](../../../adr/0009-seven-layer-ai-engineering-controls.md)
