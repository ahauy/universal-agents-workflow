---
project: "<Confirmed project name>"
status: "<DRAFT | SIGNED-OFF v1.0>"
updated: "<YYYY-MM-DD>"
evidence_sources:
  - "<Architecture workshop, repo manifests, ADR records, or NFR targets>"
---

# 03 — System Architecture, API Governance & External Integrations

> Target path: `docs/foundation/03-architecture-and-contracts.md`.
> Owns macro system boundaries, confirmed stack, module dependency direction,
> API/event conventions, external integration fallbacks, and NFR budgets. Record
> durable architecture choices in `adr/` and reference them here.

## 1. C4 System Context & Container Diagram

```mermaid
flowchart LR
  User["<Primary Actor>"] --> WebApp["<Web / Client Container>"]
  WebApp --> ApiSvc["<API / Backend Container>"]
  ApiSvc --> PrimaryDB[("<Primary Data Store>")]
  ApiSvc --> ExtSys["<External System / Provider>"]
```

## 2. Confirmed Tech Stack & Module Blueprint

### Confirmed Tech Stack

| Layer | Confirmed Choice | Runtime / Version | ADR Reference |
| --- | --- | --- | --- |
| Language / Runtime | `<Confirmed | not applicable>` | `<Version>` | `adr/ADR-001-<slug>.md` |
| Backend / API | `<Confirmed | not applicable>` | `<Version>` | `adr/ADR-002-<slug>.md` |
| Frontend / UI | `<Confirmed | not applicable>` | `<Version>` | `adr/ADR-003-<slug>.md` |
| Database / Cache | `<Confirmed | not applicable>` | `<Version>` | `adr/ADR-004-<slug>.md` |
| Infrastructure / IaC | `<Confirmed | not applicable>` | `<Tool/Version>` | `adr/ADR-005-<slug>.md` |
| CI/CD & Release | `<Confirmed | not applicable>` | `<Provider/Version>` | `adr/ADR-006-<slug>.md` |
| Observability | `<Confirmed | not applicable>` | `<Stack/Version>` | `adr/ADR-007-<slug>.md` |

### Module Blueprint

- **Architecture Pattern:** `<c4-layered | hexagonal | feature-based>`
- **Dependency Direction:** `<e.g., interface/adapters -> application/use-cases -> domain; domain has zero framework imports>`
- **Forbidden Boundaries:** `<e.g., no cross-feature direct DB access; no circular module imports>`
- **ADR Links:** `adr/ADR-###-<slug>.md`

### Delivery, Environments & Observability

- **CI provider & required checks:** `<confirmed provider/checks, or /command-devops decision>`
- **Environments & promotion/approval:** `<confirmed targets, protected gates and authorization owner, or N/A reason>`
- **Deployment & recovery approach:** `<confirmed procedure/rollback/forward-fix, or unresolved ASM-PROJ-###>`
- **IaC tool, state & apply approval:** `<confirmed tool/remote state/locking/plan gate, or N/A reason>`
- **Observability & alert ownership:** `<health endpoint, masked structured logs, metrics/traces, SLO/alerts, owner or N/A>`
- **Operations runbook:** `docs/OPERATIONS.md` (create from template when the project is ready) and `docs/releases/<version>.md` per selected release.

## 3. Global API & Event Governance

Mark any subsection `N/A` with reason if the project exposes no HTTP API or
asynchronous events.

- **URL Versioning:** `<e.g., /api/v1/<resource>; breaking changes require a new major path version>`
- **Pagination:** `<cursor | offset; confirmed default limit and max cap>`
- **Idempotency Keys:** `<e.g., Idempotency-Key header required on non-idempotent POST/webhook endpoints; confirmed TTL>`
- **Rate Limits & CORS:** `<Confirmed per-actor/IP rate-limit tier and explicit allowed origins; no wildcard with credentials>`

### Standard JSON Response & Error Envelope

```json
{
  "data": {},
  "meta": {
    "request_id": "<correlation-uuid>",
    "next_cursor": null
  }
}
```

```json
{
  "error": {
    "code": "ERR_<DOMAIN>_001",
    "message": "<Safe user-facing message without internal stack or secrets>",
    "details": [],
    "request_id": "<correlation-uuid>"
  }
}
```

### Error Code Catalog (`ERR_<DOMAIN>_###`)

| Error Code | HTTP Status | Trigger Condition | Client Recovery Action |
| --- | --- | --- | --- |
| `ERR_<DOMAIN>_001` | `<400 | 401 | 403 | 404 | 409 | 422 | 429 | 503>` | `<Confirmed failure condition>` | `<Retry / prompt user / refresh auth>` |

## 4. Third-Party Integrations & Fallback Catalog

List **environment variable names only** (never actual keys, tokens, or URIs with
embedded passwords).

| System | Purpose | Secret Env Var Name (no values) | Timeout/Rate Limit | Fallback/Circuit-Breaker |
| --- | --- | --- | --- | --- |
| `<Provider Name>` | `<Confirmed capability>` | `<PROVIDER_API_KEY_NAME>` | `<e.g., 5s timeout, 60 req/min>` | `<Queue retry with backoff / degraded read-only / fail-closed>` |

## 5. Cross-Cutting NFRs & SLA Budgets

| Dimension | Confirmed Target | Measurement / Enforcement | Evidence / ASM |
| --- | --- | --- | --- |
| Latency (p95 / p99) | `<Confirmed ms target | unresolved>` | `<APM / synthetic probe>` | `<Source or ASM-PROJ-###>` |
| Concurrency / Throughput | `<Confirmed RPS / active users | unresolved>` | `<Load test / metrics>` | `<Source or ASM-PROJ-###>` |
| Availability / RPO / RTO | `<Confirmed SLO, RPO, RTO | unresolved>` | `<Backup & restore drill>` | `<Source or ASM-PROJ-###>` |
| Observability | `<Structured JSON logs (masked), metrics, traces, alert owner>` | `<Collector / dashboard>` | `<Source or ASM-PROJ-###>` |
