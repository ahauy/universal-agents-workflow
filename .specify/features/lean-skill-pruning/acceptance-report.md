# Lean skill pruning for frontier AI — Acceptance Report

Date: 2026-12-29
Status: DEV_COMPLETE — verification passed; independent Gate 3 Round 1 `APPROVE` with zero Critical/High/Medium/Low findings.

## Delivered (Option 2)

Reduced the UAW source inventory from `50 (9 hot / 41 cold)` to **39 core skills (`8 hot / 31 cold`)**, aligned optional catalog packs, and achieved **`KEEP=52 TRIM=0 REJECT=0`** under `eval-context.mjs --fail-on-trim` ([ADR 0010](../../../adr/0010-lean-skill-pruning-for-frontier-ai.md)):

1. **Retired core skills (11) & optional framework packs (5 dirs / 7 catalog items):**
   - **Hot retired (1):** `command-user-guide` (cold `user-guide` retained as the single text-only guide owner).
   - **Cold retired (10):** `git-workflow`, `docker-patterns`, `api-design`, `frontend-a11y`, `e2e-testing`, `postgres-patterns`, `gap-analysis`, `improve-codebase-architecture`, `wizard`, `retro`.
   - **Optional packs retired:** deleted `optional-stack-skills/frameworks/{liquid-glass-design,react-rules,frontend-patterns,prisma-patterns,nestjs-patterns}` (and empty `frameworks/`), and removed those 5 plus `postgres-patterns` and `docker-patterns` from `optional-stack-skills/catalog.json` (41 -> 34 items), synced to `.agents/catalog.json`.
   - Regenerated `.agents/SKILLS.md` (`8 hot / 31 cold`) via `build-skill-index.mjs` and surgically cleaned retired-skill pointers across retained skills, agents, and active docs.
2. **Retained oversized skill trimming (`TRIM = 0`):**
   - `.agents/skill-library/engineering/diagnosing-bugs/SKILL.md`: `436 -> 69` lines (preserving YAML frontmatter, credential redaction, 6-phase gated diagnosis loop, and `[HITL-LOOP.md](./HITL-LOOP.md)`).
   - `.agents/skill-library/engineering/scaffold-architecture/SKILL.md`: `321 -> 63` lines (preserving YAML frontmatter, Full-lane greenfield Gate 2/orchestrator boundaries, 3 blueprint links, `ADR-ARCH-001` template link, and `CONTEXT.md` map update).
3. **Evals, regression & Zero Deletion preservation:**
   - Updated `.agents/evaluations/context-eval-scenarios.json` (`39` total, `8` hot, `31` cold, 22 retired IDs), `eval-context.mjs`, `test-eval-context.mjs` (asserting `TRIM = 0` and `--fail-on-trim` exit `0`), `test-catalog.mjs`, `test-derived-updates.mjs` (`user-guide`), `test-workflow.py`, `test-distribution-cleanup.py`, `test-local-instructions.py` (`go-patterns`, `typescript-patterns`), and `test-update-integration.py` (proving customized retired hot `command-user-guide` and retired cold skills `api-design`, `wizard`, `retro` survive two sequential local updates).
4. **Governance & documentation:**
   - Recorded [ADR 0010](../../../adr/0010-lean-skill-pruning-for-frontier-ai.md) (superseding ADR 0007's inventory count only), updated `adr/README.md`, created and indexed [feature guide](../../../docs/features/lean-skill-pruning/README.md), and synchronized active docs (`README.md`, `optional-stack-skills/README.md`, `.agents/docs/*`) with zero edits to immutable `adr/0001..0009` or prior feature folders.

## Independent Verification Evidence (Gate 3)

All suites executed independently in read-only mode by `verifier` ([Round 1 review](implementation/review-round-1.md)):

| Suite / Check | Result | Exact Counts |
| --- | --- | --- |
| `node .agents/scripts/verify-fast.mjs --full` | PASS (exit 0) | 18/18 checks passed in 9.05s |
| `node .agents/scripts/eval-context.mjs --root . --fail-on-trim --json` | PASS (exit 0) | Contract VALID (`40k`/`250k`, `T1`–`T7`), lanes `16/16`, routing `15/15` (`0` retired), inventory `39` (`8 hot / 31 cold`), **`KEEP=52 TRIM=0 REJECT=0`**, hot ~323t, deferred cold ~3,215t (90.9%) |
| `python3 -B .agents/scripts/validate-agents.py --root . --strict` | PASS (exit 0) | 25 agent + 72 instruction files: 0 errors, 0 warnings |
| `node .agents/scripts/build-skill-index.mjs --check` & `--catalog-check` | PASS (exit 0) | 8 hot + 31 cold skills; 34 catalog items byte-identical |
| `node .agents/scripts/check-framework.mjs --root . --json` | PASS (exit 0) | 6/6 checks PASS, 0 violations |
| `python3 -B .agents/scripts/update-engine.py --doctor --json` | PASS (exit 0) | `healthy: true`, 0 secret leaks |
| `node --test` (4 `.mjs` suites) | PASS (exit 0) | 31/31 passed (`test-catalog`: 3, `test-derived-updates`: 12, `test-static-and-fast`: 10, `test-eval-context`: 6) |
| `node .agents/scripts/test/test-hooks.js` | PASS (exit 0) | 22/22 passed, 0 failed |
| Python `unittest` (8 `test-*.py` files via `python3 -B`) | PASS (exit 0) | 59 ran: 56 passed, 3 skipped (`pwsh` unavailable on macOS), 0 failed |
| Hygiene & immutability | PASS | 0 `.pyc`/`__pycache__`, `optional-stack-skills/frameworks/` absent, 0 edits to `adr/0001..0009` or prior `.specify/features/*` / `docs/features/*` |

## Review Verdict & Limits

- **Gate 3 Verdict:** Independent [Round 1](implementation/review-round-1.md) **`APPROVE`** — 0 Critical, 0 High, 0 Medium, 0 Low findings.
- **Limits:** Three PowerShell tests were skipped because `pwsh` is unavailable on the macOS host. Token ROI estimates (`chars / 4`) are deterministic text-size measurements, not billed-token guarantees. No Git commit, push, or deployment was performed.

[Feature guide](../../../docs/features/lean-skill-pruning/README.md) · [Independent review](implementation/review-round-1.md) · [ADR 0010](../../../adr/0010-lean-skill-pruning-for-frontier-ai.md)
