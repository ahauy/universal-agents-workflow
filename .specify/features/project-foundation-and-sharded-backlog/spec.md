# Technical Specification — Project Foundation (Gate 0) & Sharded Backlog

## 1. Templates (`.specify/templates/`)

- **Foundation Suite (`.specify/templates/foundation/`):**
  - `01-product-foundation-template.md` — Charter, KPIs, Stakeholder Matrix, Won't-Have, Personas/Journeys (`flowchart TD`), Epic Map, `ASM-PROJ-###` / `RISK-PROJ-###`, conditional `docs/exports/{BRD,PRD}.md` note.
  - `02-domain-and-data-template.md` — Global RBAC matrix, conceptual ERD (`erDiagram`), core lifecycles (`stateDiagram-v2`), Data Dictionary & PII/encryption/retention rules, immutable audit triggers, `BR-GLOBAL-###`.
  - `03-architecture-and-contracts-template.md` — C4 Context/Container (`flowchart`), stack & module blueprint, API/error envelope governance (`ERR_<DOMAIN>_###`), 3rd-party integrations & fallbacks (env var names only), NFRs & SLA budgets.
  - `04-ux-and-screens-template.md` — Sitemap, Screen & Route inventory, wireflows, global 4 UX states (`Empty`, `Loading`, `Error`, `Success`), WCAG AA & i18n rules.
  - `DESIGN-template.md` — Surface classification, 3 Dials (`DESIGN_VARIANCE`, `MOTION_INTENSITY`, `VISUAL_DENSITY`), palette/hairline tokens, typography hierarchy, motion/hover physics, anti-slop exclusions.
  - `05-quality-and-gate0-template.md` — Test & verification strategy, cross-doc contradiction & IEEE 29148 audit, root traceability matrix, Gate 0 sign-off block (`Gate 0 Status: <DRAFT | SIGNED-OFF v1.0>`).
- **Sharded Backlog (`.specify/templates/backlog/`):**
  - `README-template.md` — Master index (`schema-version: "2.0"`, `< 150` lines, `foundation-gate0`, MoSCoW/RICE, DAG, ordered execution queue).
  - `platform-layer-template.md` — `00-platform-layers/L<N>-<slug>.md` atomic foundational layer tasks.
  - `epic-readme-template.md` — `epics/EPIC-<NN>-<slug>/README.md` outcome, traceability, scope fences, story table.
  - `story-template.md` — `US-<MOD>-<NN>-<slug>.md` (~80–110 lines) with frontmatter, Given-When-Then `AC-1..N`, 5 Dependency Layers (Data -> Domain -> API -> UI -> Verification), and `DEV_COMPLETE` evidence.
- **Legacy Backlog:** `.specify/templates/PRODUCT_BACKLOG_ROADMAP-template.md` fixes stale `command-continue-project` path and notes legacy compatibility.

## 2. Skills Inventory (`25 = 10 hot / 15 cold`)

- **New Hot Skill:** `.agents/skills/command-project-foundation/SKILL.md` (Agent Skills standard frontmatter, `aliases: "/project-foundation /foundation /project-init"`, `<= 125` lines) orchestrating `wayfinder` -> `grilling` -> `domain-baseline` Stage 3 & Stage 5 rules.
- **Updated Hot Skills:** `command-generate-backlog` (Gate 0 inheritance + Hybrid 2D sharding), `command-continue-project` (dual-format `docs/backlog/` -> legacy fallback + Fast/Full layer execution), `command-resume` (`await_gate_0` + sharded backlog), `command-git-push` (Layer 5 includes `docs/foundation/**`, `docs/backlog/**`, `docs/exports/**`, `DESIGN.md`), `command-skill-setup/references/onboarding.md` (greenfield next step).
- **Updated Cold Skills:** `domain-baseline` (Macro -> Micro Delta inheritance + Gate 0 audit note), `technical-planning` (inherit `03`/`04` contracts & map story Layers 1–5), `implementation-orchestrator` (reuse story Layer 1–5 breakdown in `slice-plan.md`).

## 3. Engine, Checkpoint, Evals & Governance

- `.agents/scripts/checkpoint.mjs`: adds `inspectFoundationGate0(root)` (`await_gate_0` priority after conflicts / Gate 1 / Gate 2) and upgrades `inspectGitAndRoadmap(root)` to scan `docs/backlog/README.md`, `docs/backlog/00-platform-layers/*.md`, and `docs/backlog/epics/*/*.md` before falling back to `docs/PRODUCT_BACKLOG_ROADMAP.md`.
- `.agents/scripts/update-engine.py` & `update-state.py`: add `DESIGN.md`, `docs/PRODUCT_BACKLOG_ROADMAP.md`, `docs/foundation/`, `docs/backlog/`, `docs/exports/`, `docs/OPERATIONS.md`, `docs/releases/` to protected paths.
- `.agents/scripts/build-skill-index.mjs` & `.agents/evaluations/context-eval-scenarios.json`: add `command-project-foundation`, update expected inventory to `25 (10 hot / 15 cold)`, add `ROUTE-17`, and regenerate `.agents/SKILLS.md`.
- Docs & Governance: update `AGENTS.md` (`<= 3200` tokens, §2 untouched), `.agents/docs/pipeline-detail.md`, `.agents/docs/smart-update-guide.md`, `README.md`, `adr/0014-project-foundation-gate0-and-sharded-backlog.md`, `adr/README.md`, `docs/features/project-foundation-and-sharded-backlog/README.md`, `docs/features/README.md`.
