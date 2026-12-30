# Baseline: retire-packs-and-add-resume

Status: SIGNED-OFF v1.0 (user approval in chat, 2026-12-30)

## Problem

1. `optional-stack-skills/` carries 12 obsolete persona-based agents conflicting with ADR 0011's 3 tool-boundary agents plus low-ROI generic language style sheets, while imposing a duplicated ~500-line `catalog.json` mirror tax across `build-skill-index.mjs`, `check-framework.mjs`, and `verify-fast.mjs`. Its 3 boundary-linter configs were referenced by `codebase-design` even though `optional-stack-skills/` is not shipped to target projects.
2. When an AI session hits sudden quota exhaustion or crashes mid-turn, `handoff` cannot run (no LLM quota left) and `/continue` only tracks roadmap-level stories rather than mid-task progress.

## Requirements

- REQ-1 Rescue the 3 boundary-linter configs (`dependency-cruiser.config.cjs`, `.importlinter.ini`, `depguard.yaml`) into `.agents/skill-library/engineering/codebase-design/assets/` and update `codebase-design/SKILL.md`.
- REQ-2 Remove `optional-stack-skills/`, `.agents/catalog.json`, `docs/architecture/LANGUAGE_PACK_SPEC.md`, `test-catalog.mjs`, and catalog parity plumbing while keeping Zero-Deletion compatibility for legacy `selectedPacks` in `update-engine.py` / `update-state.py`.
- REQ-3 Refocus `command-skill-setup` (`/skill-setup`) cleanly on project onboarding (`CONTEXT.md`, `adr/`, Git tracking mode).
- REQ-4 Add a zero-LLM automatic checkpoint hook (`checkpoint-recorder.js` on `PostToolUse` and `Stop`) writing `.agents/.cache/checkpoint.json` (gitignored, redacted, fail-open).
- REQ-5 Add deterministic 5-source recovery CLI `.agents/scripts/checkpoint.mjs` (`status [--json]`, `clear`).
- REQ-6 Add hot skill `.agents/skills/command-resume/SKILL.md` (alias `/resume`) with 5-line recovery summary and auto-resume when gates/tasks are already approved.
- REQ-7 Update skill inventory (`24: 9 hot / 15 cold`), evals, docs, ADR 0013, and Feature README.
- REQ-8 Pass all framework gates and full test suites (`verify-fast.mjs --full`).

## Assumptions

None open.
