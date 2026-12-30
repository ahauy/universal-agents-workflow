# UAW Lean v2 — Acceptance Report

Date: 2026-12-29
Status: DEV_COMPLETE — verification passed; independent Gate 3 Round 1 `APPROVE` with zero Critical/High/Medium findings.

## Delivered (Level 2 Consolidation)

Executed all 6 pillars of [ADR 0011](../../../adr/0011-uaw-lean-v2-architecture.md) without external dependencies, breaking Fast/Full lane gates, or violating updater Zero Deletion guarantees:

1. **Pillar ① & ⑥ — Rules & Legacy Stub Cleanup:** Removed `.agents/rules/common/` (and empty `.agents/rules/`), `.agents/models/`, `.agents/scripts/detect-models.mjs`, `.agents/mcp_config.json`, `.agents/skills.json`, `.opencode/`, `.specify/workflows/`, `.specify/templates/{checklist,constitution}-template.md`, and `.DS_Store`. Updated `sync-harnesses.mjs` and root shims (`.cursorrules`, `.windsurfrules`, `.github/copilot-instructions.md`) to remove `capabilities.json`, `/setup-subagents`, `spec-validator`, and deleted-doc links.
2. **Pillar ② — Tool-Boundary Subagents (`13 -> 3`):** Consolidated `.agents/agents/` to `code-explorer.md` (read-only, `inheritMcp: false`), `slice-implementer.md` (vertical-slice TDD, build/compile resolution & E2E), and `code-reviewer.md` (read-only, `inheritMcp: false`, 4 Stopping Rules + Passes A/B/C + conditional Pass D UI Anti-Slop/4 UX states/WCAG AA/motion physics); removed 10 redundant persona agents and `openai.yaml`.
3. **Pillar ③ — Cohesive Core Skills (`39 -> 23`, `8 hot / 15 cold`):**
   - Consolidated 6 BA skills into `domain-baseline/SKILL.md` (`117L`), 5 planning/scaffold skills into `technical-planning/SKILL.md` (`83L` + 4 blueprint templates; removed `scaffold-architecture` from `catalog.json`, `34 -> 33` items), 4 UI/motion/review skills into `design-taste` (`62L` router + 3 concise references = `11,528` chars / `~2,882t <= 4,500t`), merged `to-questionnaire` into `grilling` (`58L`), `setup-deep-modules` into `codebase-design` (`65L`), and `user-guide` (+ text-only `user-guide-template.md`, zero `![`) into `technical-documentation` (`58L`). Retired `setup-subagents`.
   - Updated `build-skill-index.mjs` (`8 hot / 15 cold`, 15 `PICK_FAST` rows) and regenerated `.agents/SKILLS.md` and `.agents/catalog.json` (`33` items).
4. **Pillar ④ — 4 Lean Operational Docs & Clean Greenfield Quickstart:** Consolidated `.agents/docs/` (`11 -> 4`: `pipeline-detail.md`, `production-lifecycle.md`, `smart-update-guide.md`, `harness-compatibility.md` incorporating `## Token Budget & Hook Latency`), deleted `docs/examples/`, updated `AGENTS.md` (preserving §2 `T1`–`T7` and `40k`/`250k` budgets), `.agents/AGENTS.md`, `GEMINI.md`, `docs/architecture/LANGUAGE_PACK_SPEC.md`, `README.md` (clean `mkdir && git init && install.sh` Greenfield quickstart), `optional-stack-skills/README.md`, `adr/README.md`, and the 2 `#42`-authorized feature-guide links.
5. **Pillar ⑤ — Centralized Python Installer & Thin Bootstrappers:** Added `configure_git_tracking` (all 4 Git modes, `contained()` symlink guard, idempotent markers) and `ensure_upgrade_notice` to `.agents/scripts/update-state.py` (`470L`) wired into `update-engine.py` (`705L < 760L`, no third `.py` module); shrunk `install.sh` (`456L -> 109L`) and `install.ps1` (`330L -> 112L`, UTF-8 without BOM) with zero duplicated ignore/notice heredocs.

## Independent Verification Evidence (Gate 3)

All suites executed independently in read-only mode by `verifier` ([Round 1 review](implementation/review-round-1.md)):

| Suite / Check | Result | Exact Counts |
| --- | --- | --- |
| `node .agents/scripts/verify-fast.mjs --full` | PASS (exit 0) | 18/18 checks passed in 4.39s |
| `node .agents/scripts/eval-context.mjs --root . --fail-on-trim --json` | PASS (exit 0) | Contract VALID (`40k`/`250k`, `T1`–`T7`), lanes `16/16`, routing `15/15` (`0` retired), inventory `23` (`8 hot / 15 cold`), **`KEEP=26 TRIM=0 REJECT=0`**, `AGENTS.md` ~2,921t, `GEMINI.md` ~978t, hot ~323t, deferred cold ~1,461t (81.9%) |
| `python3 -B .agents/scripts/validate-agents.py --root . --strict` | PASS (exit 0) | 15 agent + 48 instruction files: 0 errors, 0 warnings |
| `node .agents/scripts/build-skill-index.mjs --check` & `--catalog-check` | PASS (exit 0) | 8 hot + 15 cold skills; 33 catalog items byte-identical |
| `node .agents/scripts/check-framework.mjs --root . --json` | PASS (exit 0) | 6/6 checks PASS, 0 violations (0 broken Markdown links) |
| `python3 -B .agents/scripts/update-engine.py --doctor --json` | PASS (exit 0) | `healthy: true`, 0 secret leaks |
| `node --test` (4 `.mjs` suites) | PASS (exit 0) | 31/31 passed (`test-catalog`: 3, `test-derived-updates`: 12, `test-static-and-fast`: 10, `test-eval-context`: 6) |
| `node .agents/scripts/test/test-hooks.js` | PASS (exit 0) | 22/22 passed, 0 failed |
| Python `unittest` (8 `test-*.py` files via `python3 -B`) | PASS (exit 0) | 59 ran: 56 passed, 3 skipped (`pwsh` unavailable on macOS), 0 failed |
| Structural & immutability invariants | PASS | `23` skills, `3` agents, `4` `.agents/docs/`, `install.sh` 109L & `install.ps1` 112L (no BOM), `design-taste` ~2,882t, 0 `.pyc`/`__pycache__`, 0 edits to `adr/0001..0010` or prior `.specify/features/*` |

## Review Verdict & Limits

- **Gate 3 Verdict:** Independent [Round 1](implementation/review-round-1.md) **`APPROVE`** — 0 Critical, 0 High, 0 Medium findings; 1 non-blocking LOW note (empty `.agents/rules/` dir) cleaned up in Phase 2 (`rmdir .agents/rules`).
- **Limits:** Three PowerShell tests were skipped because `pwsh` is unavailable on the macOS host. Token ROI estimates (`chars / 4`) are deterministic text-size measurements, not billed-token guarantees. No Git commit, push, or deployment was performed.

[Feature guide](../../../docs/features/uaw-lean-v2/README.md) · [Independent review](implementation/review-round-1.md) · [ADR 0011](../../../adr/0011-uaw-lean-v2-architecture.md)
