---
project: "<Confirmed project name>"
status: "<DRAFT | SIGNED-OFF v1.0>"
updated: "<YYYY-MM-DD>"
evidence_sources:
  - "<Stakeholder interview, product brief, repository scan, or ADR>"
---

# 01 — Product Foundation (BRD + PRD + Project Charter)

> Target path: `docs/foundation/01-product-foundation.md`.
> Single source of truth for project-level business intent, scope fences,
> personas, and epic outcomes. Replace placeholders with confirmed evidence only;
> never invent scope, KPIs, or exclusions. Record unresolved questions as
> `ASM-PROJ-###`.

## 1. Executive Summary & Business Problem

- **Product / Initiative:** `<Confirmed product name and one-sentence purpose>`
- **Current Problem (AS-IS):** `<Confirmed pain point, bottleneck, or gap with evidence>`
- **Target Outcome (TO-BE):** `<Confirmed business change expected upon delivery>`
- **Why Now / Constraints:** `<Confirmed deadline, regulatory, or business driver | unresolved>`

## 2. Business Objectives & Measurable KPIs

| Objective ID | Business Objective | Measurable KPI & Target | Measurement Source | Evidence / ASM |
| --- | --- | --- | --- | --- |
| `OBJ-001` | `<Confirmed business goal>` | `<Confirmed metric and target | unresolved>` | `<Analytics / DB / audit query>` | `<Source or ASM-PROJ-###>` |

## 3. Stakeholder Matrix

| Stakeholder / Role | Decision Authority | Primary Interest | Sign-Off / Review Cadence |
| --- | --- | --- | --- |
| `<Owner / Sponsor>` | `<Gate 0 & scope sign-off>` | `<Business outcome / budget>` | `<Gate 0 + release milestones>` |
| `<Domain SME / Ops>` | `<Business rules & UAT>` | `<Operational accuracy>` | `<As needed / per epic>` |

## 4. Scope & Explicit Won't-Have / Non-Goals

| Category | Confirmed Decision | Rationale | Evidence / ASM |
| --- | --- | --- | --- |
| In-Scope | `<Confirmed capability or boundary>` | `<Why included in current horizon>` | `<Source>` |
| Won't-Have | `<Confirmed exclusion for current horizon>` | `<Why excluded now>` | `<Source or ASM-PROJ-###>` |
| Non-Goal | `<Permanent out-of-scope boundary>` | `<Why outside product charter>` | `<Source or ASM-PROJ-###>` |

Never infer platform limits, auth, billing, or offline constraints from this
template; record only confirmed decisions or open `ASM-PROJ-###` items.

## 5. Personas & Core User Journeys

### Personas

| Persona | Primary Goal | Context & Constraints |
| --- | --- | --- |
| `<Persona Name>` | `<Confirmed user outcome>` | `<Device, frequency, accessibility, or role constraint>` |

### Core User Journeys

```mermaid
flowchart TD
  Start["<Entry Trigger / Persona>"] --> Step1["<Core Action 1>"]
  Step1 --> Decision{"<Confirmed Decision / Guard>"}
  Decision -- "<Happy Path>" --> Step2["<Core Action 2>"]
  Decision -- "<Exception / Rejection>" --> Recovery["<Confirmed Recovery Outcome>"]
  Step2 --> Done["<Observable User Outcome>"]
```

## 6. Capability / Epic Map

| EPIC-<NN> | Outcome | Persona | KPI | MoSCoW |
| --- | --- | --- | --- | --- |
| `EPIC-01` | `<Confirmed user/business outcome>` | `<Persona>` | `<OBJ-001 KPI>` | `<Must | Should | Could | unresolved>` |

## 7. Project Assumptions & Risk Register

### Assumptions (`ASM-PROJ-###`)

| ID | Statement | Impact if Wrong | Owner | Status |
| --- | --- | --- | --- | --- |
| `ASM-PROJ-001` | `<Unconfirmed business or technical assumption>` | `<Affected scope, rule, or timeline>` | `<Owner>` | `<open | confirmed | rejected>` |

### Risk Register (`RISK-PROJ-###`)

| ID | Risk Description | Likelihood / Impact | Mitigation / Contingency | Owner |
| --- | --- | --- | --- | --- |
| `RISK-PROJ-001` | `<Confirmed project, security, or delivery risk>` | `<Low/Med/High>` | `<Concrete mitigation plan>` | `<Owner>` |

## 8. Conditional Audience Exports

Standalone `docs/exports/BRD.md` and `docs/exports/PRD.md` are **not** authored
separately. Render them from `docs/foundation/01-product-foundation.md` only when
an external audience or formal sign-off workflow requires standalone documents.
Every generated export MUST carry this exact top banner:

```text
GENERATED FROM ../foundation/01-product-foundation.md — DO NOT EDIT BY HAND
```
