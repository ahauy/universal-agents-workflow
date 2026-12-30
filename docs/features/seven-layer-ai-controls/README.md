# Seven-layer AI engineering controls

Status: Implemented across Packages 1–3; governance artifacts live in `.specify/features/seven-layer-ai-controls/`.
Last updated: 2026-12-29

UAW preserves 50 skills (`9 hot / 41 cold`), [ADR 0003](../../../adr/0003-download-only-distribution.md) download-only zero-dependency distribution, and existing Fast/Full lane gates. [ADR 0009](../../../adr/0009-seven-layer-ai-engineering-controls.md) adds seven layers of deterministic offline verification using only Node.js built-ins and Python 3 stdlib.

## Seven-layer map

| Layer | Control | Entry point |
| --- | --- | --- |
| 1 — Static contracts | `version.json`, catalog parity, hooks paths, relative Markdown links, orphan skills, zero-`.pyc` syntax | `node .agents/scripts/check-framework.mjs` |
| 2 — Fast command hooks | Single-process `PreToolUse` `run_command` dispatcher consolidating all 7 command guardrails | `.agents/scripts/hooks/run-command-dispatcher.js` |
| 3 — Property & differential | Seeded 40×3 updater fuzzing + `install.sh`/`install.ps1` ignore-block & mode parity | `python3 -B .agents/scripts/test/test-invariants-and-doctor.py` |
| 4 — Invariants & BFS proofs | Runtime `sync_tree()` postconditions (Zero Deletion, Protected SHA-256, `--yes` unowned protection) + exhaustive 3-Way Hash & lifecycle gate proofs | `.agents/scripts/update-state.py` / `update-engine.py` |
| 5 — Redacted diagnostics | Safe workspace health, drift, derived-state & tooling report with strict secret redaction | `python3 .agents/scripts/update-engine.py --doctor --json` |
| 6 — Fast loop & CI | Parallel verification runner (`--full` adds installer & integration suites) + GitHub Actions CI | `node .agents/scripts/verify-fast.mjs` |
| 7 — Context ROI & routing | `AGENTS.md` T1–T7 contract + 16 lane scenarios, 15 skill-routing scenarios, `KEEP / TRIM / REJECT` audit | `node .agents/scripts/eval-context.mjs` |

## Everyday verification commands

```bash
# Fast local loop (static gates + fast Python/Node suites in parallel)
node .agents/scripts/verify-fast.mjs

# Full verification battery (adds installer, update-integration, and derived-update suites)
node .agents/scripts/verify-fast.mjs --full

# Individual deterministic gates
node .agents/scripts/check-framework.mjs --root . --json
node .agents/scripts/eval-context.mjs --root . --json
python3 .agents/scripts/update-engine.py --doctor --json
python3 .agents/scripts/validate-agents.py --root . --strict
```

## Boundaries & interpretation

- **Zero external dependencies:** No npm packages, pip packages, or external TLA+/Z3 runtimes are required locally or in `.github/workflows/verify.yml`.
- **Standalone hook compatibility:** Each of the 7 `run_command` hooks retains direct CLI execution alongside `run-command-dispatcher.js`; `prisma-safety-guard.js` `PostToolUse` stays active for `schema.prisma` edits.
- **Redacted `--doctor`:** Never reads `.env*`, `*.pem`, `*.key`, or non-JSON user files, and scrubs token/key/credential patterns to `[REDACTED]`.
- **Token ROI estimates:** `eval-context.mjs` reports `chars / 4` text-size estimates consistent with [harness-compatibility.md](../../../.agents/docs/harness-compatibility.md#token-budget--hook-latency), not guaranteed provider billing savings.

## Governance artifacts

- [Baseline](../../../.specify/features/seven-layer-ai-controls/baseline.md)
- [Requirements](../../../.specify/features/seven-layer-ai-controls/requirements.md)
- [Technical specification](../../../.specify/features/seven-layer-ai-controls/spec.md)
- [Acceptance report](../../../.specify/features/seven-layer-ai-controls/acceptance-report.md)
- [Independent review](../../../.specify/features/seven-layer-ai-controls/implementation/review-round-1.md)
- [ADR 0009](../../../adr/0009-seven-layer-ai-engineering-controls.md)
