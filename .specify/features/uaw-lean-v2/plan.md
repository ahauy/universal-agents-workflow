# Implementation Plan — UAW Lean v2

Status: APPROVED
Date: 2026-12-29
Authority: Owner approved Level 2 ("UAW Lean v2") architectural consolidation via `/swarm`.

## Disjoint Slices

1. **`static-fast` (Skills, Agents, Rules, Stubs & Harness Sync):**
   - Deletes `.agents/rules/common`, `.agents/models`, `detect-models.mjs`, `.agents/mcp_config.json`, `.agents/skills.json`, `.opencode`, `.specify/workflows`, legacy checklist/constitution templates, `.DS_Store`.
   - Consolidates `.agents/agents/` (`13 -> 3`), consolidates cold skills (`31 -> 15`, total `23 = 8 hot / 15 cold`), updates `optional-stack-skills/catalog.json` (`34 -> 33`), regenerates `.agents/SKILLS.md` & `.agents/catalog.json`, updates `sync-harnesses.mjs` & root shims.
2. **`invariants` (Thin Installers & Python Test Suites):**
   - Centralizes `configure_git_tracking` & `ensure_upgrade_notice` in `update-state.py` + `update-engine.py`; shrinks `install.sh` & `install.ps1` (UTF-8 no BOM) to `< 120L`; updates all Python test suites (`test-invariants-and-doctor.py`, `test-workflow.py`, `test-distribution-cleanup.py`, `test-local-instructions.py`, `test-update-integration.py`).
3. **`eval-bench` (23-Skill Context Evals & Node Tests):**
   - Updates `.agents/evaluations/context-eval-scenarios.json`, `.agents/scripts/eval-context.mjs`, `.agents/scripts/test/{test-eval-context,test-catalog,test-derived-updates}.mjs`.
4. **`spec-docs` (Core Contracts, 4 Lean Docs, ADR 0011 & Governance):**
   - Consolidates `.agents/docs/` (`11 -> 4`), deletes `docs/examples/`, updates `AGENTS.md`, `.agents/AGENTS.md`, `GEMINI.md`, `docs/architecture/LANGUAGE_PACK_SPEC.md`, `README.md`, `optional-stack-skills/README.md`, writes `.specify/features/uaw-lean-v2/*`, `adr/0011-uaw-lean-v2-architecture.md`, updates `adr/README.md`, writes `docs/features/uaw-lean-v2/README.md` and indexes in `docs/features/README.md`.
5. **`verifier` (Independent Read-Only Gate 3 QA):**
   - Runs complete verification battery and Tri-Pass audit before Phase 2 closure.
