---
project: "<Confirmed project name>"
status: "<DRAFT | SIGNED-OFF v1.0>"
updated: "<YYYY-MM-DD>"
paired_with: "docs/foundation/04-ux-and-screens.md"
---

# DESIGN.md — Visual System & Anti-Slop Contract

> Target path: root `DESIGN.md` (created only when the project has a UI surface).
> Aligned with `GEMINI.md` §5 and the `design-taste` skill. Read before touching
> `.tsx`, `.jsx`, `.css`, or UI mockups; reuse the active stack and tokens.

## 1. Surface Classification

- **Surface Type:** `<marketing | product-app | mixed | regulated-public>`
- **Design Read:** `Reading this as: <surface> for <audience>, using <visual language / existing design system>.`
- **Active Token / UI Stack:** `<e.g., Tailwind CSS variables, CSS custom properties, or confirmed component library>`

Mixed applications apply each rubric strictly to its own screens; never blend
marketing drama into dense operational screens.

## 2. The Three Dials

| Dial | Scale | Reference Baseline | Confirmed Value | Rationale |
| --- | --- | --- | --- | --- |
| `DESIGN_VARIANCE` | `1` (symmetric) -> `10` (editorial/asymmetric) | Marketing `7-8` / Product `2-4` / Regulated `3` | `<Confirmed>` | `<Why this level fits audience>` |
| `MOTION_INTENSITY` | `1` (static) -> `10` (orchestrated) | Marketing `5-6` / Product `2-3` / Regulated `2` | `<Confirmed>` | `<Why this level fits task density>` |
| `VISUAL_DENSITY` | `1` (airy gallery) -> `10` (packed cockpit) | Marketing `3-4` / Product `5-7` / Regulated `5` | `<Confirmed>` | `<Why this density fits workflow>` |

## 3. Palette & Surface Tokens

Use a clean intentional canvas with `1px` hairline borders separating regions
rather than heavy drop shadows.

| Token Role | CSS Variable / Token | Value | Usage & Contrast Rule |
| --- | --- | --- | --- |
| Canvas Background | `--bg-canvas` | `<#hex / hsl>` | Primary page canvas |
| Elevated Surface | `--bg-surface` | `<#hex / hsl>` | Cards, drawers, modals |
| Hairline Border | `--border-hairline` | `<1px solid ...>` | Primary structural divider |
| Primary Text | `--text-primary` | `<#hex / hsl>` | >= 4.5:1 against canvas & surface |
| Muted Text | `--text-muted` | `<#hex / hsl>` | >= 4.5:1 secondary metadata |
| Primary Accent | `--accent-primary` | `<#hex / hsl>` | Primary CTA & active indicator |
| Feedback: Success | `--status-success` | `<#hex / hsl>` | Confirmed completion / valid state |
| Feedback: Warning | `--status-warning` | `<#hex / hsl>` | Caution / pending threshold |
| Feedback: Error | `--status-error` | `<#hex / hsl>` | Validation / API failure state |
| Feedback: Info | `--status-info` | `<#hex / hsl>` | Neutral system notices |

## 4. Typography Hierarchy

| Role | Font Family | Size / Line-Height | Weight | Usage |
| --- | --- | --- | --- | --- |
| `Display` | `<Confirmed display font>` | `<Scale & leading>` | `<Weight>` | Page titles, key section headings |
| `Body` | `<Confirmed body font>` | `<Scale & leading>` | `<Weight>` | Paragraphs, form labels, controls |
| `Mono` | `<Confirmed monospace font>` | `<Scale & leading>` | `<Weight>` | IDs, code, timestamps, logs |

- **Tabular Numerals:** Apply `font-variant-numeric: tabular-nums` on all KPI
  cards, tables, prices, counts, and timestamps so values align cleanly.

## 5. Motion & Hover Physics

- **Reduced Motion (`prefers-reduced-motion`):** Mandatory by default. When
  `prefers-reduced-motion: reduce` is active, disable spatial translations and
  non-essential animations, keeping instant opacity/state transitions only.
- **Stable Outer Anchor:** Never attach `:hover` handlers or transitions directly
  to an element translating on the Y axis (prevents 60Hz hover-boundary jitter).
  Keep the hover listener on a stationary outer wrapper and animate only an
  inner visual child if motion is warranted.
- **Timing & Easing:** `<Confirmed micro-interaction duration/curve; avoid blanket 300ms ease-in-out everywhere>`

## 6. Anti-Slop Exclusions

Forbidden unless explicitly requested by the user:

- Unrequested multi-color neon or purple gradients, dark mesh hero defaults, or
  floating blurred neon orbs.
- Heavy dark-mode glassmorphism (`backdrop-blur` cards stacked over noisy art).
- Three identical generic feature cards with stock icons, fake pricing tiers,
  mocked CLI widgets, or unverified metrics.
- Uniform `scale(1.05)` hover transforms on every card or identical timing curves
  applied blindly across unrelated elements.
