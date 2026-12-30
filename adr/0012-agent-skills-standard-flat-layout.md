# 0012: Agent Skills standard flat hot layout and active write-hook schema

Status: Accepted
Date: 2026-12-29
Amends: [0011: UAW Lean v2 architecture](0011-uaw-lean-v2-architecture.md) (resolves the hot-skill discovery regression after item 3 removed `.agents/skills.json`, without editing accepted ADR 0011)

## Context

1. Antigravity, Codex CLI, Gemini CLI, and Claude Code follow the open Agent Skills discovery rule: scan `.agents/skills/<name>/SKILL.md` exactly one level deep. Placing hot skills under `.agents/skills/engineering/<name>/SKILL.md` previously relied on `.agents/skills.json`; once ADR 0011 removed `.agents/skills.json`, zero project skills were discovered.
2. `.agents/hooks.json` write-side matchers (`write_to_file|replace_file_content|multi_replace_file_content`) and argument extractors (`TargetFile`, `CodeContent`, `ReplacementChunks`) targeted legacy Antigravity tool schemas. Current Antigravity tools (`write_file{Path, Content}` and `edit_file{Path, Target, Replacement, Edits}`) bypassed `secret-leak-blocker`, `config-protection`, `auto-format-on-edit`, `post-edit-quality-check`, and `prisma-safety-guard`.

## Decision

1. **Flat hot skill layout:** Move all 8 hot skills to `.agents/skills/<name>/SKILL.md`. Keep cold skills under `.agents/skill-library/<group>/<name>/SKILL.md` so they remain intentionally undiscovered until read via `.agents/SKILLS.md`.
2. **Open Agent Skills frontmatter:** Restrict hot skill top-level YAML keys to `{name, description, license, compatibility, metadata, allowed-tools}`. Place framework-specific `invocation` and `aliases` inside `metadata:`, and include slash aliases in `description` so native harnesses without alias directories route `/git-push`, `/push`, `/ship`, etc. reliably.
3. **Backward-compatible tooling & safe legacy prune:** Update `sync-harnesses.mjs`, `build-skill-index.mjs`, and `eval-context.mjs` for flat hot discovery while keeping legacy `triggers:` parsing. Add hash-verified pruning of unmodified legacy `.agents/skills/<group>/<name>/` copies in `build-skill-index.mjs --prune` (preserving locally modified copies per the Zero Deletion Policy) and fail `--check` when leftovers exist.
4. **Current + legacy hook schema support:** Support `write_file` and `edit_file` (`Path`, `AbsolutePath`, `Content`, `Replacement`, `Edits[].Replacement`) alongside legacy Antigravity and Claude Code fields across `lib/utils.js`, hook scripts, and `.agents/hooks.json`.
5. **Prevent recurrence via static gates:** Add `skill-discovery` and `hook-matchers` checks to `.agents/scripts/check-framework.mjs`.

## Consequences

- Antigravity, Codex CLI, and Gemini CLI discover all 8 hot skills natively without any harness-specific index file; Claude Code, Cursor, Windsurf, Copilot, and Gemini CLI still receive alias wrappers from `sync-harnesses.mjs`.
- Write-side security and quality hooks actively enforce guardrails on current Antigravity tools as well as legacy and Claude Code tool schemas.
- Existing target workspaces upgrading via `update-engine.py` automatically prune unmodified legacy `.agents/skills/engineering/*` duplicates while keeping customized trees untouched.
