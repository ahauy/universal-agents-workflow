# Pipeline Detail — Two Lanes

> Reference for `AGENTS.md`. Read the section for the lane you are in, not the
> whole file. Lane rules and escalation triggers live in `AGENTS.md` §2 — this
> file does not restate them.

```mermaid
graph TD
    S0["0. Project foundation (Gate 0) & docs/backlog/"] -.-> S1["1. BA checkpoint → lane"]
    S1 --> L{"Trigger fired?"}
    L -->|no| F["Fast lane: one context<br/>read → plan → red → green → verify → self-check"]
    L -->|yes| S2["2. Domain baseline"]
    S2 --> G1["Gate 1: baseline SIGNED-OFF"]
    G1 --> S3["3. Technical plan"]
    S3 --> G2["Gate 2: plan approved"]
    G2 --> S35["3.5 Scaffold (greenfield only)"]
    S35 --> S4["4. Sliced TDD implementation"]
    S4 --> S5["5. Dual-pass review"]
    S5 --> S6["6. Docs"]
    S6 --> S7["7. Ship (user-triggered)"]
    F --> S7
```

---

## Step 0 — Project Foundation (Gate 0) & Sharded Backlog (`docs/backlog/`)

Greenfield default; optional for brownfield workspaces establishing a shared baseline.

1. **Project inception (`/command-project-foundation`)** — inspects and reuses
   `CONTEXT.md`, `adr/`, manifests, and any existing `docs/foundation/*` or
   `DESIGN.md`. Orchestrates three existing BA skills:
   - `wayfinder` (conditional) when multi-session forks or scope ambiguity need
     de-fogging first.
   - `grilling` for 6-pillar project elicitation in 2–3 question batches (or
     async questionnaire for external stakeholders), recording unknowns as
     `ASM-PROJ-###`.
   - `domain-baseline` Stage 3 & Stage 5 rules for cross-document contradiction
     checks and IEEE 29148 inception auditing across the foundation suite.
2. **Foundation suite (`docs/foundation/01..05`)** — rendered from
   `.specify/templates/foundation/`:
   - `01-product-foundation.md` (Charter, KPIs, stakeholders, Won't-Have,
     personas/journeys, Epic Map, `ASM-PROJ-###` / `RISK-PROJ-###`). Render
     `docs/exports/BRD.md` or `docs/exports/PRD.md` only when an external
     audience requires standalone sign-off, stamped
     `GENERATED FROM ../foundation/01-product-foundation.md — DO NOT EDIT BY HAND`.
   - `02-domain-and-data.md` (Global RBAC, conceptual ERD, core lifecycles,
     data dictionary & PII/retention rules, audit triggers, `BR-GLOBAL-###`
     synced inline into `CONTEXT.md`).
   - `03-architecture-and-contracts.md` (C4 diagrams, stack & module blueprint,
     API/error envelope governance, 3rd-party integrations & fallbacks, NFRs).
   - `04-ux-and-screens.md` + root `DESIGN.md` (conditional when UI exists:
     sitemap, screen inventory, 4 UX states, WCAG AA, and the 3 Dials + tokens).
   - `05-quality-and-gate0.md` (test strategy, contradiction/IEEE 29148 audit,
     root traceability `Business Goal → BR-GLOBAL / ASM-PROJ → Epic`, Gate 0
     sign-off block).
3. **Gate 0 sign-off** — requires explicit user approval marking
   `docs/foundation/05-quality-and-gate0.md` as `SIGNED-OFF v1.0` before
   greenfield `/command-generate-backlog` sharding (brownfield repos may bypass
   explicitly).
4. **Sharded backlog (`/command-generate-backlog`)** — inherits signed-off
   Gate 0 artifacts without re-interviewing settled project rules and renders the
   Hybrid 2D backlog under `docs/backlog/`:
   - `docs/backlog/README.md` (schema `2.0`, `< 150` lines, MoSCoW/RICE summary,
     DAG, ordered execution queue).
   - `docs/backlog/00-platform-layers/L*.md` (foundational platform tasks run
     before dependent stories).
   - `docs/backlog/epics/EPIC-<NN>-<slug>/{README.md,US-<MOD>-<NN>-<slug>.md}`
     (self-contained story shards grouping applicable tasks across 5 Dependency
     Layers: Data & Schema → Domain Logic → API & Integration → UI & 4 UX
     States → Verification).
   Legacy single-file `docs/PRODUCT_BACKLOG_ROADMAP.md` (schema `1.1`/`1.2`)
   remains supported for existing workspaces.
5. **Macro → Micro Delta inheritance** — `/continue` reads `docs/backlog/README.md`
   (falling back to `docs/PRODUCT_BACKLOG_ROADMAP.md`) and opens only the active
   shard:
   - **Fast lane**: pulls only matching `docs/foundation/*` / `DESIGN.md`
     excerpts on demand and executes applicable Layer 1–5 tasks in one context
     without creating `.specify/features/<slug>/`.
   - **Full lane**: `domain-baseline`, `technical-planning`, and
     `implementation-orchestrator` inherit Global RBAC, Core ERD/PII/Audit,
     `BR-GLOBAL-###`, API/error contracts, screen inventory, and story Layer 1–5
     tasks, specifying only the feature-specific delta in
     `.specify/features/<slug>/`.

## Step 1 — Intake → lane

`intake-classifier` establishes outcome, affected behavior, scope, evidence,
material unknowns and observable acceptance before implementation. Reuse answered
questions and existing AC. Fast applies to bounded confirmed behavior with no
T1–T7 trigger; read-only research does not recurse through implementation BA.

Announce the lane once, with the trigger when escalating. A user override is
recorded, never silently applied.

## Fast lane (default)

Steps 1 → 4 → 5 (self-check) → 7. One context, no feature folder, no subagents.

1. **Read before writing** — the files named by the request, their tests, and the
   relevant `CONTEXT.md` terms. Stop when the exact files to change are known.
2. **Plan in ≤ 5 lines** in chat: files, approach, tests, risk.
3. **Red** — failing test or reproduction, run it.
4. **Green** — minimal implementation, run the focused test.
5. **Verify** — the repo's test/lint/typecheck for the touched area. No invented
   tooling; if no runner exists, say so.
6. **Self-check** against the same buckets the reviewer uses: `SECURITY`,
   `SPEC_FIDELITY`, `RELIABILITY`. No separate reviewer context.
7. **Close** — one Conventional Commit, only when the user asked.

`test-plan.md` is written only when the task needs more than three test cases.
`baseline.md`, `00-intake.md`, `CHANGELOG.md`, and `context-pack.md` do not exist
in this lane.

Escalate mid-task only when a trigger fires (see `AGENTS.md` §2): announce, create
the feature folder, record the trigger, continue from Step 2. One-way.

## Step 2 — Domain Baseline (Full lane)

Handled by `domain-baseline`, scoped to material gaps in existing signed-off
evidence. Do not repeat answered interviews or manufacture documents for
irrelevant pillars.

1. **Elicitation (via `grilling`)** — interactive gate, 2–3 questions per batch
   across the six pillars: RBAC, state machine, business rules/formulas,
   workflows/edge cases, data & privacy, UX/NFRs. Anchor on roadmap AC; record
   answers and `ASM-` ids in `01-elicitation.md`. Never invent a business rule.
2. **Domain modeling & gap analysis** — produces AS-IS / TO-BE, RBAC matrix,
   Mermaid state diagrams, numbered `BR-<SLUG>-###`, ERD, NFRs. Syncs
   `CONTEXT.md` and records load-bearing decisions in `adr/`.
3. **Contradiction & risk scan** — checks logic contradictions, state deadlocks,
   backward compatibility and scope; builds the `RISK-` register, consolidates
   `ASM-` entries and MoSCoW boundaries.
4. **Requirements authoring** — ONE `requirements.md` with four sections instead
   of four separately-authored documents:

```
requirements.md
├── 1. Business context   (BRD-level: problem, value, scope)
├── 2. Product behaviour  (PRD-level: flows, states, edge cases)
├── 3. Requirements       (SRS-level: REQ-<SLUG>-### with "Derived from")
└── 4. User stories       (US-<SLUG>-### with Given-When-Then + edge cases)
```

Every `REQ-` carries a **Derived from** pointer to a `BR-` or `ASM-` id.

> **Naming — do not confuse the two.** `requirements.md` is *what and why* (this
> stage). `spec.md` is *how* — DTOs, contracts, schema — and belongs to
> `technical-planning` in Step 3. Never write `spec.md` from here.

**Rendering, not re-authoring.** Default: do not split. Render
`exports/BRD.md`, `exports/PRD.md`, `exports/SRS.md`, `exports/user-stories.md`
**only** when an external audience, separate signature, requirements tool import,
or contract requires it. Every export carries `GENERATED FROM ../requirements.md — DO NOT EDIT BY HAND`.

5. **Validation & handover** — adversarial IEEE 29148 check (8 criteria per
   REQ/US, traceability matrix; hard cap 2 revision loops), then explicit user
   approval marking `baseline.md` as `SIGNED-OFF v1.0` with an appended **Dev
   Handover Brief** section in the same file.

> **Gate 1**: no technical spec and no code before `baseline.md` is SIGNED-OFF.

## Step 3 — Technical Plan & Greenfield Scaffold (Full lane)

Handled by `technical-planning`: writes `spec.md`, `plan.md`, and `tasks.md`,
then runs a read-only consistency check across all three artifacts against
`baseline.md` and `requirements.md` before Gate 2. Apply `codebase-design`:
minimal public interfaces, hidden implementation, no shallow wrappers.

> **Gate 2**: user approves `plan.md` + `tasks.md`.

**Step 3.5 — Scaffold (greenfield only):** runs **only when the repo has no
established structure** (no entry module, no layer convention). For an existing
codebase, skip it and follow the existing layout. When it runs, pick one
blueprint (`c4-layered`, `hexagonal`, or `feature-based`) from
`technical-planning/templates/` and record the choice in `adr/ADR-ARCH-001`.

## Step 4 — Sliced TDD Implementation (Full lane)

`implementation-orchestrator` decomposes into vertical slices
(Data → Logic → API → UI) and delegates each slice to `slice-implementer` with
**scoped excerpts only**, through `context-pack.md`.

- One `slice-implementer` per cohesive slice (Data+Logic+API together, UI
  separately with `design-taste`). Never split a slice into micro-subagents.
- Dispatch **independent slices in parallel**; serialize only on real data
  dependencies.
- `code-explorer` (read-only) runs only when the affected files cannot be named
  directly.
- `slice-implementer` resolves build/compile errors and runs E2E checks;
  `diagnosing-bugs` handles flaky or non-obvious failures.

TDD loop: `test-plan.md` (map `US-` → `TC-###`) → Red → Green → Refactor.

## Step 5 — Review (Full lane)

`code-reviewer` (read-only) runs structured passes:

- Pass A — standards & security (injection, secrets, authz, type safety, async).
- Pass B — spec fidelity (`REQ-`/`BR-` coverage, state transitions, `CONTEXT.md`
  vocabulary).
- Pass C — lean / anti-overengineering (**only when the diff exceeds 300 lines**).
- Pass D — UI anti-slop, 4 UX states, WCAG AA & motion physics via `design-taste`
  (**only when the diff touches UI files** `.tsx .jsx .css .scss .html .vue .svelte`).

Stopping rules are non-negotiable:

1. Hard cap of 3 rounds; round 4 never happens automatically.
2. Rounds 2–3 review the incremental diff only.
3. Findings grouped into 5 buckets (`SECURITY`, `SPEC_FIDELITY`, `RELIABILITY`,
   `ARCHITECTURE`, `LEAN`), pattern-level deduplication.
4. Stable finding IDs; `[RESOLVED]` / `[STILL OPEN]` / `[NEW]` / `[ACCEPTED]`
   state tracking. Never re-report a resolved or accepted finding.

> **Bug Severity Gate**: zero unresolved `Critical` findings.

## Step 6 — Docs (Full lane)

`technical-documentation` writes `docs/features/<slug>/README.md` and updates the
feature index. Update `docs/architecture/` + an ADR only when the feature changes
architecture (new entity, service, or contract).

When requested or selected for release documentation, `technical-documentation`
also writes text-only user guides from `templates/user-guide-template.md` based
on confirmed behavior; no browser capture, annotations, or server startup is
required.

## Step 7 — Code delivery (both lanes, user-triggered only)

`/command-git-push`. Modular commits by layer: `docs(spec)` → `feat(shared-types)`
→ `feat(api)` → `feat(ui)` → `docs`.

**No autonomous rebase.** If the branch diverged, stop and report the conflict
instead of auto-resolving it. Single-line English Conventional Commits.

## DevOps setup — user-triggered, stack-agnostic

`/command-devops` (`/devops`, `/setup-devops`, `/cicd`) is optional config setup for
a target project, not a lane or gate. It discovers confirmed stack, provider,
targets, commands, and existing config; generates or updates CI, protected manual
CD, containers, IaC, observability, and security checklists from
`.specify/templates/devops/`; and updates `docs/OPERATIONS.md` only with confirmed
facts while preserving custom content. Ask only for missing material decisions and
mark inapplicable or unresolved capabilities `N/A`/`BLOCKED`.

The command never deploys, applies infrastructure, mutates provider settings,
creates secrets, or writes Git history. Generated config is not readiness or
production evidence; production writes still follow the lifecycle below.

## Release and production — selected release only

Feature gates close as DEV_COMPLETE; code push is neither RELEASE_READY nor
PRODUCTION_VERIFIED. For release work read only the matching section of
[production lifecycle](production-lifecycle.md): preparation → readiness → authorized
deployment → post-deploy verification or recovery. Reuse candidate/target/config-bound
evidence; required missing/failed/skipped checks block. Do not add production
ceremony to each Fast task or execute deployment from /continue or push.

Maintain docs/OPERATIONS.md once and docs/releases/<version>.md per selected release
from the two templates; update existing custom documents surgically. Real CI/CD
commands and platforms come from the target product; `/command-devops` materializes
only confirmed configs from shipped templates and never invents vendor defaults.
