# Implementation Plan — Lean Skill Pruning

Status: APPROVED
Date: 2026-12-29
Authority: Owner explicitly selected Option 2 (Lean Skill Pruning) following the 7-layer ROI audit.

## Disjoint Slices

1. **`spec-docs` (Governance, ADR 0010 & Active Docs):**
   - Owns `.specify/features/lean-skill-pruning/*`, `adr/0010-lean-skill-pruning-for-frontier-ai.md`, `adr/README.md`, `docs/features/lean-skill-pruning/README.md`, `docs/features/README.md`, `README.md`, `optional-stack-skills/README.md`, and `.agents/docs/{failure-modes,pipeline-detail,production-lifecycle,reading-map,skills-cheatsheet,workflow-step-by-step}.md`.
2. **`static-fast` (Pruning, Trimming, Catalog/Index Regen & Skill/Agent Cleanup):**
   - Deletes 11 core skill dirs + 5 optional framework pack dirs, removes 7 catalog items, trims `diagnosing-bugs/SKILL.md` and `scaffold-architecture/SKILL.md` to `<= 120` lines, updates `build-skill-index.mjs`, regenerates `.agents/SKILLS.md` and `.agents/catalog.json`, and removes stale retired-skill pointers in retained skills/agents.
3. **`eval-bench` (39-Skill Evals & Node Tests):**
   - Updates `.agents/evaluations/context-eval-scenarios.json`, `.agents/scripts/eval-context.mjs`, `.agents/scripts/test/{test-eval-context,test-catalog,test-derived-updates}.mjs`.
4. **`invariants` (Python Regression & Preservation Tests):**
   - Updates `.agents/scripts/test/{test-workflow,test-distribution-cleanup,test-local-instructions,test-update-integration}.py`.
5. **`verifier` (Independent Read-Only Gate 3 QA):**
   - Executes full verification battery (`verify-fast.mjs --full`, `eval-context.mjs --fail-on-trim`, `check-framework.mjs`, `validate-agents.py --strict`, preservation checks) and issues Gate 3 verdict before Phase 2 closure.
