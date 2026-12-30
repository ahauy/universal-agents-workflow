---
name: command-project-foundation
description: "Run Phase 0 Gate 0 project inception via BA skills to author docs/foundation/01..05 (+ DESIGN.md & optional BRD/PRD exports). Use on /command-project-foundation, /project-foundation, /foundation or /project-init."
metadata:
  invocation: user
  aliases: "/project-foundation /foundation /project-init"
---

# Command: Project Foundation Inception (/project-foundation)

Execute **Phase 0 (Gate 0)** project-wide inception before backlog sharding or feature work. Authors the confirmed project foundation suite under `docs/foundation/01..05` (plus root `DESIGN.md` when UI exists, and conditional `docs/exports/BRD.md` / `docs/exports/PRD.md` only for external sign-off).

Never invent business rules, formulas, defaults, stack choices, or Won't-Have boundaries. This command writes no application code and creates no `.specify/features/<slug>/` folder.

---

## Step 0 — Reuse Existing Evidence

Inspect `CONTEXT.md`, `adr/`, workspace manifests/README, and any existing `docs/foundation/*` or `DESIGN.md` before asking questions:

- Carry forward confirmed facts, settled ADRs, and existing terminology.
- Never overwrite signed-off decisions silently; flag conflicts explicitly.
- Ask only for unanswered material project-level decisions.

---

## Stage 1 — Strategic De-fogging (Conditional)

Run [wayfinder](../../skill-library/engineering/wayfinder/SKILL.md) **only** when ambiguous multi-session strategic forks exist (unclear product bet, competing target markets, or unresolved platform direction). Map the decision forks first, then proceed to Stage 2. Skip this stage when product direction is already bounded.

---

## Stage 2 — 6-Pillar Project Elicitation

Run [grilling](../../skill-library/productivity/grilling/SKILL.md) in focused batches of 2–3 questions (or generate an Async Questionnaire Markdown when external stakeholders must reply offline) covering all applicable project pillars:

1. **Product & Scope**: business problem, measurable KPIs, stakeholder matrix, target personas, core journeys, capability/epic map, and explicit Won't-Have boundaries.
2. **Global Roles & RBAC**: system-wide actors, permissions (Create/Read/Update/Delete), and scope/ownership rules.
3. **Core Domain, Data & Privacy**: key entities, lifecycles, data sensitivity/PII classification, encryption/log-masking, retention, soft-vs-hard delete, and immutable audit triggers.
4. **Architecture, APIs & Integrations**: confirmed stack, module blueprint (`c4-layered` / `hexagonal` / `feature-based`), API/event governance (`ERR_<DOMAIN>_###` envelope, pagination, idempotency, rate limits), delivery environments/CI-CD/IaC choices, and 3rd-party integrations (env-var names only, never values; timeouts and fallbacks).
5. **UX & Design System (UI only)**: sitemap/layout shells, screen/route inventory, wireflows, 4-state UX (`Empty`/`Loading`/`Error`/`Success`), WCAG AA/i18n rules, and The Three Dials (`DESIGN_VARIANCE`, `MOTION_INTENSITY`, `VISUAL_DENSITY`).
6. **Quality & SLA Strategy**: test tiers/runners, synthetic/masked test data policy, Definition of Done, observability/alert ownership, and latency/availability/RPO/RTO budgets.

Record every unresolved material unknown as `ASM-PROJ-###`. Skip non-applicable pillars (e.g., Pillar 5 for headless APIs/CLIs) explicitly.

---

## Stage 3 — Compile the Foundation Suite

Render confirmed decisions into `docs/foundation/` using the templates under `../../../.specify/templates/foundation/`:

| Output file | Source template | Condition |
| --- | --- | --- |
| `docs/foundation/01-product-foundation.md` | [01-product-foundation-template.md](../../../.specify/templates/foundation/01-product-foundation-template.md) | Always |
| `docs/foundation/02-domain-and-data.md` | [02-domain-and-data-template.md](../../../.specify/templates/foundation/02-domain-and-data-template.md) | Always |
| `docs/foundation/03-architecture-and-contracts.md` | [03-architecture-and-contracts-template.md](../../../.specify/templates/foundation/03-architecture-and-contracts-template.md) | Always |
| `docs/foundation/04-ux-and-screens.md` | [04-ux-and-screens-template.md](../../../.specify/templates/foundation/04-ux-and-screens-template.md) | UI projects only |
| `DESIGN.md` (project root) | [DESIGN-template.md](../../../.specify/templates/foundation/DESIGN-template.md) | UI projects only |
| `docs/foundation/05-quality-and-gate0.md` | [05-quality-and-gate0-template.md](../../../.specify/templates/foundation/05-quality-and-gate0-template.md) | Always |

- Sync canonical business terms inline into `CONTEXT.md`.
- Record durable architectural choices as proposed ADRs under `adr/`.
- **Conditional Audience Exports**: render `docs/exports/BRD.md` or `docs/exports/PRD.md` **only** when an external audience requires standalone sign-off. Stamp the header with `GENERATED FROM ../foundation/01-product-foundation.md — DO NOT EDIT BY HAND` and never hand-edit exports.

---

## Stage 4 — Cross-Doc Contradiction & IEEE 29148 Audit → Gate 0 Sign-Off

Apply [domain-baseline](../../skill-library/engineering/domain-baseline/SKILL.md) Stage 3 (contradiction, risk, ASM, MoSCoW) and Stage 5 (IEEE 29148 quality & traceability) rules across `docs/foundation/01..05`:

- **Cross-doc consistency**: zero contradictions across `01` (goals/Won't-Have/epics) ↔ `02` (RBAC/ERD/PII/`BR-GLOBAL-###`) ↔ `03` (C4/API/integrations/NFRs) ↔ `04` (screens/roles/states) ↔ `05` (test strategy/RTM).
- **Root traceability**: every epic and core entity/screen traces along `Business Goal -> BR-GLOBAL / ASM-PROJ -> Epic`.
- **Zero blocking unknowns**: no unresolved blocking `ASM-PROJ-###` may pass Gate 0; route missing decisions back to Stage 2.

Present the Gate 0 audit summary (scope, `BR-GLOBAL-###`, epics, risks, accepted/open `ASM-PROJ-###`) and wait for **explicit user approval** before setting `Gate 0 Status: SIGNED-OFF v1.0` in `docs/foundation/05-quality-and-gate0.md`.

**Next step after Gate 0 sign-off:** `/command-generate-backlog`.

---

## Exit Checklist (Gate 0)

- [ ] Existing `CONTEXT.md`, `adr/`, and foundation artifacts reused without silent overwrites
- [ ] All applicable 6-pillar decisions confirmed; unknowns logged as `ASM-PROJ-###`
- [ ] `docs/foundation/01..05` rendered (+ `DESIGN.md` if UI; `docs/exports/*` only if externally required)
- [ ] Cross-doc contradiction audit & root traceability clean (`Business Goal -> BR-GLOBAL / ASM-PROJ -> Epic`)
- [ ] Explicit user approval obtained before setting `Gate 0 Status: SIGNED-OFF v1.0` in `docs/foundation/05-quality-and-gate0.md`
