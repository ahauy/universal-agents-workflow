# Lean skill pruning for frontier AI

Status: Implemented under Option 2; governance artifacts live in `.specify/features/lean-skill-pruning/`.
Last updated: 2026-12-29

[ADR 0010](../../../adr/0010-lean-skill-pruning-for-frontier-ai.md) reduces the UAW source inventory from `50 (9 hot / 41 cold)` to **39 core skills (`8 hot / 31 cold`)**, removes 5 retired framework/glassmorphism packs (7 catalog items), and trims 2 oversized retained skills so `eval-context.mjs --fail-on-trim` reaches `TRIM = 0` and `REJECT = 0`.

## Summary of changes

| Category | Change | Replacement / Owner |
| --- | --- | --- |
| Retired hot skill (1) | `command-user-guide` | Cold `user-guide` (on demand / release docs) |
| Retired cold skills (10) | `git-workflow`, `docker-patterns`, `api-design`, `frontend-a11y`, `e2e-testing`, `postgres-patterns`, `gap-analysis`, `improve-codebase-architecture`, `wizard`, `retro` | `.agents/rules/common/git-workflow.md` + `resolving-merge-conflicts`, `domain-modeling`, `codebase-design` / `ponytail-review`, `design-taste-product` (`ux-states-a11y-i18n.md`), and frontier model defaults |
| Retired catalog items (7) | `liquid-glass-design`, `react-rules`, `frontend-patterns`, `prisma-patterns`, `nestjs-patterns`, `postgres-patterns`, `docker-patterns` | Language packs under `optional-stack-skills/languages/` + core design-taste skills |
| Trimmed retained skills (2) | `diagnosing-bugs/SKILL.md`, `scaffold-architecture/SKILL.md` (`<= 120` lines each) | Core 6-phase loop, blueprint links, and `ADR-ARCH-001` template preserved |

## Verification commands

```bash
node .agents/scripts/build-skill-index.mjs --check
node .agents/scripts/build-skill-index.mjs --catalog-check
node .agents/scripts/eval-context.mjs --fail-on-trim
node .agents/scripts/check-framework.mjs --root .
node .agents/scripts/verify-fast.mjs --full
```

## Preservation

Existing workspaces with previously installed or user-customized retired hot/cold skills retain those files across sequential local updates under the 3-Way Hash Zero Deletion Policy. Accepted ADRs `0001..0009` and historical feature folders remain unchanged.

## Governance artifacts

- [Baseline](../../../.specify/features/lean-skill-pruning/baseline.md)
- [Requirements](../../../.specify/features/lean-skill-pruning/requirements.md)
- [Technical specification](../../../.specify/features/lean-skill-pruning/spec.md)
- [Acceptance report](../../../.specify/features/lean-skill-pruning/acceptance-report.md)
- [Independent review](../../../.specify/features/lean-skill-pruning/implementation/review-round-1.md)
- [ADR 0010](../../../adr/0010-lean-skill-pruning-for-frontier-ai.md)
- [Skill catalog](../../../.agents/SKILLS.md)
