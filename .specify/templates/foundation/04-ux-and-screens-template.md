---
project: "<Confirmed project name>"
status: "<DRAFT | SIGNED-OFF v1.0>"
updated: "<YYYY-MM-DD>"
design_system: "DESIGN.md"
evidence_sources:
  - "<UX walkthrough, product foundation, or existing UI routes>"
---

# 04 — UX Specification & Screen Inventory

> Target path: `docs/foundation/04-ux-and-screens.md`.
> Conditional document: author only when the project includes a user interface.
> For CLI-only, library, or headless API projects, record `N/A — no UI surface`
> in `docs/foundation/05-quality-and-gate0.md` and omit this file. Visual tokens,
> Three Dials, typography, and motion physics live in root `DESIGN.md`.

## 1. Information Architecture & Sitemap

```mermaid
flowchart TD
  Root["<Entry / Auth Gate>"] --> ShellA["<Primary Layout Shell>"]
  ShellA --> Nav1["<Primary Section 1>"]
  ShellA --> Nav2["<Primary Section 2>"]
  Nav1 --> Detail1["<Detail / Edit View>"]
```

### Layout Shells

| Shell ID | Layout Pattern | Navigation Regions | Allowed Roles |
| --- | --- | --- | --- |
| `SHELL-01` | `<e.g., Public Header + Content | Sidebar + Workspace>` | `<Top bar, primary nav, utility actions>` | `<Roles from 02-domain-and-data.md>` |

## 2. Screen & Route Inventory

| Screen ID | Route/View | Allowed Roles | Primary User Goal | Connected APIs/Entities |
| --- | --- | --- | --- | --- |
| `SCR-001` | `</route-path>` | `<Confirmed roles>` | `<Observable user task>` | `<GET/POST /api/v1/..., Entity>` |

## 3. Core Wireflows & State Transitions

```mermaid
flowchart LR
  S1["SCR-001: <List / Overview>"] -- "<Select item>" --> S2["SCR-002: <Detail / Form>"]
  S2 -- "<Submit valid>" --> S3["<Success confirmation / Updated view>"]
  S2 -- "<Validation or API error>" --> S2Err["<Inline error banner + preserve input>"]
  S2 -- "<Cancel>" --> S1
```

## 4. Global 4-State UX, WCAG AA Accessibility & i18n Rules

Paired with root `DESIGN.md` for visual tokens, spacing, typography, and motion.

### Global 4-State UX Contract

Every async or data-driven view MUST explicitly implement all four states:

| UX State | Required Behavior | Visual / Interaction Rule |
| --- | --- | --- |
| `Empty` | Clear explanation of why no data exists and the single next action | Respect role permissions; never show dead actions |
| `Loading` | Non-jarring skeleton or inline busy indicator preserving layout geometry | Avoid layout shift (CLS); announce status to assistive tech |
| `Error` | Actionable message mapped from `ERR_<DOMAIN>_###` + retry or recovery path | Preserve user form input; never expose raw stack traces |
| `Success` | Updated state and non-blocking confirmation where appropriate | Reflect server-confirmed truth; tabular numerals for metrics |

### WCAG AA Accessibility Baseline

- **Contrast:** >= 4.5:1 for normal text, >= 3:1 for large text and UI controls.
- **Keyboard & Focus:** Full keyboard operability, logical tab order, visible focus indicator, and focus trapping/restoration in dialogs.
- **Semantics & Motion:** Semantic landmarks/headings, labelled form inputs, `aria-live` for dynamic feedback, and `prefers-reduced-motion` support.

### Internationalization (i18n) & Localization

- **Supported Locales:** `<Confirmed locale list, e.g., en-US, vi-VN | single-locale confirmed>`
- **Formatting:** Locale-aware dates, currencies, and numbers via platform `Intl` APIs.
- **Copy Externalization:** `<Confirmed i18n library/strategy | N/A with reason>`
