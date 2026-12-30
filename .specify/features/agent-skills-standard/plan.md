# Plan: agent-skills-standard

1. Flatten the 8 hot skills; rewrite frontmatter to the Agent Skills standard (`metadata.aliases`).
2. Update `sync-harnesses.mjs`, `build-skill-index.mjs`, `eval-context.mjs` for the flat layout (legacy parsers kept).
3. Add legacy nested-copy prune to `build-skill-index.mjs --prune`; `--check` fails on leftovers.
4. Add `skill-discovery` and `hook-matchers` to `check-framework.mjs`.
5. Fix hook arg extraction (`Path`, `Content`, `Edits[]`) and `hooks.json` matchers.
6. Update catalog, README, harness docs, tests; add ADR 0012.
7. Verify: check-framework, build-skill-index --check, eval-context, verify-fast, sync dry-run, hook smoke.

Zero autonomous git: files are moved with plain `mv`; the user commits through `/command-git-push`.
