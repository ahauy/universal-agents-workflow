---
project: "<Confirmed project name>"
tech-stack:
  language: "<Confirmed | unresolved | not applicable>"
  backend: "<Confirmed | unresolved | not applicable>"
  frontend: "<Confirmed | unresolved | not applicable>"
  database: "<Confirmed | unresolved | not applicable>"
  infra: "<Confirmed | unresolved | not applicable>"
  test: "<Confirmed | unresolved | not applicable>"
git-mode: "<Confirmed: team | local | stealth | hybrid | unresolved>"
foundation-gate0: "<SIGNED-OFF v1.0 | standalone>"
schema-version: "2.0"
---

# Product Backlog Index

> Target path: `docs/backlog/README.md` (keep under 150 lines; detailed tasks live
> in shard files). `[x]` marks `DEV_COMPLETE` against confirmed AC — never a
> production deployment claim. Release evidence lives in `docs/releases/<version>.md`.

**Status Legend:** `[ ]` todo (`status: todo`); `[/]` in progress (`in_progress`);
`[!]` blocked / missing decision (`blocked`); `[~]` confirmed deferred (`deferred`);
`[x]` `DEV_COMPLETE` with passing verification (`done`).

## 1. Scope & Foundation Pointer

- **Foundation Suite:** `docs/foundation/01-product-foundation.md`..`05-quality-and-gate0.md` (or `standalone` confirmed inline scope below)
- **Visual System (if UI):** `DESIGN.md` (or `N/A — no UI surface`)
- **Explicit Won't-Have / Non-Goals:** `<Pointer to 01-product-foundation.md §4 | confirmed standalone limits>`
- **Open Backlog Assumptions:** `<ASM-BACKLOG-01 ... | none>`

## 2. MoSCoW & RICE Epic Summary

| Epic | Outcome | MoSCoW | RICE (Inputs & Score) | Priority | Shard |
| --- | --- | --- | --- | --- | --- |
| `EPIC-01` | `<Confirmed user outcome>` | `<Must | Should | Could | unresolved>` | `<R/I/C/E & score | unavailable>` | `<P0..P3 | unresolved>` | `epics/EPIC-01-<slug>/README.md` |

Never invent RICE scores or schedules; keep `unavailable` until inputs are confirmed.

## 3. Dependency DAG

```text
L1-data-core -> L2-backend-core -> L3-frontend-shell -> L4-infra-and-quality
L2-backend-core -> EPIC-01 / US-<MOD>-01 -> US-<MOD>-02
```

Omit platform layers that do not apply to the confirmed tech stack.

## 4. Ordered Execution Queue

Work top-to-bottom respecting `depends_on`. When rendering in a target project,
link each item to its concrete shard path (`00-platform-layers/L*.md` or
`epics/EPIC-*/US-*.md`) and keep status synchronized in both files.

### Platform Layers (`00-platform-layers/`)

- [ ] **L1** — `00-platform-layers/L1-data-core.md` (`depends_on: none`)
- [ ] **L2** — `00-platform-layers/L2-backend-core.md` (`depends_on: L1`)
- [ ] **L3** — `00-platform-layers/L3-frontend-shell.md` (`depends_on: L2`)
- [ ] **L4** — `00-platform-layers/L4-infra-and-quality.md` (`depends_on: L1, L2, L3`)

### Feature Stories (`epics/EPIC-*/`)

- [ ] **US-<MOD>-01** — `<Confirmed story title>` (`epics/EPIC-01-<slug>/US-<MOD>-01-<slug>.md`, `depends_on: L2`)
- [!] **US-<MOD>-02** — `<Blocked story title>` (`epics/EPIC-01-<slug>/US-<MOD>-02-<slug>.md`, blocked by `ASM-BACKLOG-01`)
- [~] **US-FUTURE-01** — `<Confirmed deferred idea>` (`epics/EPIC-99-deferred/README.md`)

## 5. Definition of Done & Selected Release

- **Fast lane (default):** BA checkpoint in chat, one context, passing tests +
  self-check, zero unresolved `Critical`.
- **Full lane (any T1–T7 trigger):** Gate 1 baseline + Gate 2 plan/tasks, scoped
  slices, dual-pass `code-reviewer`, feature README indexed.
- **Lane rule:** Effort/context-budget labels never exempt any layer or story
  from `AGENTS.md` §2 T1–T7 checks. Git writes require explicit user approval.
- **Selected Release Pointer:** `docs/releases/<version>.md` (created only when a
  specific release is selected for `RELEASE_READY` / `PRODUCTION_VERIFIED`).
