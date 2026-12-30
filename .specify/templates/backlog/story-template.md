---
id: "US-<MOD>-<NN>"
epic: "EPIC-<NN>"
slug: "<kebab-case-slug>"
status: "<todo | in_progress | blocked | deferred | done>"
effort: "<S | M | L | XL | unresolved>"
context_budget: "<single-session | multi-session | unresolved>"
priority: "<Must | Should | Could | P0..P3 | unresolved>"
depends_on: []
blocks: []
traces_to:
  - "<OBJ-001 | BR-GLOBAL-001 | SCR-001 | ERR_<DOMAIN>_001 | ADR-001>"
layers:
  - "L1-data"
  - "L2-domain"
  - "L3-api"
  - "L4-ui"
  - "L5-verification"
---

# `US-<MOD>-<NN>`: `<Verb + Confirmed User Outcome>`

> Target path: `docs/backlog/epics/EPIC-<NN>-<slug>/US-<MOD>-<NN>-<slug>.md`.
> Keep this shard self-contained (~80-110 lines). Effort and context budget
> estimate scope only; they never bypass `AGENTS.md` §2 T1-T7 lane checks.

## 1. Business Value & Acceptance Criteria

- **Actor & Value:** As `<confirmed persona/role>`, I need `<action>` so that `<measurable outcome>`.
- **Foundation Pointers:** `docs/foundation/01-product-foundation.md`, `02-domain-and-data.md`, `03-architecture-and-contracts.md`, `04-ux-and-screens.md` (and `DESIGN.md` when UI applies).
- **Open Decisions / Blockers:** `<ASM-BACKLOG-## — set status: blocked and [!] if material | none>`.

### Acceptance Criteria (`AC-1..N`)

- [ ] **AC-1:** Given `<confirmed precondition>`, when `<user or system action>`, then `<observable expected outcome>`.
- [ ] **AC-2:** Given `<invalid input, unauthorized actor, or boundary condition>`, when `<action>`, then `<confirmed error code ERR_<DOMAIN>_### and safe recovery behavior>`.
- [ ] **AC-3:** Given `<state transition or side effect>`, when `<action succeeds>`, then `<persisted state, audit record, or UI state update matches BR-GLOBAL-###>`.

## 2. Tasks by Dependency Layer

Keep **only** the layers applicable to this story; delete N/A layers when
rendering. Tasks describe scope by layer and map directly into Fast-lane steps
or Full-lane `tasks.md` / `slice-plan.md`.

### Layer 1 — Data & Schema

- [ ] `<Schema migration, constraints, and indexes per 02-domain-and-data.md>`
- [ ] `<PII encryption/log-masking, retention/soft-delete, or audit trail trigger>`

### Layer 2 — Domain Logic & Business Rules

- [ ] `<Pure domain service, state transition guards, and BR-GLOBAL-### enforcement>`
- [ ] `<Immutable state handling and explicit error mapping (no swallowed errors)>`

### Layer 3 — API & Integration Contracts

- [ ] `<DTO boundary validation, route/event handler, and RBAC ownership enforcement>`
- [ ] `<Standard JSON response/error envelope (ERR_<DOMAIN>_###), idempotency, or 3rd-party fallback>`

### Layer 4 — UI & 4 UX States

- [ ] `<Screen/route per 04-ux-and-screens.md using DESIGN.md tokens, Three Dials, and stable hover anchor>`
- [ ] `<Implement Empty, Loading, Error, and Success states plus WCAG AA keyboard/contrast and i18n>`

### Layer 5 — Verification

- [ ] `<Unit and integration tests covering happy path, RBAC, and boundary failures (AC-1..N)>`
- [ ] `<Contract and E2E/a11y checks using synthetic/masked fixtures per 05-quality-and-gate0.md>`

## 3. `DEV_COMPLETE` Evidence

Complete before setting `status: done` here and `[x]` in `docs/backlog/README.md`
(and `epics/EPIC-<NN>-<slug>/README.md`). `[x]` confirms `DEV_COMPLETE`, not
production deployment.

- **Lane Executed:** `<Fast | Full (T# escalation trigger)>`
- **Verification Commands & Results:** `<Exact command(s) and observed pass summary>`
- **Review / Self-Check:** `<Self-check or dual-pass code-reviewer result; zero unresolved Critical>`
- **Touched Files / Artifacts:** `<Changed paths; .specify/features/<slug>/ path for Full lane only>`
- **Completed Date:** `<YYYY-MM-DD>`
