# Implementation Plan — Seven-Layer AI Engineering Controls

Status: APPROVED
Date: 2026-12-29
Authority: Owner explicitly approved implementing all 3 zero-dependency 7-layer AI engineering control packages via `/swarm`.

## Slice Architecture (Disjoint File Ownership)

1. **`spec-docs` (Governance, ADR 0009, Docs & Closure):**
   - Owns `.specify/features/seven-layer-ai-controls/{baseline.md,requirements.md,spec.md,plan.md,tasks.md,context-pack.md,CHANGELOG.md,acceptance-report.md}`, `adr/0009-seven-layer-ai-engineering-controls.md`, `docs/features/seven-layer-ai-controls/README.md`, `docs/features/README.md`, `.agents/docs/token-budget.md`, and metrics recording via `.agents/scripts/metrics.mjs`.
   - Phase 1: sign off baseline/spec/plan/tasks/context-pack, write ADR 0009, create and index feature README, update `token-budget.md`.
   - Phase 2 (post-Gate 3): update `tasks.md`, `CHANGELOG.md`, write `acceptance-report.md`, add acceptance link to feature README, and close metrics.

2. **`static-fast` (Package 1 — Layers 1, 2 & 6):**
   - Owns `.agents/scripts/check-framework.mjs`, `.agents/scripts/hooks/run-command-dispatcher.js`, the 7 `run_command` hook modules under `.agents/scripts/hooks/`, `.agents/hooks.json`, `optional-stack-skills/catalog.json`, `.agents/catalog.json`, `.agents/scripts/verify-fast.mjs`, `.github/workflows/verify.yml`, and `.agents/scripts/test/test-static-and-fast.mjs`.

3. **`invariants` (Package 2 — Layers 3, 4 & 5):**
   - Owns `.agents/scripts/update-state.py`, `.agents/scripts/update-engine.py`, `install.ps1`, and `.agents/scripts/test/test-invariants-and-doctor.py`.

4. **`eval-bench` (Package 3 — Layer 7):**
   - Owns `.agents/evaluations/context-eval-scenarios.json`, `.agents/scripts/eval-context.mjs`, and `.agents/scripts/test/test-eval-context.mjs`.

5. **`verifier` (Independent Read-Only Gate 3 QA Reviewer):**
   - Owns only `.specify/features/seven-layer-ai-controls/implementation/review-round-1.md`.
   - Executes the full verification battery (`verify-fast.mjs --full`, `validate-agents.py --strict`, skill index/catalog checks, `check-framework.mjs`, `eval-context.mjs`, `update-engine.py --doctor --json`, all Python & Node test suites) and performs Tri-Pass Audit (Pass A Standards & Security, Pass B Spec Fidelity, Pass C Lean/Ponytail).

## Risks & Verification Controls

- **Isolated installer packaging:** Avoid adding a third Python module to `.agents/scripts/`; keep updater helpers in `update-state.py`.
- **Bytecode droppings:** Use Python `ast.parse` (not `py_compile`) in static syntax checks and verify zero `__pycache__`/`.pyc` artifacts under `.agents/`.
- **Markdown link hygiene:** Create target docs before linking them from index files; strip fenced code and inline backticks in link checking.
- **Zero Git mutation:** All workers strictly refrain from `git add`/`commit`/`push`/`reset`/`checkout`.
