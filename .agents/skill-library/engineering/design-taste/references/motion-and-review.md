# Motion Physics & Read-Only Visual Review

Use this reference when designing UI motion or performing an independent visual/design review (`code-reviewer` Pass D).

## 1. Motion Discipline (One-Sentence Test)

Before adding any animation, finish: *"This motion helps the user ___."* (notice a state change, preserve spatial continuity, confirm an action). If you cannot finish it concretely, keep the element static.

### Timing & Easing Defaults

| Motion Type | Duration | Easing | Guidance |
| --- | --- | --- | --- |
| Micro (hover, press, toggle) | `100–180ms` | `cubic-bezier(0.2, 0, 0, 1)` (ease-out) | Snappy feedback; avoid bouncy springs in serious B2B UI |
| UI transition (modal, tab, drawer) | `180–280ms` | ease-out enter / ease-in exit | Exits slightly faster than enters |
| Orchestrated reveal | `350–600ms` | custom ease-out, short stagger (`30–50ms`) | One deliberate sequence per viewport, never every element |
| Scroll-linked | scroll-driven | `linear` | Use sparingly for spatial continuity only |

### Motion Invariants

- **Stable Outer Anchor**: Wrap interactive cards/buttons so hover events attach to a stationary parent while only the inner visual layer translates (`transform`) — prevents 60Hz hover jitter.
- **Compositor-Only Properties**: Animate `transform` and `opacity`; never animate `top`, `left`, `width`, `height`, or `box-shadow` in hot loops.
- **Reduced Motion (Mandatory)**: Wrap all CSS animations in `@media (prefers-reduced-motion: reduce)` (disable transforms/parallax, keep instant or subtle opacity state changes) and check `useReducedMotion()` in JS/Motion/GSAP.

## 2. Read-Only Dual-Pass UI Review Rubric

Run from a fresh read-only context (`code-reviewer` Pass D); route all fixes back to `slice-implementer`:

1. **Surface Classification**: Identify marketing (`frontend-marketing.md`), product (`product-app.md`), or mixed (review each surface against its own rubric).
2. **Pass 1 — Design System, Aesthetics & Motion**: Verify token alignment with `DESIGN.md`/sibling screens, zero AI tells, 1px hairline geometry, stable hover anchors, and `prefers-reduced-motion` coverage.
3. **Pass 2 — Spec Fidelity, States & A11y**: Cross-check every UI acceptance criterion in `requirements.md` §4, confirm all 4 UX states (empty/loading/error/success), verify keyboard flow, semantic labels, and rendered contrast.
4. **Rendered Inspection**: If a browser/screenshot tool is available, inspect the rendered UI for overflow, clipping, and contrast. If unavailable, state `Screenshot pass: skipped — no browser tool available` explicitly in the review report.
