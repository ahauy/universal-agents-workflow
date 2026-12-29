# 0010: Lean skill pruning for frontier AI

Status: Accepted
Date: 2026-12-29
Supersedes: [0007: Lean setup and text guides](0007-lean-setup-and-text-guides.md) (core inventory count only: `50 (9 hot / 41 cold)` -> `39 (8 hot / 31 cold)`)
Authority: owner selected Option 2 after the empirical 7-layer skill ROI audit.

## Decision

Prune redundant, textbook, and contradictory skills from the source repository while keeping high-signal workflow governance, design taste, and deep-module skills:

1. **Retire 11 core skills (`50 -> 39`, `8 hot / 31 cold`):**
   - **Hot (1):** `command-user-guide` (cold `user-guide` remains the single text-only guide owner).
   - **Cold (10):** `git-workflow`, `docker-patterns`, `api-design`, `frontend-a11y`, `e2e-testing`, `postgres-patterns`, `gap-analysis`, `improve-codebase-architecture`, `wizard`, and `retro`.
2. **Retire 5 optional framework packs and 7 catalog items:** Remove `optional-stack-skills/frameworks/{liquid-glass-design,react-rules,frontend-patterns,prisma-patterns,nestjs-patterns}` (and empty `frameworks/`) and remove those 5 plus `postgres-patterns` and `docker-patterns` from `optional-stack-skills/catalog.json` and `.agents/catalog.json`.
3. **Trim 2 retained cold skills to `<= 120` lines:** Condense `diagnosing-bugs/SKILL.md` and `scaffold-architecture/SKILL.md` while keeping their core disciplines and reference/template links so `eval-context.mjs --fail-on-trim` passes with `TRIM = 0` and `REJECT = 0`.
4. **Synchronize active surfaces only:** Regenerate `.agents/SKILLS.md`, clean stale pointers in retained skills, subagents, active docs, evals, and regression tests.

## Consequences

- The source library ships **39 core skills (`8 hot / 31 cold`)**, reducing hot-tier prompt overhead and eliminating `TRIM` findings without adding external dependencies or breaking `AGENTS.md` §2 Fast/Full gates.
- Existing target workspaces keep all previously installed or customized retired skills under the unchanged 3-Way Hash Zero Deletion Policy (verified across two sequential local updates).
- Accepted ADRs `0001..0009` and historical feature folders remain immutable; only ADR 0007's core inventory count is superseded.
