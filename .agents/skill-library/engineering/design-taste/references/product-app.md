# In-App Product UI Surfaces

Apply to task-driven logged-in screens users return to repeatedly: dashboards, data tables, multi-step forms/wizards, settings, and admin panels.

## 1. Information Hierarchy & Density

- **Match sibling screens**: Reuse the app's existing spacing scale, border radius, 1px hairline dividers, and component primitives. A screen that ignores sibling patterns looks bolted on.
- **One primary action per view**: Give the primary CTA clear visual weight; demote secondary/destructive actions (ghost/outline buttons, explicit confirmation for irreversible deletes).
- **Data tables & KPIs**: Use `tabular-nums`, right-align numeric columns, left-align text, keep row actions scannable, and provide clear sort/filter/pagination states without cramming micro-charts into every cell.
- **Forms & multi-step wizards**: Group related fields logically, show inline validation near the field on blur/submit, preserve entered values on error, and show explicit step progress and save/cancel affordances.

## 2. Mandatory 4 UX States

Every async or data-bearing surface MUST explicitly implement all four states:
1. **Empty**: Explains why nothing is here yet and provides one clear next action (never a blank white box or bare "No data").
2. **Loading**: Layout-matched skeleton or inline progress indicator preventing layout shift (CLS).
3. **Error**: Plain-language explanation of what failed + actionable retry/recovery control (never raw stack traces or silent failures).
4. **Success**: Clear confirmation feedback (inline state update, optimistic transition with rollback on error, or non-blocking toast).

## 3. Accessibility (WCAG AA) & i18n Resilience

- **Keyboard-only pass**: Complete the primary flow using `Tab`, `Shift+Tab`, `Enter`, `Space`, and `Escape` with visible focus indicators and proper modal focus trapping/restoration.
- **Semantic HTML & ARIA**: Native `<button>`, `<a>`, `<label htmlFor>`, `<fieldset>` first; add `aria-label` to icon-only buttons and icon+number badges (e.g., streak count).
- **Rendered contrast**: Verify contrast against the actual background behind text/controls (`>= 4.5:1` normal text, `>= 3:1` large text and borders/icons).
- **i18n resilience**: Allow ~30–40% text expansion for longer translations (e.g., Vietnamese/German) without truncating buttons or breaking table headers.

## 4. Product AI Tells (Reject Before Shipping)

- Marketing hero banners or giant decorative KPI gradients inside a logged-in workspace.
- Missing empty/loading/error states or hardcoded demo rows left in production views.
- Nested cards-inside-cards with heavy drop shadows instead of flat hairline structure.
