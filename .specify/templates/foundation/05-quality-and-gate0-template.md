---
project: "<Confirmed project name>"
status: "<DRAFT | SIGNED-OFF v1.0>"
updated: "<YYYY-MM-DD>"
evidence_sources:
  - "docs/foundation/01-product-foundation.md"
  - "docs/foundation/02-domain-and-data.md"
  - "docs/foundation/03-architecture-and-contracts.md"
  - "docs/foundation/04-ux-and-screens.md"
---

# 05 — Quality Strategy, Traceability & Gate 0 Sign-Off

> Target path: `docs/foundation/05-quality-and-gate0.md`.
> Consolidates project-wide verification strategy, cross-document consistency
> audit, root traceability matrix, and the formal Gate 0 sign-off before backlog
> generation.

## 1. Project Test & Verification Strategy

### Verification Tiers

| Tier | Scope | Confirmed Runner / Command | When Executed | Pass Threshold |
| --- | --- | --- | --- | --- |
| Static / Lint / Typecheck | Formatting, lint, strict types | `<Confirmed command | unresolved>` | Every task | Zero errors |
| Unit | Pure domain rules (`BR-GLOBAL-###`) & helpers | `<Confirmed command | unresolved>` | Every task (TDD) | 100% green |
| Integration | DB schema, repositories, auth/RBAC, queues | `<Confirmed command | unresolved>` | Every story touching data/API | 100% green |
| Contract | API envelopes, `ERR_<DOMAIN>_###`, external mocks | `<Confirmed command | unresolved>` | Every API/integration change | 100% green |
| E2E / Accessibility | Critical user journeys, 4 UX states, WCAG AA | `<Confirmed command | N/A if no UI>` | Story / epic completion | 100% green |

### Test Data & Privacy Policy

- Use synthetic or deterministically masked fixtures only.
- Never copy production PII or real credentials into tests, fixtures, or snapshots.
- Clean up or isolate state per test run so suites remain deterministic.

### Project Definition of Done (`DEV_COMPLETE`)

- Confirmed AC satisfied and relevant verification tiers pass with observed output.
- Zero unresolved `Critical` findings (Fast lane: self-check; Full lane: dual-pass
  `code-reviewer` + required gates and feature docs).
- `DEV_COMPLETE` does **not** claim production release or deployment; release
  evidence lives per release in `docs/releases/<version>.md`.

## 2. Cross-Document Contradiction & IEEE 29148 Inception Audit

Complete every check before requesting Gate 0 sign-off:

- [ ] **01 <-> 02 Consistency:** Every persona, epic, and objective in `docs/foundation/01-product-foundation.md` maps to valid RBAC roles, entities, lifecycles, PII/retention rules, and `BR-GLOBAL-###` in `docs/foundation/02-domain-and-data.md`; terminology matches `CONTEXT.md`.
- [ ] **02 <-> 03 Consistency:** Data storage, encryption/log-masking, audit triggers, API envelopes, `ERR_<DOMAIN>_###`, and third-party fallbacks in `docs/foundation/03-architecture-and-contracts.md` satisfy domain invariants and NFR budgets.
- [ ] **01..03 <-> 04 & DESIGN Consistency:** Screen routes, roles, connected APIs/entities, 4 UX states, and WCAG AA rules in `docs/foundation/04-ux-and-screens.md` align with `DESIGN.md` and backend contracts (or UI marked `N/A` with confirmed reason).
- [ ] **IEEE 29148 Quality Check:** Statements across `01..05` are unambiguous, complete, consistent, verifiable, traceable, and feasible.
- [ ] **Zero Blocking Assumptions:** Every blocking `ASM-PROJ-###` is `confirmed` or `rejected`; remaining non-blocking assumptions have an explicit owner and resolution point.

## 3. Root Traceability Matrix (RTM)

| Business Objective | BR-GLOBAL / ASM-PROJ | Epic ID | Core Entities/Screens | Verification Tier |
| --- | --- | --- | --- | --- |
| `OBJ-001` | `BR-GLOBAL-001` | `EPIC-01` | `<Entity / SCR-001>` | `<Unit + Integration + E2E>` |

## 4. Gate 0 Sign-Off

Wait for explicit human approval before changing status from `DRAFT` to
`SIGNED-OFF v1.0`. Never edit signed-off foundation content silently; record
post-sign-off changes via a version bump and changelog note.

- Gate 0 Status: `<DRAFT | SIGNED-OFF v1.0>`
- Signed off by: `<owner, YYYY-MM-DD>`
- Next action: `/command-generate-backlog`
