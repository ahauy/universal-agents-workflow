---
epic_id: "EPIC-<NN>"
slug: "<kebab-case-slug>"
status: "<todo | in_progress | blocked | deferred | done>"
moscow: "<Must | Should | Could | Won't | unresolved>"
priority: "<P0 | P1 | P2 | P3 | unresolved>"
traces_to:
  goals:
    - "<OBJ-001>"
  business_rules:
    - "<BR-GLOBAL-001>"
  personas:
    - "<Confirmed Persona>"
---

# `EPIC-<NN>` — `<Confirmed Epic Title>`

> Target path: `docs/backlog/epics/EPIC-<NN>-<slug>/README.md`.
> Summarizes the epic outcome, foundation traceability, scope fences, and story
> shards. Keep detailed acceptance criteria and layer tasks inside each story file.

## 1. Epic Outcome & Traceability

- **Confirmed User / Business Outcome:** `<Measurable outcome from 01-product-foundation.md §6>`
- **Target KPI:** `<Confirmed metric from 01-product-foundation.md §2 | unresolved>`
- **Traced Goals:** `<OBJ-###>`
- **Traced Global Rules:** `<BR-GLOBAL-###>`
- **Target Personas:** `<Persona names>`
- **Foundation References:** `docs/foundation/01-product-foundation.md`, `docs/foundation/02-domain-and-data.md`, `docs/foundation/03-architecture-and-contracts.md`, `docs/foundation/04-ux-and-screens.md`

## 2. Scope Fences

| Category | Confirmed Boundary | Evidence / ASM |
| --- | --- | --- |
| In-Scope | `<Capabilities delivered by stories in this epic>` | `<Foundation / stakeholder source>` |
| Out-of-Scope | `<Explicitly excluded capabilities or deferred variations>` | `<Foundation / ASM-BACKLOG-##>` |

## 3. Story Table

| Story ID | Title | Status | Effort | Priority | Depends-On | Shard |
| --- | --- | --- | --- | --- | --- | --- |
| `US-<MOD>-01` | `<Verb + confirmed user outcome>` | `[ ]` | `<S | M | L | unresolved>` | `<P0..P3>` | `<L2 | none>` | `US-<MOD>-01-<slug>.md` |
| `US-<MOD>-02` | `<Verb + confirmed user outcome>` | `[!]` | `<S | M | L | unresolved>` | `<P0..P3>` | `US-<MOD>-01` | `US-<MOD>-02-<slug>.md` |

Update story status in both this table, the story shard frontmatter, and
`docs/backlog/README.md` when completing or blocking a story.
