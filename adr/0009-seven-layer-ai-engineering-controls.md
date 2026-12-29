# 0009: Seven-layer AI engineering controls

Status: Accepted
Date: 2026-12-29
Authority: owner approved implementing all three zero-dependency 7-layer AI engineering control packages.

## Decision

Adopt seven layers of deterministic, offline engineering controls across three packages using only Node.js built-ins and Python 3 stdlib, preserving the 50-skill (`9 hot / 41 cold`) ceiling and [ADR 0003](0003-download-only-distribution.md) download-only distribution:

1. **Static framework gate (Layer 1):** `.agents/scripts/check-framework.mjs` validates `version.json`, catalog parity and `source_path` targets, `.agents/hooks.json` paths, relative Markdown links across instruction/doc/ADR files, skill-index completeness against `.agents/SKILLS.md`, and zero-`.pyc` script syntax (`node --check`, Python `ast.parse`, `bash -n install.sh`).
2. **Consolidated command hook dispatcher (Layer 2):** `.agents/scripts/hooks/run-command-dispatcher.js` consolidates all seven `PreToolUse` `run_command` guardrails into one short-circuiting Node.js process (while preserving standalone CLI execution and fixing missing `fs`/`path` imports in `prisma-safety-guard.js`).
3. **Seeded property & differential installer verification (Layer 3):** Deterministic seeded fuzzing (`Random(20261229)`) over multi-update workspaces and differential parity checks across `install.sh`, `install.ps1` (fixing missing `.claude/settings.json` ignore lines), and `update-engine.py`.
4. **Runtime sync postconditions & finite state-space proofs (Layer 4):** Design-by-Contract postconditions (`snapshot_sync_contracts` / `verify_sync_contracts` in `update-state.py`) guard every `sync_tree()` call against file deletion, protected-file mutation, or unowned non-interactive overwrite; exhaustive single-step and multi-step BFS proofs verify 3-Way Hash transitions and `.agents/docs/production-lifecycle.md` gate predicates.
5. **Redacted diagnostics (Layer 5):** `update-engine.py --doctor [--json]` (implemented in `update-state.py`) reports workspace metadata, manifest drift, derived state, and tooling availability while never reading `.env*`/`*.pem`/`*.key` contents and redacting credential/token patterns to `[REDACTED]`.
6. **Parallel verification & zero-dep CI (Layer 6):** `.agents/scripts/verify-fast.mjs` runs static gates and fast unit tests in parallel (`--full` adds installer, integration, and derived-update suites), wired into `.github/workflows/verify.yml` on Node 22 + Python 3.12 with zero `npm install`.
7. **Deterministic Context ROI & routing benchmark (Layer 7):** `.agents/scripts/eval-context.mjs` and `.agents/evaluations/context-eval-scenarios.json` verify `AGENTS.md` §2 `T1`–`T7` contracts, 16 lane scenarios, 15 skill-routing scenarios (zero retired skills), and `KEEP / TRIM / REJECT` token-size (`chars / 4`) and overlap budgets.

## Consequences

- No external npm/pip dependencies, no TLA+/Z3 model-checker runtimes, no new MCP server, and no hot or cold `SKILL.md` additions are introduced.
- All new updater/doctor Python helpers remain inside `update-state.py` so isolated installer packaging (which copies only `update-engine.py` and `update-state.py`) continues working unchanged.
- `PreToolUse` `run_command` hook overhead drops from spawning six/seven separate Node.js processes per command to one process while maintaining identical guardrail semantics.
- Context token metrics use `chars / 4` as a deterministic text-size estimate rather than a billed-token guarantee, consistent with `.agents/docs/token-budget.md`.
- Static and contract gates catch link drift, orphan skills, installer divergence, updater regressions, and routing regressions offline and in GitHub Actions before merge.
