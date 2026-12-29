# Context Pack — Seven-Layer AI Engineering Controls

- **Feature:** `seven-layer-ai-controls` | **Lane:** Full (`T1`) | **Baseline:** `SIGNED-OFF v1.0` | **Plan/Tasks:** `APPROVED`
- **Constraints:** Zero external npm/pip dependencies (Node.js built-ins + Python 3 stdlib only); zero TLA+/Z3 runtimes; keep exactly 50 skills (`9 hot / 41 cold`, create NO `SKILL.md`); file `< 800` lines (`update-engine.py < 760`), fn `< 50` lines, nesting `< 3`; no third `.py` updater module; zero `.pyc` artifacts under `.agents/`; zero autonomous Git commands.

## Requirements in Play

- `BR-7L-001` / `REQ-7L-001` (**Package 1 — Layers 1, 2, 6**): static schema/catalog/hooks/Markdown-link/orphan/syntax gate (`check-framework.mjs`); single-process `PreToolUse` `run_command` dispatcher (`run-command-dispatcher.js`) + `prisma-safety-guard.js` `fs`/`path` fix + preserved standalone hook execution; parallel `verify-fast.mjs` + `.github/workflows/verify.yml`.
- `BR-7L-002`, `BR-7L-003` / `REQ-7L-002` (**Package 2 — Layers 3, 4, 5**): `sync_tree()` postconditions (Zero Deletion, Protected SHA-256 preservation, `--yes` zero unowned overwrite/manifest adoption) in `update-state.py`/`update-engine.py`; `install.ps1` ignore-block parity with `install.sh`; redacted `update-engine.py --doctor [--json]`; exhaustive 3-Way Hash BFS, production-lifecycle gate predicates, seeded 40×3 fuzzing, installer differential parity, and redaction tests (`test-invariants-and-doctor.py`).
- `BR-7L-004` / `REQ-7L-003` (**Package 3 — Layer 7**): deterministic offline `eval-context.mjs` + `.agents/evaluations/context-eval-scenarios.json` verifying `AGENTS.md` §2 `T1`–`T7` & 40k/250k contract, 16 lane scenarios, 15 routing scenarios (zero retired skills), and `KEEP / TRIM / REJECT` token ROI (`chars / 4` estimate, non-billing).
- `REQ-7L-004`: `adr/0009-seven-layer-ai-engineering-controls.md`, `docs/features/seven-layer-ai-controls/README.md` indexed in `docs/features/README.md`, `.agents/docs/token-budget.md` updates, and Full-lane acceptance closure.

## Contracts & Exact File Boundaries

| Slice | Owned Files |
| --- | --- |
| `spec-docs` | `.specify/features/seven-layer-ai-controls/*`, `adr/0009-seven-layer-ai-engineering-controls.md`, `docs/features/seven-layer-ai-controls/README.md`, `docs/features/README.md`, `.agents/docs/token-budget.md`, `.specify/metrics/*` |
| `static-fast` | `.agents/scripts/check-framework.mjs`, `.agents/scripts/hooks/run-command-dispatcher.js`, 7 `run_command` hooks in `.agents/scripts/hooks/`, `.agents/hooks.json`, `optional-stack-skills/catalog.json`, `.agents/catalog.json`, `.agents/scripts/verify-fast.mjs`, `.github/workflows/verify.yml`, `.agents/scripts/test/test-static-and-fast.mjs` |
| `invariants` | `.agents/scripts/update-state.py`, `.agents/scripts/update-engine.py`, `install.ps1`, `.agents/scripts/test/test-invariants-and-doctor.py` |
| `eval-bench` | `.agents/evaluations/context-eval-scenarios.json`, `.agents/scripts/eval-context.mjs`, `.agents/scripts/test/test-eval-context.mjs` |
| `verifier` | `.specify/features/seven-layer-ai-controls/implementation/review-round-1.md` (read-only on all other files) |

## Verification Gate

Gate 3 requires `verify-fast.mjs --full`, `validate-agents.py --strict`, `build-skill-index.mjs --check` & `--catalog-check`, `check-framework.mjs --json`, `eval-context.mjs --json`, `update-engine.py --doctor --json`, all Python/Node test suites, and Tri-Pass audit (`APPROVE`, zero Critical/High).
