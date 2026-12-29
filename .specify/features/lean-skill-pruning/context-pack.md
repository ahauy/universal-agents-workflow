# Context Pack — Lean Skill Pruning

- **Feature:** `lean-skill-pruning` | **Lane:** Full | **Baseline:** `SIGNED-OFF v1.0` | **Plan/Tasks:** `APPROVED`
- **Target inventory:** **39 core skills (`8 hot / 31 cold`)**, zero `optional-stack-skills/frameworks/` packs, `TRIM = 0` & `REJECT = 0` under `eval-context.mjs --fail-on-trim`.
- **Invariants:** Zero Deletion Policy preserved for pre-existing customer installs (including customized retired hot/cold skills); immutable ADRs `0001..0009` and historical feature folders untouched; zero external dependencies; zero `.pyc` droppings; zero autonomous Git.

## Requirements

- `BR-PRUNE-001` / `REQ-PRUNE-001`: Retire 11 core skills (1 hot `command-user-guide`, 10 cold `git-workflow`, `docker-patterns`, `api-design`, `frontend-a11y`, `e2e-testing`, `postgres-patterns`, `gap-analysis`, `improve-codebase-architecture`, `wizard`, `retro`), 5 framework packs + 7 catalog items, trim `diagnosing-bugs` & `scaffold-architecture` to `<= 120` lines, regenerate `SKILLS.md`/`catalog.json`, clean retained skill/agent refs (`static-fast`).
- `BR-PRUNE-002` / `REQ-PRUNE-002`: Update 39-skill eval scenarios, `eval-context.mjs`, `test-eval-context.mjs` (`TRIM = 0`, `--fail-on-trim`), `test-catalog.mjs`, `test-derived-updates.mjs` (`user-guide`) (`eval-bench`).
- `BR-PRUNE-004` / `REQ-PRUNE-003`: Update `test-workflow.py`, `test-distribution-cleanup.py`, `test-local-instructions.py`, `test-update-integration.py` (two-update preservation of retired hot/cold skills) (`invariants`).
- `BR-PRUNE-003` / `REQ-PRUNE-004`: ADR 0010, `adr/README.md`, feature README, active docs sync (`spec-docs`).
