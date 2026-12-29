# Requirements — Lean Skill Pruning for Frontier AI

## 1. Context

Frontier coding models already internalize generic REST, Docker, Postgres, Playwright, Git, and WCAG checklists, while redundant skills (`command-user-guide`, `gap-analysis`, `improve-codebase-architecture`, `retro`, `wizard`) and glassmorphism/framework packs (`liquid-glass-design`, etc.) add context overhead, overlap with core rules/design skills, or trigger `TRIM` findings in `eval-context.mjs`. Option 2 prunes these 11 core skills and 7 catalog items, trims 2 oversized retained skills to `<= 120` lines, and updates all active docs, evals, and tests while preserving customer Zero Deletion guarantees and immutable historical records.

## 2. Behavior

- **BR-PRUNE-001 (39-Skill Lean Source Inventory):** The source tree ships exactly **39 core skills (`8 hot / 31 cold`)**. `command-user-guide`, `git-workflow`, `docker-patterns`, `api-design`, `frontend-a11y`, `e2e-testing`, `postgres-patterns`, `gap-analysis`, `improve-codebase-architecture`, `wizard`, and `retro` are retired from source and absent from `.agents/SKILLS.md`.
- **BR-PRUNE-002 (Optional Catalog & Trim-Zero Discipline):** The 5 retired framework packs under `optional-stack-skills/frameworks/` and all 7 retired items (`liquid-glass-design`, `react-rules`, `frontend-patterns`, `prisma-patterns`, `nestjs-patterns`, `postgres-patterns`, `docker-patterns`) are removed from `optional-stack-skills/catalog.json` and `.agents/catalog.json`. Retained cold skills `diagnosing-bugs` and `scaffold-architecture` stay concise (`<= 120` lines) so `eval-context.mjs --fail-on-trim` passes with `TRIM = 0` and `REJECT = 0`.
- **BR-PRUNE-003 (Zero Stale References in Active Docs/Agents/Skills):** Active retained skills, subagent prompts, and active documentation (`README.md`, `optional-stack-skills/README.md`, `.agents/docs/*`, `adr/README.md`, `docs/features/README.md`) contain no broken relative links or active pointers to retired skills. Historical ADRs `0001..0009` and historical feature folders remain untouched.
- **BR-PRUNE-004 (Customer Zero-Deletion Preservation):** Existing target workspaces with previously installed or user-customized retired hot/cold skills retain those files across sequential local updates without silent deletion.

## 3. Requirements

- **REQ-PRUNE-001 (Skill/Pack Removal, Trim & Index Regen):**
  - *Derived from:* `BR-PRUNE-001`, `BR-PRUNE-002`, `BR-PRUNE-003`
  - Delete the 11 retired core skill directories and 5 `optional-stack-skills/frameworks/*` directories (plus empty `frameworks/`), remove the 7 retired catalog items, trim `diagnosing-bugs/SKILL.md` and `scaffold-architecture/SKILL.md` to `<= 120` lines, update `build-skill-index.mjs` (`HOT_NAMES` 8, `GROUPS` 31), regenerate `.agents/SKILLS.md` and `.agents/catalog.json`, and clean stale skill pointers in retained skills/agents.
- **REQ-PRUNE-002 (39-Skill Context Evals & Node Tests):**
  - *Derived from:* `BR-PRUNE-001`, `BR-PRUNE-002`
  - Update `.agents/evaluations/context-eval-scenarios.json` (`39` total, `8` hot, `31` cold, expanded `retiredSkills`), `.agents/scripts/eval-context.mjs`, `test-eval-context.mjs` (asserting `TRIM: 0` and `--fail-on-trim` exit `0`), `test-catalog.mjs`, and `test-derived-updates.mjs` (replacing retired `wizard` fixture path with retained `user-guide`).
- **REQ-PRUNE-003 (Python Regression & Preservation Tests):**
  - *Derived from:* `BR-PRUNE-001`, `BR-PRUNE-004`
  - Update `test-workflow.py` (`39/8/31` + expanded `RETIRED`), `test-distribution-cleanup.py`, `test-local-instructions.py` (`go-patterns` + `typescript-patterns`), and `test-update-integration.py` (verifying customized retired hot `command-user-guide` and retired cold skills survive two sequential updates).
- **REQ-PRUNE-004 (Governance, ADR 0010 & Active Docs Sync):**
  - *Derived from:* `BR-PRUNE-003`, `BR-PRUNE-004`
  - Write `.specify/features/lean-skill-pruning/*`, `adr/0010-lean-skill-pruning-for-frontier-ai.md`, `docs/features/lean-skill-pruning/README.md`, update `adr/README.md`, `docs/features/README.md`, `README.md`, `optional-stack-skills/README.md`, and `.agents/docs/{failure-modes,pipeline-detail,production-lifecycle,reading-map,skills-cheatsheet,workflow-step-by-step}.md`.

## 4. Acceptance criteria

- `build-skill-index.mjs --check` and `--catalog-check` pass with exactly **39 skills (`8 hot / 31 cold`)** and byte-identical catalogs.
- `eval-context.mjs --fail-on-trim` exits `0` with `39` total (`8` hot / `31` cold), `16/16` lanes, `15/15` routing, `0` retired skills, `TRIM = 0`, `REJECT = 0`.
- `diagnosing-bugs/SKILL.md` and `scaffold-architecture/SKILL.md` are each `<= 120` lines with intact core rules and valid relative links.
- `check-framework.mjs --root .`, `validate-agents.py --root . --strict`, `verify-fast.mjs --full`, and all Python/Node test suites pass, including two-update Zero Deletion preservation of retired hot/cold skills.
- Immutable accepted ADRs `0001..0009` and prior feature folders remain unmodified; zero `.pyc` droppings; zero Git writes.
