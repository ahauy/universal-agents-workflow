---
invocation: model
name: domain-baseline
description: >
  Full-lane Step 2 (Gate 1) workflow: runs 6-pillar elicitation via `grilling`,
  AS-IS/TO-BE/GAP domain modeling (RBAC, state machines, BR- rules, ERD, CONTEXT.md, ADRs),
  contradiction/risk/ASM/MoSCoW scanning, 4-section `requirements.md` (+ optional `exports/`),
  8-criterion IEEE 29148 traceability validation, and `baseline.md` `SIGNED-OFF v1.0` handover.
metadata:
  stage: "Full lane — Step 2 (Gate 1)"
  plane: "control / data bridge"
---

# Domain Baseline (Full-Lane Gate 1)

Single cohesive Business Analysis workflow from escalated request to **Gate 1 (`baseline.md` = `SIGNED-OFF v1.0`)**. Reuse confirmed answers, existing requirements, and signed-off evidence within scope; ask only material gaps. Never invent a business rule, default, formula, or edge case silently.

Working directory: `.specify/features/<slug>/` (created once on escalation). Never write technical `spec.md`, `plan.md`, `tasks.md`, or implementation code from this skill.

---

## Gate 0 Foundation Inheritance (Macro → Micro Delta)

When project-level `docs/foundation/01-product-foundation.md`..`05-quality-and-gate0.md` exists and `05-quality-and-gate0.md` reads `SIGNED-OFF`:

- **Inherit, do not re-interview**: reuse Global RBAC, Core ERD/PII/Retention/Audit rules, Personas, Won't-Have fences, and `BR-GLOBAL-###` directly.
- **Author only the feature delta**: record only feature-specific rules (`BR-<SLUG>-###`), delta entities/transitions, and feature edge cases inside `.specify/features/<slug>/`, citing inherited `BR-GLOBAL-###` and `docs/foundation/*` references explicitly.
- **Protect signed-off macro rules**: if a feature requires changing a signed-off project-wide rule or core entity contract, stop and surface a Gate 0 amendment instead of overriding it silently.

> **Shared Validation Engine**: Stage 3 (contradiction/risk/ASM/MoSCoW) and Stage 5 (8-criterion IEEE 29148 validation & traceability) rules below also power Phase 0 Gate 0 cross-document validation in [command-project-foundation](../../../skills/command-project-foundation/SKILL.md).

---

## Stage 1 — Structured 6-Pillar Elicitation (`01-elicitation.md`)

Delegate recursive branch-following questions to `.agents/skill-library/productivity/grilling/SKILL.md` (batches of 2–3 questions max; stop when every branch is answered or explicitly recorded as `ASM-<SLUG>-###`).

1. **Business Value**: problem/pain, target personas, measurable success metric.
2. **RBAC & Access**: Create/View/Edit/Delete/Share per role, ownership, unauthenticated limits.
3. **State Machine & Lifecycle**: valid states, transitions, terminal/cancel/rollback paths.
4. **Business Rules & Algorithms**: validations, limits, formulas, tier quotas.
5. **Workflows & Edge Cases**: happy path + offline/sync, concurrency, idempotency, session expiry, abandonment.
6. **Data, Privacy & UX/NFR**: entities, soft vs hard delete, PII/compliance, 4 UX states (empty/loading/error/success), i18n, WCAG AA, latency/throughput.

Scale depth to scope (skip irrelevant pillars explicitly). Append decisions and confirmed `ASM-<SLUG>-###` entries to `01-elicitation.md` after each batch, and update `CONTEXT.md` inline whenever canonical terminology is clarified.

---

## Stage 2 — Domain Modeling (`03-domain-model.md`)

Convert confirmed elicitation answers into unambiguous, checkable models:

- **AS-IS / TO-BE / GAP** (when modifying an existing capability): record current state, target state, data/behavior gaps, and migration/backward-compatibility impact inline in `03-domain-model.md` (no separate gap file).
- **RBAC Matrix**: role × action × scope/ownership condition.
- **Entity State Machines**: Mermaid `stateDiagram-v2` with every trigger, guard, and terminal state.
- **Numbered Business Rules (`BR-<SLUG>-###`)**: exact formulas, thresholds, error codes, and edge-case outcomes.
- **Logical ERD**: Mermaid `erDiagram` showing entities, cardinalities, soft/hard delete semantics, and PII flags.
- **UX States & NFRs**: explicit empty/loading/error/success behavior, security, latency, and a11y constraints.
- **Shared Language & ADRs**: sync new terms to `CONTEXT.md` and log architectural decisions as `adr/NNNN-<slug>.md` proposals.

---

## Stage 3 — Risk, Contradiction & Scope Scan (`04-risk-register.md`)

Analytical gate over `01-elicitation.md` and `03-domain-model.md` (do not invent answers; send unresolved business rules back to Stage 1):

- **Contradiction Scan**: check `BR-` pairs for logical conflict, state machines for unreachable/deadlock states, and schema/API deltas for breaking backward-compatibility.
- **Risk Register (`RISK-<SLUG>-###`)**: technical, operational, security, and legal/privacy risks with likelihood, impact, and concrete mitigation.
- **Assumptions & Constraints (`ASM-<SLUG>-###`)**: every assumption must carry explicit user confirmation or an owner-resolved decision (pending/unconfirmed assumptions block Gate 1).
- **MoSCoW Scope Table**: Must / Should / Could / **Won't-Have** (explicit out-of-scope boundary).

---

## Stage 4 — Specification Compilation (`requirements.md`)

Compile ONE authoritative `.specify/features/<slug>/requirements.md` containing four sections:

1. **Business Context**: goals, personas, metrics, and MoSCoW scope boundary.
2. **Product Behavior**: workflows, state transitions, RBAC, and `BR-` references.
3. **Functional & Non-Functional Requirements (`REQ-<SLUG>-###`)**: atomic, verifiable statements, each with **`Derived from: BR-... / ASM-...`** and priority.
4. **User Stories (`US-<SLUG>-###`)**: each with **`Traces to: REQ-...`** and testable Given-When-Then acceptance criteria covering happy paths and confirmed edge cases.

**Audience Exports (conditional only)**: if a real external audience needs a standalone BRD/PRD/SRS/User Stories file, render it under `.specify/features/<slug>/exports/` directly from `requirements.md` — never hand-edit exports or author them separately.

---

## Stage 5 — Adversarial IEEE 29148 Validation (`validation-report.md` & `traceability-matrix.md`)

Review every `REQ-` and `US-` adversarially (using ISO/IEC/IEEE 29148 criteria as engineering guidance, not a certification claim). Missing, empty, or placeholder required evidence (`requirements.md`, `01-elicitation.md`, `03-domain-model.md`, `04-risk-register.md`) or unconfirmed `ASM-` entries are **structural blockers** (`BLOCKED`).

Check all 8 quality criteria per `REQ-` and `US-`:

| Criterion | Fails when |
| --- | --- |
| **Necessary** | Unsupported by a business goal and confirmed `BR-`/`ASM-` evidence |
| **Unambiguous** | Two reasonable interpretations exist (e.g. vague "fast", "promptly") |
| **Complete** | Implementing as written still forces guessing a rule or edge case |
| **Singular** | Multiple independent requirements bundled under one ID |
| **Feasible** | Conflicts with confirmed technical, security, or timeline constraints |
| **Verifiable** | Linked Given-When-Then scenarios cannot demonstrate a testable outcome |
| **Consistent** | Contradicts another `REQ-`/`US-` or `BR-` |
| **Traceable** | Missing/duplicate ID, broken `Derived from` / `Traces to`, or uncovered REQ |

Build `traceability-matrix.md` (`Business Goal | BR/ASM | REQ | US | Acceptance Criteria | Test Case`). On structural blockers or criterion failures, return to Stage 4 (or Stage 1–3 for missing decisions) — never silently pass. Non-blocking qualitative gaps require explicit user acceptance logged separately from `PASS`.

---

## Stage 6 — Baseline Sign-Off & Dev Handover (`baseline.md`)

> **Note**: `handover` (this Gate 1 sign-off) ≠ `handoff` (`.agents/skill-library/productivity/handoff/SKILL.md`, session compaction).

Confirm every gate item: business value, AS-IS/TO-BE/GAP (if applicable), 6-pillar models, MoSCoW Won't-Have, zero unresolved contradictions/blockers, testable acceptance criteria, and clean validation (or explicitly accepted non-blocking gaps).

Obtain explicit user sign-off (or reuse an existing approval matching this exact version and scope), lock `baseline.md` with:
- `Status: SIGNED-OFF v1.0`
- `Signed off by: <user, date>`
- Append a concise **`## Dev Handover Brief`** inside `baseline.md` (what is being built, Won't-Have out-of-scope, accepted risks/gaps, pointer to `requirements.md` and `traceability-matrix.md`, and next step: `technical-planning`).

Record `v1.0` in `CHANGELOG.md`. Post-sign-off scope changes MUST bump a new version in `CHANGELOG.md` and never edit signed-off sections in place.

---

## Exit Checklist (Gate 1)

- [ ] `01-elicitation.md`, `03-domain-model.md`, `04-risk-register.md` complete with zero silent assumptions
- [ ] `requirements.md` compiled with 4 sections, `BR-`/`REQ-`/`US-` traceability, and conditional `exports/` only if needed
- [ ] `validation-report.md` and `traceability-matrix.md` pass all 8 criteria with zero structural blockers
- [ ] `CONTEXT.md` updated inline; proposed ADRs recorded in `adr/`
- [ ] `baseline.md` marked `SIGNED-OFF v1.0` with `Dev Handover Brief` and `CHANGELOG.md` entry
