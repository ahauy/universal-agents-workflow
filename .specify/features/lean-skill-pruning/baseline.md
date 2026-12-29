# Lean skill pruning for frontier AI

Status: SIGNED-OFF v1.0
Date: 2026-12-29
Owner approval: Owner selected Option 2 after the empirical 7-layer skill ROI audit (`eval-context.mjs`).

## Baseline decisions

1. **Core inventory pruning (`50 -> 39`):** Retire 11 redundant, textbook, or contradictory core skills, bringing the source inventory from `50 (9 hot / 41 cold)` to **`39 (8 hot / 31 cold)`**:
   - **Hot retired (1):** `command-user-guide` (cold `user-guide` remains the single text-only guide owner).
   - **Cold retired (10):** `git-workflow`, `docker-patterns`, `api-design`, `frontend-a11y`, `e2e-testing`, `postgres-patterns`, `gap-analysis`, `improve-codebase-architecture`, `wizard`, `retro`.
2. **Optional framework pack & catalog pruning:** Remove 5 framework/glassmorphism directories under `optional-stack-skills/frameworks/` (`liquid-glass-design`, `react-rules`, `frontend-patterns`, `prisma-patterns`, `nestjs-patterns`, removing the empty `frameworks/` folder) and remove 7 retired items from `optional-stack-skills/catalog.json` (those 5 plus `postgres-patterns`, `docker-patterns`), synced to `.agents/catalog.json`.
3. **Oversized skill trimming (`TRIM = 0`):** Trim retained cold skills `diagnosing-bugs/SKILL.md` and `scaffold-architecture/SKILL.md` to `<= 120` lines while preserving core disciplines, frontmatter, and valid relative links, so `eval-context.mjs --fail-on-trim` exits `0` with `TRIM = 0`.
4. **Non-negotiable preservation:**
   - **Updater Zero Deletion Policy preserved:** Pre-existing user-installed retired hot/cold skills (including customized copies) survive sequential local updates untouched.
   - **Immutable history preserved:** Accepted ADRs `0001..0009` and historical feature folders remain unchanged; ADR 0010 explicitly supersedes ADR 0007's inventory count only.
   - **Zero external dependencies & zero autonomous Git:** No npm/pip packages or git write commands.

## Dev Handover Brief

- **Signed-off inputs:** `requirements.md` (`BR-PRUNE-001..004`, `REQ-PRUNE-001..004`), `spec.md`, `plan.md`, `tasks.md`, `context-pack.md`, and `adr/0010-lean-skill-pruning-for-frontier-ai.md`.
- **Slices:** `static-fast` (pruning, trimming, index/catalog regen, skill/agent ref cleanup), `eval-bench` (39-skill evals & Node tests), `invariants` (Python regression & preservation tests), `spec-docs` (governance, ADR 0010, active docs), and `verifier` (Gate 3).
