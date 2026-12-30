# Retire Stack Packs & Add Quota-Safe Resume

## Summary

Retires the duplicated `optional-stack-skills/` pack catalog while keeping boundary-linter configs self-contained inside `codebase-design/assets/`, and introduces `/command-resume` (`/resume`) backed by a zero-LLM auto-checkpoint hook and deterministic 5-source recovery CLI.

## Key Changes

- **Self-contained boundary linters:** Moved `dependency-cruiser.config.cjs`, `.importlinter.ini`, and `depguard.yaml` into `.agents/skill-library/engineering/codebase-design/assets/`.
- **Catalog retirement with Zero Deletion:** Removed `optional-stack-skills/`, `.agents/catalog.json`, `docs/architecture/LANGUAGE_PACK_SPEC.md`, `test-catalog.mjs`, and catalog-mirror checks; legacy `selectedPacks` in upgraded workspaces remain untouched on disk and are reported as `unavailable` upstream.
- **Lean `/skill-setup`:** Refocused `command-skill-setup` on stack inspection, safe `CONTEXT.md` + `adr/` preparation, and Git tracking mode (`Team` / `Local-only` / `Stealth` / `Hybrid`).
- **Quota-safe `/command-resume` (`/resume`):** Added `.agents/scripts/hooks/checkpoint-recorder.js` (`PostToolUse` + `Stop`), `.agents/scripts/checkpoint.mjs` (`status`, `clear`), startup hint in `session-context-init.js`, auto-clear on `metrics.mjs end`, and hot skill `.agents/skills/command-resume/SKILL.md` (`24` skills: `9 hot / 15 cold`).

## References

- [ADR 0013](../../../adr/0013-retire-stack-packs-and-quota-safe-resume.md)
- [Harness compatibility](../../../.agents/docs/harness-compatibility.md)
- [Smart update guide](../../../.agents/docs/smart-update-guide.md)
- [Skill catalog](../../../.agents/SKILLS.md)
