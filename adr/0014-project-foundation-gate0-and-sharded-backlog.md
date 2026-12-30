# 0014: Project foundation Gate 0 and sharded backlog

Status: Accepted
Date: 2026-12-30
Supersedes: [0013: Retire optional stack packs and add quota-safe session resume](0013-retire-stack-packs-and-quota-safe-resume.md) (skill inventory count `24 (9 hot / 15 cold)` -> `25 (10 hot / 15 cold)`)

## Context

1. Greenfield projects lacked a formal project-wide Phase 0 foundation baseline before backlog generation. Without signed-off global personas, RBAC, core ERD/PII rules, API/error contracts, and visual tokens, teams repeated foundational BA questions across every Full-lane feature or drifted on cross-cutting architecture rules.
2. As products scaled past a single epic, the single-file `docs/PRODUCT_BACKLOG_ROADMAP.md` grew unwieldy, forcing agents running `/continue` to load unrelated epics and stories into context while lacking an explicit separation between foundational platform layers and feature stories.

## Decision

1. **Phase 0 5-file Foundation Suite & Gate 0 (`/command-project-foundation`):**
   - Ship 6 foundation templates under `.specify/templates/foundation/` (`01-product-foundation-template.md`, `02-domain-and-data-template.md`, `03-architecture-and-contracts-template.md`, `04-ux-and-screens-template.md`, `DESIGN-template.md`, and `05-quality-and-gate0-template.md`).
   - Add hot skill `.agents/skills/command-project-foundation/SKILL.md` (`aliases: "/project-foundation /foundation /project-init"`), bringing core skills to `25 (10 hot / 15 cold)` while staying within the `<= 12` hot-skill and `<= 600` hot frontmatter token budgets.
   - Orchestrate existing BA skills (`wayfinder` -> `grilling` -> `domain-baseline` Stage 3 & Stage 5 rules) to author `docs/foundation/01..05` (+ conditional root `DESIGN.md` when UI exists, and conditional `docs/exports/{BRD,PRD}.md` rendered only for external sign-off and stamped `GENERATED FROM ../foundation/01-product-foundation.md — DO NOT EDIT BY HAND`).
   - Enforce **Gate 0**: explicit user approval marking `docs/foundation/05-quality-and-gate0.md` as `SIGNED-OFF v1.0` blocks greenfield `/generate-backlog` sharding unless explicitly bypassed on brownfield workspaces.
2. **Macro -> Micro Delta Inheritance:**
   - **Fast lane** reads only the relevant `docs/foundation/*` and `DESIGN.md` excerpts on demand without creating `.specify/features/<slug>/`.
   - **Full lane** (`domain-baseline`, `technical-planning`, `implementation-orchestrator`) inherits Global RBAC, Core ERD/PII/Audit, `BR-GLOBAL-###`, C4/API/error contracts, screen inventory, and story Layer 1–5 tasks directly, authoring only the feature-specific delta in `.specify/features/<slug>/`.
3. **Hybrid 2D Sharded Backlog (`docs/backlog/`):**
   - Ship 4 backlog templates under `.specify/templates/backlog/` (`README-template.md`, `platform-layer-template.md`, `epic-readme-template.md`, `story-template.md`).
   - Upgrade `/command-generate-backlog` to inherit Gate 0 and render `docs/backlog/README.md` (schema `2.0`, `< 150` lines), `docs/backlog/00-platform-layers/L*.md`, and `docs/backlog/epics/EPIC-<NN>-<slug>/{README.md,US-<MOD>-<NN>-<slug>.md}` with applicable tasks organized across 5 Dependency Layers (Data & Schema -> Domain Logic -> API & Contracts -> UI & 4 UX States -> Verification).
   - Upgrade `/command-continue-project` and `checkpoint.mjs` (`await_gate_0` + dual-format `docs/backlog/` discovery) to consume only the active shard.
4. **Backward Compatibility & Zero Deletion Protection:**
   - Legacy single-file `docs/PRODUCT_BACKLOG_ROADMAP.md` (schema `1.1`/`1.2`) remains fully supported by `/command-generate-backlog`, `/command-continue-project`, `/command-resume`, and `checkpoint.mjs`.
   - Extend `update-engine.py` `DEFAULT_PROTECTED` and `update-state.py` upgrade notice with `DESIGN.md`, `docs/foundation/`, `docs/backlog/`, `docs/exports/`, `docs/PRODUCT_BACKLOG_ROADMAP.md`, `docs/OPERATIONS.md`, and `docs/releases/` so upgrades never overwrite project artifacts.

## Consequences

- Greenfield teams establish a single signed-off project baseline (Gate 0) before sharding work, eliminating cross-feature BA repetition and architectural drift.
- Sharding into `00-platform-layers/` and self-contained `US-*.md` files keeps per-story context lean and orders platform prerequisites ahead of dependent stories.
- Existing workspaces using `docs/PRODUCT_BACKLOG_ROADMAP.md` continue operating and upgrading safely without forced migration.
