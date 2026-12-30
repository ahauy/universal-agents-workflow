# Baseline: agent-skills-standard

Status: SIGNED-OFF v1.0 (user approval in chat, 2026-12-29)

## Problem

- `/git-push` and every project skill were not discovered by Antigravity: hot skills sat two levels deep
  (`.agents/skills/engineering/<name>/`) and the `.agents/skills.json` that registered that path was removed.
- Write-side security hooks matched legacy tool names (`write_to_file`, `replace_file_content`) and legacy
  argument names, so they never ran on `write_file` / `edit_file`.
- `verify-fast` failed on the runtime `.agents/.cache` directory.

## Requirements

- REQ-1 Hot skills live flat at `.agents/skills/<name>/SKILL.md`.
- REQ-2 Hot frontmatter uses only agentskills.io keys; framework fields live under `metadata`.
- REQ-3 Slash aliases route through `description`; wrapper generation still emits aliases.
- REQ-4 Hooks work with `write_file` / `edit_file`, legacy Antigravity tools and Claude Code.
- REQ-5 `check-framework` gains `skill-discovery` and `hook-matchers` checks.
- REQ-6 Updater prunes unmodified legacy nested hot copies and keeps customized ones.
- REQ-7 All checks and tests green.
- REQ-8 Docs, catalog and ADR 0012 match reality.

## Assumptions

None open.
