---
project: "<Confirmed project name>"
status: "<DRAFT | SIGNED-OFF v1.0>"
updated: "<YYYY-MM-DD>"
evidence_sources:
  - "<Domain interview, existing schema, compliance rule, or ADR>"
---

# 02 — Domain Model, Data Dictionary & Security/Privacy Baseline

> Target path: `docs/foundation/02-domain-and-data.md`.
> Owns project-wide actors, RBAC, conceptual entities, state lifecycles, data
> sensitivity/retention rules, audit triggers, and global business rules. Keep
> canonical terminology synchronized inline with root `CONTEXT.md`.

## 1. Global Actors & RBAC Matrix

If authentication or role-based access control does not apply, state `N/A` with
confirmed justification instead of inventing roles.

| Role | Domain/Resource | Create | Read | Update | Delete | Scope/Ownership |
| --- | --- | --- | --- | --- | --- | --- |
| `<Role>` | `<Domain / Entity>` | `<Yes / No / Condition>` | `<Yes / No / Condition>` | `<Yes / No / Condition>` | `<Yes / No / Soft-only>` | `<Own records | Org/Tenant | Global>` |

## 2. Core Conceptual ERD

```mermaid
erDiagram
  PRIMARY_ENTITY ||--o{ CHILD_ENTITY : "<confirmed relationship>"
  PRIMARY_ENTITY {
    uuid id PK
    string status
    timestamp created_at
  }
  CHILD_ENTITY {
    uuid id PK
    uuid primary_entity_id FK
    timestamp created_at
  }
```

## 3. Core Entity Lifecycles

Define lifecycles only for stateful core entities. Include transition triggers,
guards, and terminal states (`[*]`).

```mermaid
stateDiagram-v2
  [*] --> Draft : create_requested [actor authorized]
  Draft --> Active : submit [required fields valid]
  Draft --> Cancelled : cancel [owner or admin]
  Active --> Completed : fulfill [all invariants satisfied]
  Active --> Cancelled : revoke [within allowed window]
  Completed --> [*]
  Cancelled --> [*]
```

## 4. Core Data Dictionary & Sensitivity Classification

| Entity.Field | Type/Constraint | Classification: Public/Internal/PII/Secret | Encryption & Log-Masking Rule | Retention & Soft-vs-Hard Delete |
| --- | --- | --- | --- | --- |
| `<Entity.id>` | `<UUID / ULID, PK, immutable>` | `Internal` | `<No masking required>` | `<Retain per audit policy; soft-delete>` |
| `<Entity.email>` | `<string(254), unique, normalized>` | `PII` | `<TLS in transit, encrypted at rest; mask in logs>` | `<Confirmed retention window; anonymize/hard-delete on erasure>` |

Never store plaintext credentials or tokens in logs, error payloads, or analytics.

## 5. Immutable Audit Trail Triggers

| Event / Action | Trigger Condition | Recorded Fields | Storage & Tamper-Resistance Rule |
| --- | --- | --- | --- |
| `<e.g., RoleChanged, RecordDeleted>` | `<When action succeeds or is denied>` | `<event_id, actor_id, role, entity_id, action, before/after diff (masked), timestamp_utc, correlation_id>` | `<Append-only log/table; no in-place updates; confirmed retention>` |

## 6. Global Business Rules (`BR-GLOBAL-###`)

Sync every defined domain term and invariant inline with root `CONTEXT.md`.
Feature-level `domain-baseline` work inherits these rules and records only
feature-specific deltas.

| ID | Rule Statement | Enforced At | Evidence / ASM |
| --- | --- | --- | --- |
| `BR-GLOBAL-001` | `<Confirmed cross-cutting invariant or business rule>` | `<DB constraint | Domain service | API boundary>` | `<Source or ASM-PROJ-###>` |
