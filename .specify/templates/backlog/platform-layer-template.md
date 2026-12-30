---
layer_id: "<L1 | L2 | L3 | L4>"
layer: "<data-core | backend-core | frontend-shell | infra-and-quality>"
status: "<todo | in_progress | blocked | deferred | done>"
depends_on: []
blocks: []
traces_to:
  - "<docs/foundation/02-domain-and-data.md | 03-architecture-and-contracts.md | 04-ux-and-screens.md | 05-quality-and-gate0.md | ADR-###>"
---

# `<L1 | L2 | L3 | L4>` — `<Data Core | Backend Core | Frontend Shell | Infra & Quality>`

> Target path: `docs/backlog/00-platform-layers/L<N>-<slug>.md`
> (`L1-data-core.md`, `L2-backend-core.md`, `L3-frontend-shell.md`, or
> `L4-infra-and-quality.md`). Create only the layers applicable to the confirmed
> stack. Platform layer tasks follow the same `AGENTS.md` §2 BA checkpoint and
> T1–T7 lane rules as feature stories.

## 1. Layer Objective & Scope Fence

- **Objective:** `<Foundational capability established before dependent epics run>`
- **In-Scope:** `<Confirmed schemas, middleware, shell, or test/CI wiring>`
- **Out-of-Scope:** `<Feature business workflows handled inside epics/EPIC-*/>`

## 2. Atomic Layer Tasks

- [ ] **L<N>-T01**: `<Confirmed atomic platform task title>`
  - **Owned paths:** `<Confirmed directories/files to create or modify>`
  - **Observable exit evidence:** `<Exact command, schema check, contract test, or health check>`
  - **Depends-on:** `<Task/Layer IDs | none confirmed | unresolved>`
  - **Notes / Open decisions:** `<Foundation section, ADR-###, or ASM-BACKLOG-##>`

- [ ] **L<N>-T02**: `<Confirmed atomic platform task title>`
  - **Owned paths:** `<Confirmed directories/files to create or modify>`
  - **Observable exit evidence:** `<Exact command, test result, or build check>`
  - **Depends-on:** `<L<N>-T01 | none confirmed | unresolved>`
  - **Notes / Open decisions:** `<Foundation section, ADR-###, or ASM-BACKLOG-##>`

- [ ] **L<N>-T03**: `<Confirmed atomic platform task title>`
  - **Owned paths:** `<Confirmed directories/files to create or modify>`
  - **Observable exit evidence:** `<Exact command, test result, or verification check>`
  - **Depends-on:** `<L<N>-T02 | none confirmed | unresolved>`
  - **Notes / Open decisions:** `<Foundation section, ADR-###, or ASM-BACKLOG-##>`

## 3. Layer Exit Evidence (`DEV_COMPLETE`)

Record only observed results before marking `status: done` here and `[x]` in
`docs/backlog/README.md`:

- **Lane & Trigger:** `<Fast | Full (T# reason)>`
- **Verification Executed:** `<Commands and pass/fail summary>`
- **Review / Self-Check:** `<Zero unresolved Critical findings>`
- **Artifacts / Touched Paths:** `<Paths changed; Full feature folder if applicable>`
