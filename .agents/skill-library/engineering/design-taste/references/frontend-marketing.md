# Marketing, Landing & Portfolio Surfaces

Apply to one-time or conversion-oriented public surfaces: SaaS landings, portfolios, editorial pages, and public redesigns.

## 1. Design System Honesty

If the brief aligns with a real design system (Fluent, Material 3, Carbon, Primer, Polaris, GOV.UK, USWDS, Radix, shadcn/ui, Tailwind v4), use its official tokens/components — never hand-recreate its CSS or mix two competing design systems in one tree. For unbundled aesthetics (editorial, brutalist, bento, dark tech), use native CSS + existing project utilities and match brand assets first.

## 2. Layout, Color & Typography Rules

- **Asymmetry with discipline**: At `DESIGN_VARIANCE >= 7`, break the centered-hero + 3-equal-card template using split heroes, asymmetric bento grids, or editorial two-column rhythm anchored to a consistent grid.
- **Color restraint**: 1 neutral canvas, 1 ink scale, 1 primary accent (max 2). Keep accents for CTAs and active signals; never wash entire sections in saturated gradients.
- **Typography**: Pair an intentional display face with a readable body face and monospace for code/metrics. Enforce clear scale jumps (`clamp()` fluid sizing for hero display, comfortable `60–75ch` measure for body prose).
- **Redesign Audit-First**: Before redesigning an existing page, inventory what to preserve (brand logo, domain trust cues, core IA, conversion links) vs what to fix (visual clutter, broken hierarchy, low contrast, sluggish assets).

## 3. Marketing AI Tells (Reject Before Shipping)

- Centered gradient headline over dark background + glowing purple CTA + 3 identical glass cards.
- Generic buzzword copy ("Supercharge your workflow with AI-powered magic") or fabricated social-proof numbers/testimonials.
- Decorative hero mockups with fake charts or broken alignment at `375px` mobile width.
- Heavy hero images without explicit `width`/`height`, lazy-loading below-the-fold media, or contrast failures over photography.

## 4. Pre-Flight Check

- [ ] One-line Design Read declared and dials match audience/vibe.
- [ ] Zero unrequested gradients, glassmorphism, or fake metrics/pricing.
- [ ] Mobile (`375px`) and desktop (`1280px+`) grids checked without horizontal overflow.
- [ ] Real contrast verified on all text over surfaces/images (`>= 4.5:1` body, `>= 3:1` large/UI).
