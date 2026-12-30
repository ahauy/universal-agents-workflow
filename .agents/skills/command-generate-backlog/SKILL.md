---
name: command-generate-backlog
description: "Compile sharded docs/backlog/ (platform layers, epics/stories, layer tasks, MoSCoW, RICE, DAG) from Gate 0 foundation without inventing scope. Use on /command-generate-backlog, /generate-backlog or /create-roadmap."
metadata:
  invocation: user
  aliases: "/generate-backlog /create-roadmap /plan-backlog"
---

# Command: Generate Sharded Product Backlog (/generate-backlog)

Compile the **Hybrid 2D Sharded Backlog** (`docs/backlog/`, `schema-version: "2.0"`) from Gate 0 foundation evidence without inventing stories, rules, defaults, or scope.

Templates under `../../../.specify/templates/backlog/`:
- [README-template.md](../../../.specify/templates/backlog/README-template.md) → `docs/backlog/README.md` (`< 150` lines)
- [platform-layer-template.md](../../../.specify/templates/backlog/platform-layer-template.md) → `docs/backlog/00-platform-layers/L<N>-<slug>.md`
- [epic-readme-template.md](../../../.specify/templates/backlog/epic-readme-template.md) → `docs/backlog/epics/EPIC-<NN>-<slug>/README.md`
- [story-template.md](../../../.specify/templates/backlog/story-template.md) → `docs/backlog/epics/EPIC-<NN>-<slug>/US-<MOD>-<NN>-<slug>.md`
- Legacy single-file template (maintenance only): [PRODUCT_BACKLOG_ROADMAP-template.md](../../../.specify/templates/PRODUCT_BACKLOG_ROADMAP-template.md)

## 1. Foundation & Legacy Discovery

1. **Read Gate 0 Foundation**: inspect `docs/foundation/01-product-foundation.md`..`05-quality-and-gate0.md`, `DESIGN.md` (when present), and `CONTEXT.md`.
2. **If `docs/foundation/05-quality-and-gate0.md` reads `SIGNED-OFF`**:
   - Inherit business goals, `BR-GLOBAL-###`, RBAC, ERD/PII, API/UX contracts, Won't-Have boundaries, and the Epic Map directly — never re-interview settled Gate 0 decisions.
   - Ask only backlog-slicing, sequencing, or priority gaps (2–3 questions per batch) and record unknowns as `ASM-BACKLOG-NN`.
3. **If `docs/foundation/` is missing on greenfield**:
   - Recommend running `/command-project-foundation` (Gate 0) first.
   - Run an inline business checkpoint here (`foundation-gate0: "standalone"`) **only** if the user explicitly opts out of Phase 0.
4. **Legacy Roadmap Protection**:
   - If `docs/PRODUCT_BACKLOG_ROADMAP.md` exists, preserve all `[x]` completed stories and confirmed decisions. Never overwrite or migrate it into `docs/backlog/` unless the user explicitly confirms sharding migration.

## 2. Confirm the Slicing & Priority Summary

Present inherited/confirmed epics, shared platform layers, story slices, MoSCoW/RICE inputs, dependency ordering, and remaining `ASM-BACKLOG-NN` items. Obtain user confirmation before writing files (skip re-confirming decisions already signed off in Gate 0).

- Keep unresolved material decisions marked `[!]` / `status: blocked`; never turn "unknown" into a default or committed story.
- Keep deferred ideas `[~]`, and never mark new work `[x]`.

## 3. Render the Hybrid 2D Sharded Backlog

Render only confirmed scope across the sharded tree:

1. **Master Index (`docs/backlog/README.md`, `< 150` lines, `schema-version: "2.0"`)**:
   - Frontmatter: `project`, confirmed `tech-stack` (mark unresolved/N/A honestly; no mandatory stack), `git-mode`, `foundation-gate0` (`"SIGNED-OFF v1.0"` or `"standalone"`), `schema-version: "2.0"`.
   - MoSCoW & RICE epic summary using evidenced inputs only (label unavailable estimates; never invent scores).
   - Dependency DAG and Ordered Execution Queue linking `00-platform-layers/L*.md` prerequisites before dependent `epics/EPIC-*/US-*.md` stories.
   - Definition of Done and selected release pointer `docs/releases/<version>.md` (never create release records per story).
2. **Shared Platform Layers (`docs/backlog/00-platform-layers/L<N>-<slug>.md`)**:
   - Create only applicable layers (e.g., `L1-data-core.md`, `L2-backend-core.md`, `L3-frontend-shell.md`, `L4-infra-and-quality.md`) with frontmatter (`layer_id`, `layer`, `status`, `depends_on`, `blocks`, `traces_to`) and atomic `L<N>-T<NN>` tasks.
3. **Epic Overviews (`docs/backlog/epics/EPIC-<NN>-<slug>/README.md`)**:
   - Outcome, `traces_to` Goals/`BR-GLOBAL`/Personas, Won't-Have scope fences, and story index table.
4. **Story Shards (`docs/backlog/epics/EPIC-<NN>-<slug>/US-<MOD>-<NN>-<slug>.md`, ~80–110 lines)**:
   - Frontmatter: `id`, `epic`, `slug`, `status`, `effort`, `context_budget`, `priority`, `depends_on`, `blocks`, `traces_to`, `layers`.
   - Section 1: Business value + testable Given-When-Then `AC-1..N`.
   - Section 2: Tasks grouped by dependency layer — **include only applicable layers** (`Layer 1 — Data & Schema`, `Layer 2 — Domain Logic & Business Rules`, `Layer 3 — API & Integration Contracts`, `Layer 4 — UI & 4 UX States`, `Layer 5 — Verification`). Tasks are preliminary scope notes and do not approve technical contracts or missing business rules.
   - Section 3: `DEV_COMPLETE` verification evidence (not deployment).
5. **Lane Enforcement**: Effort `S/M/L/XL` reflects scope only; `/continue` still runs the `AGENTS.md` §2 BA checkpoint and `T1–T7` escalation rules on every layer and story.

## 4. Close

Report created paths under `docs/backlog/`, committed/blocked/deferred counts, and `/continue` as the next action. Backlog confirmation never approves future Full baselines or technical plans. This command creates no `.specify/features/` folder and writes no code.

## Exit checklist

- [ ] Signed-off `docs/foundation/01..05` inherited without re-interviewing settled rules (or standalone opt-out explicit)
- [ ] Legacy `docs/PRODUCT_BACKLOG_ROADMAP.md` `[x]` history preserved unless migration confirmed
- [ ] Slicing summary confirmed; unresolved gaps remain `ASM-BACKLOG-NN` / `[!]`
- [ ] `docs/backlog/README.md` (`schema-version: "2.0"`, `< 150` lines), applicable `00-platform-layers/L*.md`, and `epics/EPIC-*/US-*.md` shards rendered
- [ ] Only applicable Layer 1–5 tasks included; zero invented stories, scores, stack, or Won't-Have boundaries
