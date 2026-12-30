# Context Pack — UAW Lean v2

- **Feature:** `uaw-lean-v2` | **Lane:** Full | **Baseline:** `SIGNED-OFF v1.0` | **Plan/Tasks:** `APPROVED`
- **Target shape:** **23 core skills (`8 hot / 15 cold`)**, **3 tool-boundary subagents** (`code-explorer`, `slice-implementer`, `code-reviewer`), **4 `.agents/docs/`** (`pipeline-detail`, `production-lifecycle`, `smart-update-guide`, `harness-compatibility`), **33 catalog items**, thin `< 120L` `install.sh`/`install.ps1` (UTF-8 no BOM), `TRIM = 0` & `REJECT = 0`.
- **Invariants:** `AGENTS.md` §2 `T1`–`T7` & `40k`/`250k` budgets preserved; Zero Deletion Policy preserved across 2 sequential updates; no third `.py` updater module; immutable `adr/0001..0010` & prior feature folders untouched; zero external deps; zero `.pyc`; zero autonomous Git.

## Requirements & Ownership

- `REQ-V2-001` (`static-fast`): remove rules/models/stubs/`.opencode`/workflows; `13 -> 3` agents; `31 -> 15` cold skills (`domain-baseline`, `technical-planning`, `design-taste`, merged `grilling`/`codebase-design`/`technical-documentation`); `34 -> 33` catalog; regenerate `SKILLS.md` & `catalog.json`; update `sync-harnesses.mjs` & root shims.
- `REQ-V2-002` (`invariants`): `configure_git_tracking` & `ensure_upgrade_notice` in `update-state.py`/`update-engine.py`; thin `install.sh`/`install.ps1`; update Python suites.
- `REQ-V2-003` (`eval-bench`): 23-skill evals (`TRIM = 0`, `--fail-on-trim`), absent `.agents/rules/common` handling, Node test suites.
- `REQ-V2-004` (`spec-docs`): 4 `.agents/docs/`, remove `docs/examples/`, sync `AGENTS.md`/`.agents/AGENTS.md`/`GEMINI.md`/`README.md`/`LANGUAGE_PACK_SPEC.md`, ADR 0011, feature docs.
