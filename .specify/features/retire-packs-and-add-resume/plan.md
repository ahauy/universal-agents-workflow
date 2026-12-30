# Plan: retire-packs-and-add-resume

1. Rescue 3 boundary-linter configs into `codebase-design/assets/`, delete `optional-stack-skills/`, `.agents/catalog.json`, `LANGUAGE_PACK_SPEC.md`, `test-catalog.mjs`, and clean catalog plumbing while keeping Zero Deletion for legacy `selectedPacks`.
2. Refocus `command-skill-setup` (`/skill-setup`) on project onboarding (`CONTEXT.md`, `adr/`, Git tracking mode).
3. Add zero-LLM `checkpoint-recorder.js` (`PostToolUse` + `Stop`), update `hooks.json`, `install-hooks.js`, `metrics.mjs`, and `session-context-init.js`.
4. Add deterministic 5-source recovery CLI `.agents/scripts/checkpoint.mjs` (`status`, `clear`).
5. Add hot skill `.agents/skills/command-resume/SKILL.md` (`aliases: "/resume /continue-session"`) and cross-reference in `handoff/SKILL.md`.
6. Update `context-eval-scenarios.json` (`24: 9 hot / 15 cold`, `ROUTE-16`), regenerate `SKILLS.md`, update docs, write ADR 0013 & feature README.
7. Update existing tests, add `test-checkpoint.mjs` + `checkpoint-recorder.js` hook tests, and verify with `check-framework.mjs`, `build-skill-index.mjs --check`, `eval-context.mjs --fail-on-trim`, `verify-fast.mjs --full`, and `sync-harnesses.mjs --dry-run`.
