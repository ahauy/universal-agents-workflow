# UAW Lean v2 architecture

Status: SIGNED-OFF v1.0
Date: 2026-12-29
Owner approval: Owner explicitly approved Level 2 ("UAW Lean v2") architectural consolidation via `/swarm`.

## Baseline decisions

1. **6-pillar structural simplification (zero behavior loss on core Fast/Full gates):**
   - **Pillar ① (Drop redundant rules & stubs):** Remove `.agents/rules/common/` (eliminating duplication against `AGENTS.md`), `.agents/models/`, `.agents/scripts/detect-models.mjs`, `.agents/mcp_config.json`, `.agents/skills.json`, `.opencode/`, `.specify/workflows/`, `.specify/templates/{checklist,constitution}-template.md`, and `.DS_Store`.
   - **Pillar ② (13 persona agents -> 3 tool-boundary agents):** Consolidate `.agents/agents/` to `code-explorer.md` (read-only, `inheritMcp: false`), `slice-implementer.md` (end-to-end vertical slice TDD, build/compile resolution & E2E), and `code-reviewer.md` (read-only, `inheritMcp: false`, 4 Stopping Rules + Passes A/B/C + Pass D UI Anti-Slop/a11y/motion). Delete 11 redundant agent/config files.
   - **Pillar ③ (39 -> 23 core skills = `8 hot / 15 cold`):** Keep all 8 hot skills; consolidate 31 cold skills into 15 cohesive workflows: `domain-baseline`, `technical-planning` (with blueprint templates; remove `scaffold-architecture` from `catalog.json`, `34 -> 33`), `design-taste` (router + 3 concise references <= 4,500 tokens), `grilling` (+ async questionnaire), `codebase-design` (+ polyglot boundary linters), `technical-documentation` (+ text-only `user-guide-template.md`), plus retained `wayfinder`, `prototype`, `implementation-orchestrator`, `diagnosing-bugs`, `resolving-merge-conflicts`, `verification-before-completion`, `ponytail-review`, `handoff`, `wait-what`. Retire `setup-subagents`.
   - **Pillar ④ (11 -> 4 `.agents/docs/` + drop `docs/examples/`):** Retain only `pipeline-detail.md`, `production-lifecycle.md`, `smart-update-guide.md`, and `harness-compatibility.md` (folding in Token Budget & Hook Latency). Delete 7 overlapping docs and `docs/examples/`.
   - **Pillar ⑤ (Thin bootstrappers):** Centralize Git-mode ignore management (`configure_git_tracking`) and `UPGRADE_NOTICE.md` generation (`ensure_upgrade_notice`) inside `.agents/scripts/update-state.py` / `update-engine.py`, shrinking `install.sh` and `install.ps1` (UTF-8 no BOM) to ~85–110 lines each.
   - **Pillar ⑥ (Clean Greenfield quickstart & sync shims):** Update `README.md` Greenfield quickstart to `mkdir && git init && install.sh`; strip `capabilities.json` & deleted-doc references from `sync-harnesses.mjs` and root shims.
2. **Non-negotiable invariants:** Preserve `AGENTS.md` §2 `T1`–`T7` and `40k`/`250k` lane contracts, `eval-context.mjs --fail-on-trim` (`TRIM = 0`, `REJECT = 0`), updater Zero Deletion Policy across two updates, zero external dependencies, isolated `update-engine.py`+`update-state.py` packaging, immutable accepted ADRs `0001..0010` and historical feature folders, and zero autonomous Git commands.

## Dev Handover Brief

- **Signed-off inputs:** `requirements.md` (`BR-V2-001..005`, `REQ-V2-001..005`), `spec.md`, `plan.md`, `tasks.md`, `context-pack.md`, and `adr/0011-uaw-lean-v2-architecture.md`.
- **Execution:** 4 disjoint slices (`static-fast`, `invariants`, `eval-bench`, `spec-docs`) + independent Gate 3 `verifier` review.
