# 0013: Retire optional stack packs and add quota-safe session resume

Status: Accepted
Date: 2026-12-30
Supersedes: [0011: UAW Lean v2 architecture](0011-uaw-lean-v2-architecture.md) (inventory count `23 (8 hot / 15 cold)` -> `24 (9 hot / 15 cold)`, retiring `optional-stack-skills/` and `.agents/catalog.json`)

## Context

1. `optional-stack-skills/` carried 12 obsolete persona-based agents (`*-reviewer.md`, `*-build-resolver.md`) that conflicted with ADR 0011's 3 tool-boundary agents plus generic language style rules already internalized by frontier models. Maintaining the duplicated ~500-line `optional-stack-skills/catalog.json` and `.agents/catalog.json` mirror added recurring verification and onboarding overhead, while `codebase-design` pointed at 3 linter templates inside `optional-stack-skills/` that were never shipped to target projects.
2. When an AI session terminates abruptly due to quota exhaustion or errors, proactive LLM `handoff` skills cannot run because no model calls remain, and `/continue` only tracks roadmap-level stories rather than mid-task progress.

## Decision

1. **Retire `optional-stack-skills/` and `.agents/catalog.json`:** Move the 3 boundary-linter configs (`dependency-cruiser.config.cjs`, `.importlinter.ini`, `depguard.yaml`) into `.agents/skill-library/engineering/codebase-design/assets/`, remove `optional-stack-skills/`, `.agents/catalog.json`, `docs/architecture/LANGUAGE_PACK_SPEC.md`, and `test-catalog.mjs`, and drop catalog parity checks from `build-skill-index.mjs`, `check-framework.mjs`, and `verify-fast.mjs`.
2. **Preserve Zero Deletion for legacy packs & refocus `/skill-setup`:** Keep legacy `selectedPacks` reading and `unavailable` reporting in `update-state.py` / `update-engine.py` so existing upgraded workspaces never lose previously installed packs. Refocus `command-skill-setup` (`/skill-setup`) cleanly on project onboarding (`CONTEXT.md`, `adr/`, and Git tracking mode).
3. **Add zero-LLM auto-checkpoint & `/command-resume` (`/resume`):**
   - Add `.agents/scripts/hooks/checkpoint-recorder.js` on `PostToolUse` (file edits + shell commands) and `Stop` (including `ERROR` / `MAX_TOKEN_BUDGET_EXCEEDED`), recording a redacted, gitignored breadcrumb in `.agents/.cache/checkpoint.json` (and cleared automatically by `metrics.mjs end`).
   - Add deterministic recovery CLI `.agents/scripts/checkpoint.mjs` (`status`, `clear`) combining 5 read-only disk sources (`checkpoint.json`, `.specify/metrics/active.json`, `.specify/features/*/tasks.md`, latest `.agents/handoffs/*.md`, and `git status` / roadmap `[/]`), usable on every harness with or without hooks.
   - Add hot skill `.agents/skills/command-resume/SKILL.md` (`aliases: "/resume /continue-session"`), bringing core skills to `24 (9 hot / 15 cold)` within the `<= 12` hot-skill and `<= 600` frontmatter token budgets.

## Consequences

- UAW is now a focused, stack-agnostic workflow engine with zero duplicated catalog mirrors, and `codebase-design` ships self-contained boundary-linter assets.
- Users hitting sudden quota limits can open a new session and run `/resume` (or `/command-resume`) to get a deterministic 5-line recovery summary and immediately continue approved work.
- Existing target workspaces with legacy installed packs upgrade cleanly with all installed files preserved.
