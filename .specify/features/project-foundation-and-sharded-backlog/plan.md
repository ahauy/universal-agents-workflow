# Implementation Plan — Project Foundation (Gate 0) & Sharded Backlog

Status: APPROVED
Date: 2026-12-30
Authority: Owner explicitly approved the Phase 0 Project Foundation (Gate 0) & Hybrid 2D Sharded Backlog plan via `/swarm`.

## Disjoint Slices

1. **`templates-author` (`.specify/templates/**`):**
   - Create 6 templates under `.specify/templates/foundation/` and 4 templates under `.specify/templates/backlog/`.
   - Fix stale skill path and add legacy compatibility note in `.specify/templates/PRODUCT_BACKLOG_ROADMAP-template.md`.
2. **`skills-ba-author` (`.agents/skills/**`, `.agents/skill-library/**`):**
   - Create `.agents/skills/command-project-foundation/SKILL.md` (`<= 125` lines).
   - Update `command-generate-backlog`, `command-continue-project`, `command-resume`, `command-git-push`, `command-skill-setup/references/onboarding.md`, `domain-baseline`, `technical-planning`, and `implementation-orchestrator`.
3. **`scripts-and-engine` (`.agents/scripts/*`, `.agents/evaluations/*`, `.agents/SKILLS.md`):**
   - Upgrade `checkpoint.mjs` (`await_gate_0` + dual-format backlog discovery), `update-engine.py` / `update-state.py` (protected paths), `build-skill-index.mjs` (`command-project-foundation`), `context-eval-scenarios.json` (`25 = 10 hot / 15 cold`, `ROUTE-17`), and regenerate `.agents/SKILLS.md` after skills land.
4. **`docs-and-governance` (`AGENTS.md`, `.agents/docs/*`, `README.md`, `adr/0014*`, `docs/features/*`, `.specify/features/*`):**
   - Update `AGENTS.md`, `.agents/docs/pipeline-detail.md`, `.agents/docs/smart-update-guide.md`, `README.md`, `adr/README.md`, `docs/features/README.md`.
   - Create `adr/0014-project-foundation-gate0-and-sharded-backlog.md`, `docs/features/project-foundation-and-sharded-backlog/README.md`, and `.specify/features/project-foundation-and-sharded-backlog/{baseline,requirements,spec,plan,tasks}.md`.
5. **`tests-author` (`.agents/scripts/test/**`):**
   - Update `test-workflow.py`, `test-eval-context.mjs`, `test-checkpoint.mjs`, and `test-installers.py`.
6. **`verifier` (Independent Read-Only Gate 3 QA):**
   - Run all 6 verification gates (`check-framework.mjs`, `build-skill-index.mjs --check`, `eval-context.mjs --fail-on-trim`, `verify-fast.mjs --full`, `sync-harnesses.mjs --dry-run`, Git hygiene check).
