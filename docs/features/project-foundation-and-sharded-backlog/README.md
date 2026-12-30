# Project Foundation (Gate 0) & Sharded Backlog

## Summary

Adds a formal Phase 0 project inception workflow (`/command-project-foundation` -> **Gate 0**) producing a 5-file Foundation Suite (`docs/foundation/01..05`, plus conditional root `DESIGN.md` and `docs/exports/{BRD,PRD}.md`), introduces a Hybrid 2D Sharded Backlog under `docs/backlog/` (`00-platform-layers/` + `epics/`), and wires Macro -> Micro Delta inheritance across Fast and Full lanes with full backward compatibility for `docs/PRODUCT_BACKLOG_ROADMAP.md`.

## Key Changes

- **Foundation & Backlog Templates:** Added 6 foundation templates under `.specify/templates/foundation/` (`01-product-foundation-template.md` through `05-quality-and-gate0-template.md` + `DESIGN-template.md`) and 4 backlog templates under `.specify/templates/backlog/` (`README-template.md`, `platform-layer-template.md`, `epic-readme-template.md`, `story-template.md`), while preserving `.specify/templates/PRODUCT_BACKLOG_ROADMAP-template.md` for legacy workspaces.
- **Gate 0 BA Activation & Skill Updates (`25` skills: `10 hot / 15 cold`):**
  - Added hot skill `.agents/skills/command-project-foundation/SKILL.md` (`/project-foundation`, `/foundation`, `/project-init`) orchestrating `wayfinder` -> `grilling` -> `domain-baseline` Stage 3 & Stage 5 rules to reach Gate 0 `SIGNED-OFF v1.0`.
  - Upgraded `command-generate-backlog` and `command-continue-project` for Gate 0 inheritance, Hybrid 2D `docs/backlog/` sharding (with 5 Dependency Layers per story), and legacy `docs/PRODUCT_BACKLOG_ROADMAP.md` fallback.
  - Wired Macro -> Micro Delta inheritance into `domain-baseline`, `technical-planning`, and `implementation-orchestrator`, and updated `command-resume`, `command-git-push`, and `command-skill-setup`.
- **Checkpoint, Updater & Context Evals:**
  - Extended `.agents/scripts/checkpoint.mjs` with `await_gate_0` detection (`docs/foundation/05-quality-and-gate0.md`) and dual-format in-progress discovery across `docs/backlog/` and `docs/PRODUCT_BACKLOG_ROADMAP.md`.
  - Added `DESIGN.md`, `docs/foundation/`, `docs/backlog/`, `docs/exports/`, `docs/PRODUCT_BACKLOG_ROADMAP.md`, `docs/OPERATIONS.md`, and `docs/releases/` to `DEFAULT_PROTECTED` in `.agents/scripts/update-engine.py` and `.agents/scripts/update-state.py`.
  - Updated `build-skill-index.mjs`, `.agents/SKILLS.md`, and `.agents/evaluations/context-eval-scenarios.json` (`25 = 10 hot / 15 cold`, `ROUTE-17`).
- **Governance & Contracts:** Updated `AGENTS.md` (Step 0, Gate 0, Data plane), `.agents/docs/pipeline-detail.md`, `.agents/docs/smart-update-guide.md`, `README.md`, and recorded [ADR 0014](../../../adr/0014-project-foundation-gate0-and-sharded-backlog.md).

## References

- [ADR 0014](../../../adr/0014-project-foundation-gate0-and-sharded-backlog.md)
- [Pipeline detail](../../../.agents/docs/pipeline-detail.md)
- [Smart update guide](../../../.agents/docs/smart-update-guide.md)
- [Skill catalog](../../../.agents/SKILLS.md)
