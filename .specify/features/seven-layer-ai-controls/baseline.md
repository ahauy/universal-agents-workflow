# Seven-layer AI engineering controls

Status: SIGNED-OFF v1.0
Date: 2026-12-29
Owner approval: Owner explicitly approved implementing all 3 zero-dependency 7-layer AI engineering control packages via `/swarm`.

## Baseline decisions

1. **Scope & 7-layer coverage:** Adopt deterministic, zero-dependency engineering controls across three packages:
   - **Package 1 (Layers 1, 2 & 6):** static schema/catalog/link/orphan/syntax gate (`check-framework.mjs`), single-process `PreToolUse` `run_command` hook dispatcher (`run-command-dispatcher.js`), parallel test runner (`verify-fast.mjs`), and GitHub Actions CI (`.github/workflows/verify.yml`).
   - **Package 2 (Layers 3, 4 & 5):** Design-by-Contract postconditions around `sync_tree()` (`update-state.py` / `update-engine.py`), exhaustive 3-Way Hash BFS & production-lifecycle predicate proofs, seeded property fuzzing, `install.ps1` ignore-block parity fix + installer differential checks (`test-invariants-and-doctor.py`), and redacted workspace diagnostics (`update-engine.py --doctor`).
   - **Package 3 (Layer 7):** deterministic offline Context ROI, redundancy (`KEEP / TRIM / REJECT`), and `AGENTS.md` T1–T7 lane + 50-skill routing evaluation suite (`eval-context.mjs`, `.agents/evaluations/context-eval-scenarios.json`).
2. **Non-negotiable boundaries:**
   - Skill count remains exactly **50 skills (9 hot in `.agents/skills/`, 41 cold in `.agents/skill-library/`)**. No new `SKILL.md` is created.
   - **ADR 0003 zero-runtime / zero-dependency distribution preserved:** Node.js built-ins and Python 3 stdlib only. No external npm/pip packages, no TLA+/Z3 external model checkers, no new MCP server or global client configuration writes.
   - **Updater Zero Deletion Policy & isolated packaging preserved:** pre-existing user files and protected paths remain intact; all new updater/doctor Python helpers stay inside `update-state.py` (no third `.py` module imported by `update-engine.py`).
   - **Zero autonomous Git:** no `git add`, `git commit`, `git push`, `git reset`, or `git checkout`.

## Dev Handover Brief

- **Signed-off inputs:** `requirements.md` (`BR-7L-001..004`, `REQ-7L-001..004`, `US-7L-001..003`), `spec.md`, `plan.md`, `tasks.md`, `context-pack.md`, and `adr/0009-seven-layer-ai-engineering-controls.md`.
- **Execution model:** 4 disjoint worker slices (`spec-docs`, `static-fast`, `invariants`, `eval-bench`) followed by independent read-only Tri-Pass QA review (`verifier`, Gate 3) and Phase 2 acceptance closure.
- **Verification target:** `node .agents/scripts/verify-fast.mjs --full`, `python3 .agents/scripts/validate-agents.py --root . --strict`, skill index/catalog checks, `--doctor --json`, and all Python/Node unit & integration suites pass with zero Critical/High findings and zero `.pyc` droppings.
