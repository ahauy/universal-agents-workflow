# Agent Skills Standard & Active Write Hooks

## Summary

Aligns UAW hot skills with the open Agent Skills specification (`agentskills.io`) and restores write-side lifecycle hook enforcement for current Antigravity tool schemas (`write_file`, `edit_file`).

## Key Changes

- **Flat hot skills:** Moved all 8 hot skills from `.agents/skills/engineering/<name>/` to `.agents/skills/<name>/SKILL.md` so Antigravity, Codex CLI, and Gemini CLI discover them natively without `.agents/skills.json`.
- **Standard frontmatter:** Hot `SKILL.md` files use only open-standard top-level keys (`name`, `description`, `license`, `compatibility`, `metadata`, `allowed-tools`). Framework metadata (`invocation`, `aliases`) moved under `metadata:`; descriptions include slash-alias routing phrases (`/git-push`, `/push`, `/ship`, etc.).
- **Safe legacy cleanup:** `node .agents/scripts/build-skill-index.mjs --prune` removes hash-verified unmodified legacy `.agents/skills/<group>/<name>/` duplicates (and empty parent folders) while preserving customized trees under Zero Deletion.
- **Active write hooks:** `.agents/hooks.json`, `.agents/scripts/lib/utils.js`, `config-protection.js`, and `post-edit-quality-check.js` now support `write_file` (`Path`, `Content`) and `edit_file` (`Path`, `Replacement`, `Edits[].Replacement`) alongside legacy Antigravity and Claude Code fields.
- **Regression gates:** `.agents/scripts/check-framework.mjs` enforces `skill-discovery` and `hook-matchers`.

## References

- [ADR 0012](../../../adr/0012-agent-skills-standard-flat-layout.md)
- [Harness compatibility](../../../.agents/docs/harness-compatibility.md)
- [Skill catalog](../../../.agents/SKILLS.md)
