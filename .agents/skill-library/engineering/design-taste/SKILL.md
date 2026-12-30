---
invocation: model
name: design-taste
description: >
  Unified anti-slop UI design, motion physics, and visual review skill for both
  public/marketing surfaces and in-app product UI. Covers Brief Inference, the 3 Dials,
  typography/color/layout invariants, 4 UX states, WCAG AA accessibility, reduced-motion
  physics, and read-only dual-pass UI review.
metadata:
  plane: "engineering / ui"
---

# Design Taste (Unified UI, Motion & Visual Review)

Router skill for building or reviewing any UI surface without generic AI slop. **Read this router first, then open ONLY the one reference file matching your current task.** Never preload all three references together.

## 1. Classify the Surface & Load One Reference

| Surface / Task | Open Reference |
| --- | --- |
| Landing pages, marketing sites, portfolios, public redesigns | [frontend-marketing.md](./references/frontend-marketing.md) |
| Logged-in app UI: dashboards, tables, forms, wizards, settings, admin | [product-app.md](./references/product-app.md) |
| Hover/scroll/transition motion physics OR read-only UI design review | [motion-and-review.md](./references/motion-and-review.md) |

Mixed features apply each surface rubric to its own screens — never blend marketing drama into a dense product screen. Out-of-scope surfaces (Monaco/CodeMirror editors, native iOS HIG/Material shells, realtime OT canvas) should use their native guidelines directly.

## 2. Pre-Flight Context (Always First)

1. Read `CONTEXT.md` (canonical terms) and `adr/` (settled UI/stack decisions).
2. Read the project's existing design tokens (`DESIGN.md`, Tailwind config, CSS variables, or component primitives) — reuse the active stack and tokens; never switch frameworks or add libraries unrequested.
3. State a one-line **Design Read** before writing UI code:
   `Reading this as: <surface> for <audience>, using <visual language / existing design system>.`
   Ask at most **one** clarifying question only if the direction genuinely diverges.

## 3. The Three Dials

| Dial | Scale | Marketing Baseline | Product UI Baseline |
| --- | --- | --- | --- |
| `DESIGN_VARIANCE` | `1` (symmetric) → `10` (editorial/asymmetric) | `7–8` | `2–4` |
| `MOTION_INTENSITY` | `1` (static) → `10` (orchestrated) | `5–6` | `2–3` |
| `VISUAL_DENSITY` | `1` (airy gallery) → `10` (packed cockpit) | `3–4` | `5–7` |

Regulated, accessibility-critical, or public-sector surfaces override dials toward `3 / 2 / 5`.

## 4. Universal Anti-AI-Slop Invariants

**Forbidden (never ship unrequested):**
- Multi-color neon/purple gradients (`from-purple-500 to-indigo-600`), dark mesh hero defaults, floating blurred neon orbs, heavy dark-mode glassmorphism.
- Three identical generic feature cards with stock icons, fake pricing tiers, mocked CLI widgets, or unverified metrics.
- Uniform `scale(1.05)` hover on every card or `300ms ease-in-out` on every element.

**Required:**
- Clean intentional canvas + **1px hairline borders** separating regions rather than heavy shadows.
- Explicit **type hierarchy** (Display/Heading, Body, Monospace) with tabular numerals (`font-variant-numeric: tabular-nums`) for data/metrics.
- **Stable outer anchor** for hover physics: never attach `:hover` triggers directly to elements translating on the Y axis (causes 60Hz hover jitter).
- All 4 UX states on every async/data view (**empty, loading, error, success**) and `prefers-reduced-motion` compliance by default.

## 5. References

- [references/frontend-marketing.md](./references/frontend-marketing.md) — Brief inference, real design systems, editorial layouts, redesign audit, marketing AI tells.
- [references/product-app.md](./references/product-app.md) — Product density, tables/forms/wizards, 4 UX states, WCAG AA keyboard/contrast/i18n checks.
- [references/motion-and-review.md](./references/motion-and-review.md) — Timing/easing curves, reduced-motion physics, and read-only dual-pass UI review rubric.
