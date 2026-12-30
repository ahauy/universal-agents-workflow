# Baseline: project-foundation-and-sharded-backlog

Status: SIGNED-OFF v1.0
Date: 2026-12-30
Owner approval: Owner explicitly approved the Phase 0 Project Foundation (Gate 0) & Hybrid 2D Sharded Backlog design and implementation via `/swarm`.

## Baseline Decisions

1. **Phase 0 Foundation Suite & Gate 0 (`/command-project-foundation`):**
   - Author 6 reusable templates under `.specify/templates/foundation/` (`01-product-foundation-template.md`, `02-domain-and-data-template.md`, `03-architecture-and-contracts-template.md`, `04-ux-and-screens-template.md`, `DESIGN-template.md`, `05-quality-and-gate0-template.md`).
   - Add hot skill `.agents/skills/command-project-foundation/SKILL.md` (`aliases: "/project-foundation /foundation /project-init"`) activating `wayfinder` -> `grilling` -> `domain-baseline` Stage 3 & Stage 5 rules to produce `docs/foundation/01..05` (+ conditional root `DESIGN.md` & conditional `docs/exports/{BRD,PRD}.md`).
   - Gate 0 (`docs/foundation/05-quality-and-gate0.md` = `SIGNED-OFF v1.0`) blocks greenfield `/generate-backlog` sharding unless explicitly bypassed on brownfield workspaces.
2. **Hybrid 2D Sharded Backlog (`docs/backlog/`) & Backward Compatibility:**
   - Author 4 templates under `.specify/templates/backlog/` (`README-template.md`, `platform-layer-template.md`, `epic-readme-template.md`, `story-template.md`) separating foundational `00-platform-layers/L*.md` tasks from `epics/EPIC-<NN>-<slug>/US-<MOD>-<NN>-<slug>.md` story shards structured across 5 Dependency Layers.
   - Preserve full backward compatibility for legacy single-file `docs/PRODUCT_BACKLOG_ROADMAP.md` (schema `1.1`/`1.2`) across `/generate-backlog`, `/continue`, `/resume`, and `checkpoint.mjs`.
3. **Macro -> Micro Delta Inheritance:**
   - Fast lane reads matching `docs/foundation/*` and `DESIGN.md` excerpts on demand without creating `.specify/features/<slug>/`.
   - Full lane (`domain-baseline`, `technical-planning`, `implementation-orchestrator`) inherits signed-off Gate 0 global rules/contracts/screens and story layer tasks, authoring only the feature delta.
4. **Non-Negotiable Invariants:**
   - Core skill inventory moves from `24 (9 hot / 15 cold)` to `25 (10 hot / 15 cold)` while keeping `hotFrontmatterTokens <= 600`, `agentsMdTokens <= 3200`, `AGENTS.md` §2 `T1`–`T7` and `40k`/`250k` untouched, `TRIM = 0`, `REJECT = 0`, Zero Deletion protected paths for target project artifacts, immutable accepted ADRs `0001..0013` / `ADR-001`, and zero autonomous Git writes.

## Dev Handover Brief

- **Signed-off inputs:** `requirements.md` (`BR-FND-001..005`, `REQ-FND-001..006`), `spec.md`, `plan.md`, `tasks.md`, and `adr/0014-project-foundation-gate0-and-sharded-backlog.md`.
- **Execution:** 5 disjoint author slices (`templates-author`, `skills-ba-author`, `scripts-and-engine`, `docs-and-governance`, `tests-author`) + independent read-only Gate 3 `verifier`.
