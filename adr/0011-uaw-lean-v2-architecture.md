# 0011: UAW Lean v2 architecture

Status: Accepted
Date: 2026-12-29
Supersedes: [0010: Lean skill pruning for frontier AI](0010-lean-skill-pruning-for-frontier-ai.md) (core inventory count `39 (8 hot / 31 cold)` -> `23 (8 hot / 15 cold)`)
Authority: owner approved Level 2 ("UAW Lean v2") structural consolidation.

## Decision

Consolidate Universal Agents Workflow around real tool boundaries, phase-cohesive cold skills, minimal operational documentation, and centralized Python installer mechanics while keeping all Fast/Full gates and zero-dependency guarantees unchanged:

1. **Core skills (`39 -> 23`, `8 hot / 15 cold`):** Retain all 8 hot skills; consolidate 31 cold skills into 15 workflows: `domain-baseline` (merging Gate 1 elicitation, modeling, risk scan, requirements, IEEE 29148 validation, and handover), `technical-planning` (merging `spec.md`, `plan.md`, `tasks.md`, consistency review, and greenfield blueprint scaffold; removing `scaffold-architecture` from `catalog.json`, `34 -> 33`), `design-taste` (router + 3 concise references <= 4,500 tokens replacing 4 UI/motion/review skills), `grilling` (+ async questionnaire), `codebase-design` (+ polyglot boundary linters), `technical-documentation` (+ text-only `user-guide-template.md`), and the 9 retained specialized cold skills. Retire `setup-subagents`.
2. **Tool-boundary subagents (`13 -> 3`):** Replace 13 persona-based subagents and `openai.yaml` with 3 tool-permissioned agents: `code-explorer.md` (read-only, `inheritMcp: false`), `slice-implementer.md` (read/write end-to-end vertical slices including build resolution and E2E), and `code-reviewer.md` (read-only, `inheritMcp: false`, 4 Stopping Rules + Passes A/B/C + Pass D UI review).
3. **Single-source rules & legacy stub removal:** Delete `.agents/rules/common/` (eliminating duplication with `AGENTS.md`), `.agents/models/`, `.agents/scripts/detect-models.mjs`, `.agents/mcp_config.json`, `.agents/skills.json`, `.opencode/`, `.specify/workflows/`, and legacy checklist/constitution templates.
4. **Operational documentation (`11 -> 4`):** Retain only `.agents/docs/{pipeline-detail,production-lifecycle,smart-update-guide,harness-compatibility}.md` (merging Token Budget & Hook Latency into `harness-compatibility.md`) and remove `docs/examples/`. Update `README.md` Greenfield quickstart to `mkdir && git init && install.sh`.
5. **Centralized Python installer & thin bootstrappers:** Move Git-mode ignore configuration (`configure_git_tracking`) and `UPGRADE_NOTICE.md` generation (`ensure_upgrade_notice`) into `.agents/scripts/update-state.py` invoked by `update-engine.py --sync --installer-paths`, shrinking `install.sh` and `install.ps1` (UTF-8 without BOM) to thin `< 120`-line bootstrappers with zero duplicated ignore/notice heredocs.

## Consequences

- Maintenance surface shrinks sharply across skills (`23`), agents (`3`), internal docs (`4`), and installers (`< 120L` each) while preserving `AGENTS.md` §2 `T1`–`T7` / `40k` / `250k` lane rules and `eval-context.mjs --fail-on-trim` (`TRIM = 0`, `REJECT = 0`).
- All updater/installer helpers remain inside `update-state.py` + `update-engine.py` (no third `.py` module, zero external dependencies).
- Existing target workspaces keep all previously installed or customized retired skills and agents across sequential updates under the unchanged Zero Deletion Policy.
- Accepted ADRs `0001..0010` and historical feature folders remain immutable; only ADR 0010's inventory count is superseded.
