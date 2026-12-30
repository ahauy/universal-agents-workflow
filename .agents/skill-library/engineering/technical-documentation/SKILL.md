---
invocation: model
name: technical-documentation
description: >
  MANDATORY when writing, updating, or reviewing technical documentation,
  architecture docs, feature READMEs, API references, agent instruction files
  (AGENTS.md, GEMINI.md), operations/release records, or plain-language text
  end-user guides (docs/user-guides/<slug>.md). Applies Diataxis, Matt Palmer's
  8 rules, and canonical-alias governance.
license: MIT
metadata:
  source: "https://github.com/openclaw/openclaw"
---

# Technical Documentation & End-User Text Guides

Produce and review clear, verifiable documentation for developers, AI agents, operators, and end users. Covers `docs/features/`, `docs/architecture/`, `docs/user-guides/`, `README.md`, operations/release records, and agent governance files (`AGENTS.md`, `GEMINI.md`).

## Core Workflow

1. **Classify Surface & Quadrant**:
   - **Tutorial** (learning step-by-step), **How-To** (task recipe), **Reference** (exact specs/APIs/feature README), **Explanation** (architecture/trade-offs), or **End-User Text Guide** (`docs/user-guides/<slug>.md`).
2. **Apply Quality Rules**: Funnel structure (What/Why → Quickstart → Deep Dive), real clickable file paths, exact runnable commands, explicit `Always / Ask first / Never` boundaries for agent docs.
3. **Load Only Needed Reference**: open `references/build.md`, `references/review.md`, `references/writing-for-agents.md`, or `templates/user-guide-template.md` on demand — never preload all references.
4. **Verify Link & Fact Integrity**: check every relative Markdown link and command against confirmed repo evidence.

## Phase 6 Feature Documentation Checklist (Full Lane Gate 4)

Immediately after Gate 3 code review approval:
- [ ] Create `docs/features/<slug>/README.md` FIRST (business value, architecture/data flow grounded in code, key contracts/DTOs, UI states if applicable, test traceability).
- [ ] Add index row to `docs/features/README.md` AFTER the target README exists (zero dangling links).
- [ ] Sync `docs/architecture/` or `docs/algorithms/` if schemas, APIs, or core formulas changed.
- [ ] Verify all relative Markdown links resolve cleanly.

## End-User Text Guides (On Request or Release-Selected)

Write concise plain-language instructions in `docs/user-guides/<slug>.md` using [templates/user-guide-template.md](./templates/user-guide-template.md):
- **Confirmed behavior only**: read confirmed requirements, source, and any existing guide; ask for material gaps rather than inventing UI labels, permissions, or outcomes.
- **Plain language**: state user goal, required access, and one user action per numbered step using actual control labels. Omit empty sections and internal code details.
- **Surgical updates**: preserve unrelated custom notes and any existing project image references/assets; update only affected steps (and `docs/user-guides/README.md` if present).
- **Text-only boundary**: no browser capture, server startup, screenshot tooling, or `![` image injection is part of this workflow. Do not substitute a feature README for a requested end-user guide.

## Agent & Contributor Governance (`AGENTS.md` / `GEMINI.md`)

For skills, rules, or agent-facing docs, consult the relevant section of [references/writing-for-agents.md](./references/writing-for-agents.md). Keep `AGENTS.md` as the single canonical authority; tool-specific files (`.cursor/rules/*.mdc`, `CLAUDE.md`, `.windsurf/rules/*.md`, `.github/copilot-instructions.md`) stay thin pointers.

## Operations & Release Records (Release-Selected Only)

For a selected release, read the relevant section of [production-lifecycle.md](../../../docs/production-lifecycle.md#preparation). Maintain `docs/OPERATIONS.md` via [operations-template.md](../../../../.specify/templates/operations-template.md) and `docs/releases/<version>.md` via [release-template.md](../../../../.specify/templates/release-template.md). Patch affected sections surgically, record secret names only (never values), keep `DEV_COMPLETE` / `RELEASE_READY` / `PRODUCTION_VERIFIED` distinct, and never fabricate checks or deployment outcomes. Ordinary feature tasks require neither an operations doc nor a release record.

## References & Templates

- [`references/principles.md`](./references/principles.md) — Matt Palmer 8 rules & OpenAI doc guidelines.
- [`references/agent-and-contributing.md`](./references/agent-and-contributing.md) — Canonical/alias governance.
- [`references/build.md`](./references/build.md) — Playbook for authoring fresh technical docs.
- [`references/review.md`](./references/review.md) — Documentation audit rubric.
- [`references/writing-for-agents.md`](./references/writing-for-agents.md) — Dense agent instruction rules & failure modes.
- [`templates/user-guide-template.md`](./templates/user-guide-template.md) — Text-only end-user guide template.
