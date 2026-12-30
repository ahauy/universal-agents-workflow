---
invocation: model
name: technical-planning
description: >
  Full-lane Step 3 & 3.5 (Gate 2) workflow: designs technical `spec.md`, `plan.md`, and
  dependency-ordered `tasks.md` from a SIGNED-OFF baseline, runs read-only cross-artifact
  consistency review before Gate 2 approval, and executes greenfield blueprint scaffolding
  (`ADR-ARCH-001` + `CONTEXT.md` module map) after Gate 2 approval.
metadata:
  stage: "Full lane — Step 3 & 3.5 (Gate 2)"
  plane: "control / architecture"
---

# Technical Planning & Greenfield Scaffold (Full-Lane Gate 2)

Translates a **Gate 1 `SIGNED-OFF`** domain baseline into concrete engineering contracts (`spec.md`), implementation strategy (`plan.md`), dependency-ordered slices (`tasks.md`), a pre-Gate-2 consistency verification, and optional post-Gate-2 greenfield scaffolding.

**Hard Prerequisite**: Verify `.specify/features/<slug>/baseline.md` reads `SIGNED-OFF`. If `DRAFT` or missing, STOP and return to `domain-baseline`. If an unresolved business rule surfaces while designing, return it to `domain-baseline` — never invent business behavior inside technical artifacts.

---

## Stage 1 — Technical Specification (`spec.md`)

Translate `requirements.md` ("what and why") into `.specify/features/<slug>/spec.md` ("how"). When `docs/foundation/03-architecture-and-contracts.md` and `docs/foundation/04-ux-and-screens.md` (plus root `DESIGN.md`) exist, **inherit** C4 module boundaries, confirmed stack/blueprint, global API & error envelope (`ERR_<DOMAIN>_###`), 3rd-party integration timeouts/fallbacks, and screen/route inventory instead of re-specifying them — document only the feature delta and cite the inherited foundation sections:
- **Data Model & Schema**: concrete tables/collections, column types, indexes, constraints, and migration/rollback plan (flag T2 data-loss hazards explicitly).
- **API & Boundary Contracts**: endpoints/RPC/CLI interfaces, request/response DTOs, validation schemas, auth/RBAC enforcement points, and explicit error codes.
- **Module Seams**: deep-module boundaries (`codebase-design`), external adapters, and dependency direction (no circular dependencies).
- **Observability & Security**: boundary validation, secret/PII redaction, logging/metrics hooks, and performance budgets mapped to NFRs.
- **Traceability**: cite the `BR-` and `REQ-` IDs each contract satisfies.

---

## Stage 2 — Implementation Plan (`plan.md`)

Write `.specify/features/<slug>/plan.md` covering:
- **Vertical Slice Architecture**: exact files to create/edit/delete per slice (each slice owns disjoint files for safe parallel delegation).
- **Dependencies & Sequencing**: upstream/downstream slice order, external tooling constraints (zero unapproved dependencies), and existing helpers reused (The Ladder).
- **Risks & Mitigations**: technical migration risks, rollback strategy, and backwards-compatibility guards.
- **Verification Strategy**: exact unit, integration, contract, E2E, and static checks required per slice (plus `test-plan.md` mapping `REQ-`/`US-` to test cases).

---

## Stage 3 — Task Breakdown (`tasks.md`)

Write `.specify/features/<slug>/tasks.md` with dependency-ordered tasks (`T1..TN`):
- When implementing a sharded backlog story (`docs/backlog/epics/EPIC-*/US-*.md`), map its applicable Layer 1–5 tasks (`Data & Schema`, `Domain Logic`, `API & Integration`, `UI & 4 UX States`, `Verification`) directly into `T1..TN` with exact file paths and verification commands.
- Each task lists: owning slice, exact file paths, `REQ-`/`US-` IDs, parallelizability (`[P]` only when file sets are strictly disjoint and no output dependency exists), and an executable verification check.
- Include explicit Gate 3 review (`code-reviewer`) and Gate 4 documentation (`technical-documentation`) tasks.

---

## Stage 4 — Read-Only Consistency Review (Pre-Gate 2)

Before requesting Gate 2 user approval, run a strict read-only audit across `baseline.md`, `requirements.md`, `spec.md`, `plan.md`, and `tasks.md`:
- Every `REQ-` and `US-` in `requirements.md` maps to at least one contract in `spec.md` and task in `tasks.md` (zero orphan requirements, zero unrequested scope creep).
- No contradiction between `BR-` rules, DTO/schema contracts, and task file ownership.
- Every parallel `[P]` task has disjoint file boundaries.
- Report findings and resolve gaps before asking the user to approve **Gate 2 (`plan.md` + `tasks.md` = `APPROVED`)**.

---

## Stage 5 — Greenfield Blueprint Scaffold (Step 3.5 — Post-Gate 2 Only)

**Run ONLY after Gate 2 approval AND ONLY when no consistent folder structure/seeded modules exist yet.** Skip silently for brownfield features inside an established layout.

1. **Confirm Blueprint**: Reuse an approved blueprint from `plan.md` or `adr/`. Only if none exists, offer three options with trade-offs and wait for user choice (`A`, `B`, or `C`):
   - **A — C4 Layered** (`controllers/` → `services/` → `repositories/` → `shared/`): [c4-layered.md](./templates/c4-layered.md)
   - **B — Hexagonal / Ports & Adapters** (`domain/` → `ports/` → `adapters/` → `infra/`): [hexagonal.md](./templates/hexagonal.md)
   - **C — Feature-Based Modules** (`features/<name>/{types,logic,ui}/`): [feature-based.md](./templates/feature-based.md)
2. **Idempotent Folder Tree**: Materialize directories for the detected stack (`TypeScript`, `Go`, `Python`, `Flutter/Dart`, `Swift`, `Rust`). Never overwrite existing paths.
3. **Seed Minimal Base Files**: Shared ID/primitive types, typed domain errors (`DomainError`, `NotFoundError`, `ValidationError`), and empty module entry stubs declared in `plan.md` — zero business logic or speculative abstractions.
4. **Record `ADR-ARCH-001`**: If `adr/ADR-ARCH-001-architecture-blueprint.md` does not exist, create it from [adr-arch-001-template.md](./templates/adr-arch-001-template.md).
5. **Update `CONTEXT.md`**: Append/update `## Module Map` (`Module | Responsibility | Public Interface | Depends On`) strictly from `plan.md`.

---

## Exit Checklist (Gate 2)

- [ ] `baseline.md` confirmed `SIGNED-OFF` before drafting
- [ ] `spec.md`, `plan.md`, and `tasks.md` complete with full `REQ-`/`US-` traceability
- [ ] Read-only consistency review clean (zero contradictions or overlapping parallel slices)
- [ ] User approved Gate 2 (`plan.md` + `tasks.md` = `APPROVED`)
- [ ] Greenfield only: blueprint scaffolded, `ADR-ARCH-001` recorded, `CONTEXT.md` Module Map updated
- [ ] Context pack `.specify/features/<slug>/context-pack.md` (`<= 150` lines) ready for `implementation-orchestrator`
