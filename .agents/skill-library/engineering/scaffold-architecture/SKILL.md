---
invocation: user
name: scaffold-architecture
description: >
  Generates the initial project/feature folder structure, seeds base files (shared types,
  error constants, DTO scaffolds), writes ADR-ARCH-001, and updates CONTEXT.md module map.
  Runs in Full AFTER Gate 2 approval of plan.md + tasks.md and BEFORE implementation-orchestrator.
  Reuses an approved architecture blueprint; asks only if no confirmed choice exists.
  Polyglot: TypeScript, Go, Python, Flutter/Dart, Swift, Rust.
triggers:
  - "scaffold architecture"
  - "generate folder structure"
  - "scaffold project"
  - "setup architecture"
metadata:
  origin: universal-agents-workflow
  plane: engineering
  pipeline_phase: "P3→P5 Bridge"
---

# Scaffold Architecture

Generates the initial directory skeleton, minimal seed stubs, `adr/ADR-ARCH-001`, and `CONTEXT.md` module map for **Full-lane greenfield** projects/features. Runs **after Gate 2 approval** of `plan.md` + `tasks.md` and **before `implementation-orchestrator`**. Skip if a consistent folder structure and seeded modules already exist.

## Pre-flight

1. Read `CONTEXT.md` (`tech-stack`, existing module map, canonical terms) and `PRODUCT_BACKLOG_ROADMAP.md` stack metadata.
2. Read `.specify/features/<slug>/plan.md` (and `data-model.md` only if approved in the plan) for modules, layers, entities, and boundaries.
3. Check `adr/` — if `ADR-ARCH-001` or an architecture blueprint ADR already exists, reuse it and skip Step 4.

## 5-Step Workflow

### Step 1: Blueprint Selection Gate
Reuse a confirmed blueprint from `plan.md` or an existing ADR. Only if no confirmed blueprint exists, present these three options with trade-offs and wait for the user's choice (`A`, `B`, or `C`):

| Option | Blueprint | Template | Best For |
| --- | --- | --- | --- |
| **A** | **C4 Layered** (`controllers/` → `services/` → `repositories/` → `shared/`) | [c4-layered.md](./templates/c4-layered.md) | REST APIs, backend-heavy TypeScript/Go/Python services |
| **B** | **Hexagonal / Ports & Adapters** (`domain/` → `ports/` → `adapters/` → `infra/`) | [hexagonal.md](./templates/hexagonal.md) | Domain-logic-first services, Go/Rust/Java/C# |
| **C** | **Feature-Based Modules** (`features/<name>/{types,logic,ui}/`) | [feature-based.md](./templates/feature-based.md) | Fullstack apps, React/Flutter/Swift feature teams |

### Step 2: Generate Folder Tree (Idempotent)
Open the chosen blueprint template above and materialize directories matching the detected language (`TypeScript`, `Go`, `Python`, `Flutter/Dart`, `Swift`, or `Rust`). Never overwrite an existing directory or file — skip silently and log created vs skipped paths.

### Step 3: Seed Minimal Base Files
Create minimal, zero-business-logic stubs at the blueprint's shared paths:
- Shared primitive types/IDs (`shared/types` or language equivalent).
- Typed domain errors (`DomainError`, `NotFoundError`, `ValidationError` in idiomatic syntax: TS classes, Go structs, Python exceptions, Dart exceptions, Swift `LocalizedError`, Rust `thiserror` enum).
- Empty module entry-point/DTO shells declared in `plan.md` — no speculative abstractions.

### Step 4: Write `ADR-ARCH-001`
If `adr/ADR-ARCH-001-architecture-blueprint.md` does not exist, create it from [adr-arch-001-template.md](./templates/adr-arch-001-template.md) recording the confirmed blueprint, project context, and trade-offs.

### Step 5: Update `CONTEXT.md` Module Map
Append or update `## Module Map` in `CONTEXT.md` with a concise table (`Module | Responsibility | Public Interface | Depends On`) extracted strictly from `plan.md` — never invent unapproved modules.

## Exit Checklist

- [ ] Blueprint confirmed via approved artifact or user choice (`A`/`B`/`C`)
- [ ] Language-appropriate folder tree generated idempotently
- [ ] Minimal shared types and domain error stubs seeded
- [ ] `adr/ADR-ARCH-001-architecture-blueprint.md` created or verified existing
- [ ] `CONTEXT.md` Module Map updated and completion summary reported
