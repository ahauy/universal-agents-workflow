---
project: "Universal Agents Workflow (UAW) — Showcase & Docs Website"
status: "SIGNED-OFF v1.2"
updated: "2026-12-30"
version_ref: "v1.3.0"
pencil_file: "docs/website-design/uaw-website.pen"
---

# DESIGN.md — Universal Agents Workflow (UAW) Website

> Design specification and visual contract for the official **Universal Agents Workflow (UAW)** showcase landing page and integrated technical documentation site.
> Aligned with `AGENTS.md`, `GEMINI.md` §5, and the `design-taste` anti-slop rubric.

---

## 1. Surface Classification & Direction

- **Surface Type:** `mixed` (Public Technical Landing Page + Integrated Reference Documentation)
- **Design Read:** `Reading this as: Editorial Technical / Swiss Blueprint landing + integrated docs for software engineers and AI-native teams, using a Light-first hairline-bordered system with Blueprint Cobalt (#1D4ED8) accents, bilingual EN/VI support (EN default), and zero AI slop.`
- **Target Implementation Stack (next phase):** Static-first web framework (Astro Starlight or Next.js + Fumadocs) with Tailwind CSS v4 tokens mapped 1:1 from this spec, deployable to GitHub Pages / Vercel / Cloudflare Pages.
- **Bilingual Strategy:** Default **English (`EN`)** for the global open-source community with a first-class **`EN | VI`** toggle in the top header and mirrored localized routes (`/`, `/vi/`, `/docs/...`, `/vi/docs/...`). All typography choices have complete Latin + Vietnamese diacritic coverage.

---

## 2. The Three Dials

| Dial | Scale | Landing Page (Marketing) | Integrated Docs (Product/Ref) | Rationale |
| --- | --- | --- | --- | --- |
| `DESIGN_VARIANCE` | `1` (symmetric) → `10` (editorial/asymmetric) | `7` | `3` | Landing breaks generic centered-3-card templates via split blueprint hero, asymmetric two-plane grids, and interactive lane diagrams. Docs stay calm, predictable, and scannable. |
| `MOTION_INTENSITY` | `1` (static) → `10` (orchestrated) | `4` | `2` | Crisp mechanical state switches (tab underlines, Git mode file-diff highlight, gate focus) with zero decorative parallax or bounce. |
| `VISUAL_DENSITY` | `1` (airy gallery) → `10` (packed cockpit) | `4` | `6` | Landing maintains generous architectural whitespace between hairline sections; Docs pack scannable command tables, 26 skills, and file trees efficiently. |

---

## 3. Palette & Surface Tokens (Light-First + Dark Toggle)

Clean paper-white technical canvas separated by crisp `1px` hairline rules instead of heavy drop shadows. Dark mode is supported as a first-class toggle (`theme="dark"`).

| Token Role | CSS Variable | Light Mode (Default) | Dark Mode (Toggle) | Usage & Contrast Rule |
| --- | --- | --- | --- | --- |
| Canvas Background | `--bg-canvas` | `#FAFAFA` | `#0B0D11` | Primary page drafting sheet |
| Elevated Surface | `--bg-surface` | `#FFFFFF` | `#12151C` | Cards, panels, sidebar, interactive consoles |
| Subtle Surface / Well | `--bg-subtle` | `#F3F4F6` | `#181C25` | Code wells, table headers, inactive tab tracks |
| Terminal Dark Well | `--bg-terminal` | `#0F172A` | `#07090D` | High-contrast CLI snippet box (`curl` / `irm`) |
| Hairline Border | `--border-hairline` | `#E2E8F0` | `#232936` | Primary `1px` structural divider |
| Strong Border | `--border-strong` | `#CBD5E1` | `#333C4D` | Active control outline, blueprint diagram lines |
| Primary Text | `--text-primary` | `#0F172A` | `#F8FAFC` | Headings & primary copy (`> 14:1` contrast) |
| Secondary Text | `--text-secondary` | `#334155` | `#CBD5E1` | Body prose & descriptions (`> 7:1` contrast) |
| Muted Text | `--text-muted` | `#64748B` | `#94A3B8` | Metadata, line numbers, indices (`>= 4.5:1`) |
| Primary Accent (Cobalt) | `--accent-primary` | `#1D4ED8` | `#3B82F6` | Primary CTA, active tab, Gate/Full highlights |
| Accent Hover | `--accent-hover` | `#1E40AF` | `#60A5FA` | Interactive hover state |
| Accent Tint | `--accent-tint` | `#EFF6FF` | `#172554` | Active chip background, blueprint callout tint |
| Accent Border | `--accent-border` | `#BFDBFE` | `#1E3A8A` | Highlighted card border, selected state |
| Status: Success / Fast | `--status-success` | `#059669` | `#10B981` | `Fast Lane`, `SIGNED-OFF`, `Tracked`, pass checks |
| Status: Success Tint | `--status-success-bg` | `#ECFDF5` | `#064E3B` | Badge fill for Fast Lane / Gate passed |
| Status: Warning / Trigger | `--status-warning` | `#B45309` | `#F59E0B` | `T1–T7` escalation triggers, `[!]` blocked, `Stealth` |
| Status: Warning Tint | `--status-warning-bg` | `#FFFBEB` | `#451A03` | Badge fill for triggers / caution |
| Status: Error / Block | `--status-error` | `#DC2626` | `#EF4444` | `Critical` finding block, ignored/redacted guards |
| Status: Cold / Neutral | `--status-cold` | `#475569` | `#94A3B8` | `Cold Skills (0 startup tokens)` badge |

---

## 4. Typography Hierarchy

All three font families ship with full Latin and Vietnamese diacritic sets.

| Role | Font Family | Scale / Line-Height | Weight | Usage |
| --- | --- | --- | --- | --- |
| `Display H1` | `IBM Plex Sans` | `52px / 1.08` (`clamp(2.25rem, 4.5vw, 3.25rem)`) | `600` | Hero headline (`letter-spacing: -0.03em`) |
| `Section H2` | `IBM Plex Sans` | `32px / 1.18` | `600` | Major section titles (`letter-spacing: -0.02em`) |
| `Card H3` | `IBM Plex Sans` | `18px / 1.35` | `600` | Module headings, gate titles, doc subheads |
| `Body` | `Inter` | `16px / 1.6` (Docs: `15px / 1.65`) | `400` / `500` | Prose paragraphs (`max-width: 65ch`) |
| `UI / Control` | `Inter` | `13px–14px / 1.3` | `500` / `600` | Navigation links, buttons, tabs, filter pills |
| `Mono / Data` | `IBM Plex Mono` | `12px–14px / 1.55` | `400` / `500` | Shell commands, file paths, `Gate 0–4`, `T1–T7`, token budgets, section indices (`01 / HERO`) |

- **Tabular Numerals:** `font-variant-numeric: tabular-nums` enforced on token budgets (`<= 40k`, `<= 250k`, `< 600`), counts (`26 skills`, `11 hot / 15 cold`, `5 gates`), and version tags (`v1.3.0`).

---

## 5. Motion, Spacing & Anti-Slop Invariants

- **Grid & Radius:** `1440px` desktop artboard with a continuous `1280px` ruled drafting sheet (`border-x: 1px solid var(--border-strong)`). Sharp Swiss Blueprint corners: `0px` on all structural regions, panels, tables, and grid cells; `2px` max on interactive buttons and active inputs. Zero nested floating rounded cards.
- **Timing & Automation Motion Engines (v1.2 Full Precision Motion):**
  1. **Hero Automated Setup Stream + Sliding Git Mode Indicator:** Streams `[1/4]..[4/4]` installer verification lines (`340ms` cadence) with Replay button and GPU `translateX` tab underline across `Local-Only / Stealth / Team / Hybrid`.
  2. **Animated SVG Hub-and-Spoke Pulse:** Real SVG orthogonal traces (`stroke-dashoffset` Cobalt signal flow) paired with sequential editor illumination (pauses and spotlights on hover).
  3. **Live Two-Lane Routing Simulator:** Cycles Task A (`Fast <= 40k`, emerald) vs Task B (`T3 Full <= 250k`, cobalt) across real SVG branching rails with animated token meter bar (`scaleX`) and `Pause/Play` control.
  4. **Dark Runtime Proof Execution Replay:** Viewport-triggered terminal playback of real Hook blocks, 5-source `/resume` disk merge, and 3-Way Hash protection lock (`Replay Execution` button).
  5. **Opt-in Scroll Reveals + Top `2px` Reading Progress Hairline:** `IntersectionObserver` stagger (`60ms`, `translateY(14px)`) enabled only under `prefers-reduced-motion: no-preference`; base HTML stays readable with JS off or reduced motion enabled.
- **Stable Outer Anchor:** Never attach `:hover` to elements translating on Y. Keep buttons/cards stationary; use crisp border-color transitions (`140ms cubic-bezier(0.2, 0, 0, 1)`) and background tint shifts.
- **Reduced Motion:** `prefers-reduced-motion: reduce` disables all transitions except instant opacity/color swaps.
- **Anti-Slop Exclusions:** Zero multi-color purple/cyan gradients, zero glassmorphism blur cards, zero floating neon orbs, zero fabricated star counts/testimonials/pricing tiers, zero generic 3-equal-icon marketing cards.

---

## 6. Information Architecture & Page Blueprint

### Top Navigation (Persistent across Landing & Docs)
- **Left:** UAW geometric blueprint mark + wordmark `UAW` + version pill `v1.3.0` (`MIT`)
- **Center Links:** `Overview` · `Workflow` · `Docs` · `26 Skills` · `Git Modes`
- **Right Controls:** Search trigger (`⌘K`) · Language switcher (`EN | VI`) · Theme toggle (`Light / Dark`) · `GitHub ↗`

### Page 1 — Landing Page (`/`)
1. **01 // Hero — File-Based 1-Line Install & Live 4 Git Modes Console** (Asymmetric 55/45 split)
   - **Left:** Eyebrow `OPEN STANDARD · AGENTSKILLS.IO · ZERO NPM / ZERO MCP SERVER` → Display H1 *"Controlled AI engineering from Phase 0 to production."* → Concise subtitle covering polyglot multi-agent workflow across 8+ AI editors → Primary CTA `Read Quickstart Docs` + Secondary CTA `Explore 26 Skills` + real factual spec strip (`0 dependencies` · `< 600 startup tokens` · `11 hot / 15 cold skills` · `MIT`).
   - **Right (Interactive Console Module #1):**
     - **OS Switcher:** `macOS / Linux` (`curl -fsSL https://raw.githubusercontent.com/ahauy/universal-agents-workflow/main/install.sh | bash`) vs `Windows PowerShell` (`irm ... | iex`) with one-click Copy button.
     - **4 Git Modes Live Matrix:** Interactive pill tabs (`Local-Only` · `Stealth` · `Team` · `Hybrid`). Selecting a mode updates the live preview card showing: **When to use**, **Git write target** (`.gitignore` vs `.git/info/exclude` vs tracked), and **Exact file visibility** (`AGENTS.md`, `.agents/`, `docs/foundation/`, `CONTEXT.md`, `adr/`).
2. **02 // Multi-AI Hub-and-Spoke Strip**
   - Shows `AGENTS.md` + `.agents/` as Single Source of Truth fanning out automatically via `sync-harnesses.mjs` to **Antigravity**, **Claude Code**, **Codex CLI**, **Cursor**, **Windsurf**, **GitHub Copilot**, **Gemini CLI**, and **OpenCode** — displaying the exact thin bridge file for each.
3. **03 // Four Engineering Failure Modes → Two-Plane Architecture**
   - Contrasts the 4 real AI-at-scale failure modes (Business Hallucination, Architecture Drift & AI Slop, Context Bloat / Quota Crashes, Git Pollution) directly against UAW's **Control Plane** (Gate 0–4, Fast/Full lanes, mechanical hooks) and **Data Plane** (`CONTEXT.md`, `adr/`, `docs/foundation/01..05`, Hybrid 2D Sharded Backlog, Hot/Cold skills, 0-LLM `/resume`).
4. **04 // Interactive Two-Lane Engine & 5 Gates Blueprint (Interactive Module #2)**
   - Visual schematic of the pipeline: `Setup` → `Gate 0 (Foundation + Sharded Backlog)` → `BA Checkpoint (intake-classifier)` → Branching split:
     - **Fast Lane (`<= 40k tokens`, default, 1 context):** Bounded confirmed behavior → 5-line plan → Red/Green TDD → Self-check → `/git-push`.
     - **Full Lane (`<= 250k tokens`, triggered by T1–T7):** `Gate 1 (Domain Baseline Delta)` → `Gate 2 (Spec/Plan/Tasks)` → `Sliced TDD` → `Gate 3 (4-Pass Adversarial Review A/B/C/D, 0 Critical)` → `Gate 4 (Feature Docs)` → `/git-push`.
   - **Interactive Inspector Panel below diagram:** Click any Gate (`Gate 0`..`Gate 4`) or Trigger (`T1 >250 LOC` .. `T7 Unresolved business rule`) to inspect required entry artifacts, exit gate criteria, and owner skill/subagent.
5. **05 // Brownfield vs Greenfield Operating Scenarios**
   - Side-by-side comparison ledger: Enterprise existing repo (`Local`/`Stealth` Git mode, Jira/Linear ticket intake, Fast-lane default) vs Greenfield product (`/setup` → `/project-foundation` → `/generate-backlog` → `/continue` → `/push` → optional `/devops`).
6. **06 // Mechanical Guardrails, `/resume` 0-LLM & 3-Way Hash Updates**
   - 3-column blueprint grid covering: (a) Shell & File-Write Hooks (blocks force-push, secret leaks, destructive migrations), (b) Quota-Safe `/resume` (reconstructs state from 5 disk sources with 0 LLM overhead), (c) Safe `/update` via 3-Way Hash + Zero Deletion Policy (never overwrites `CONTEXT.md`, `adr/`, `docs/`, `src/`).
7. **07 // Footer & Open-Source CTA**
   - Clean hairline footer with direct install snippet, Docs links, GitHub repo (`ahauy/universal-agents-workflow`), and MIT License notice.

### Page 2 — Integrated Documentation (`/docs/skills-and-commands`)
- **3-Column Docs Shell (`1440px`):**
  - **Left Sidebar (`260px`):** Grouped navigation (`Getting Started`: Quickstart, 4 Git Modes, Multi-AI Sync; `Core Lifecycle`: Two-Plane Architecture, Fast vs Full Lanes, 5 Gates & T1–T7, Production Lifecycle; `Reference`: **26 Skills Catalog (active)**, Slash Commands, Mechanical Hooks, 3-Way Hash Updates, Directory Layout).
  - **Center Reference Canvas:**
    - Breadcrumb (`Docs / Reference / 26 Skills & Slash Commands`), Title, and 1-line summary (`< 600 startup tokens · 11 Hot + 15 Cold`).
    - **Interactive Filter Bar:** Search input (`Filter by skill, /command, or symptom...`) + Tier Tabs (`All (26)` · `Hot (11)` · `Cold (15)`) + Category chips (`Commands` · `BA & Intake` · `Architecture` · `Implementation` · `Review & Docs`).
    - **11 Hot Skills Command Table:** Structured table with official `/command-*`, short aliases (`/setup`, `/foundation`, `/continue`, `/resume`, `/push`, `/devops`, `/update`), and exact trigger/purpose.
    - **15 Cold Skills Grid (0 Startup Tokens):** Categorized hairline cards (Intake & BA: `domain-baseline`, `grilling`, `wayfinder`; Planning & Arch: `technical-planning`, `codebase-design`, `prototype`; Implementation: `implementation-orchestrator`, `diagnosing-bugs`, `resolving-merge-conflicts`; UI/Review/Docs: `design-taste`, `technical-documentation`, `verification-before-completion`; Minimal & Meta: `ponytail-review`, `handoff`, `wait-what`).
    - **4 Git Modes Quick Reference Card** & **Zero-Dependency Verification Commands** (`check-framework.mjs`, `build-skill-index.mjs --check`, `eval-context.mjs`, `verify-fast.mjs --full`).
  - **Right Rail (`220px`):** "On This Page" TOC anchor list + compact `Quick Install` copy box + `Edit on GitHub ↗` link.

---

## 7. Pencil Visual Deliverables (`docs/website-design/uaw-website.pen`)

| Frame # | Frame Name | Dimensions | Purpose |
| --- | --- | --- | --- |
| 01 | `01 — Design System & Component Sheet` | `1440 × 1240` | Visual source of truth: Color tokens (Light + Dark swatches), Type scale (`IBM Plex Sans` / `Inter` / `IBM Plex Mono`), Hairline cards, Buttons, Terminal Install box, 4 Git Mode tabs, Gate 0–4 & Lane badges. |
| 02 | `02 — Landing Page (Desktop 1440px)` | `1440 × 3980` | Complete high-craft Landing Page in Light-first Swiss Blueprint style with Interactive Hero (1-line install + 4 Git modes), Multi-AI Hub-and-Spoke, Two-Plane Architecture, Interactive Fast/Full & 5 Gates diagram with T1–T7 triggers, Brownfield vs Greenfield, Guardrails/Resume/Update, Footer. |
| 03 | `03 — Integrated Docs (Desktop 1440px)` | `1440 × 1880` | Full 3-column Integrated Documentation screen showing Left Sidebar, Filterable 26 Skills Catalog (11 Hot command table + 15 Cold cards), Verification suite, and Right TOC + Quick Install panel. |
