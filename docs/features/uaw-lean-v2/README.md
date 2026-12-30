# UAW Lean v2 architecture

Status: Implemented under Level 2 consolidation; governance artifacts live in `.specify/features/uaw-lean-v2/`.
Last updated: 2026-12-29

[ADR 0011](../../../adr/0011-uaw-lean-v2-architecture.md) streamlines Universal Agents Workflow around real tool boundaries, phase-cohesive skills, four operational reference docs, and thin installer bootstrappers while preserving all Fast/Full lane gates, zero-dependency distribution, and Zero Deletion guarantees.

## Architecture summary

| Surface | Before (ADR 0010) | After (ADR 0011 — UAW Lean v2) |
| --- | --- | --- |
| Core skills | `39` (`8 hot / 31 cold`) | **`23` (`8 hot / 15 cold`)** |
| Core subagents | `13` persona files + `openai.yaml` | **`3` tool-boundary agents** (`code-explorer`, `slice-implementer`, `code-reviewer`) |
| Optional catalog | `34` items | **`33` items** (`scaffold-architecture` folded into `technical-planning`) |
| Internal `.agents/docs/` | `11` docs + `docs/examples/` | **`4` docs** (`pipeline-detail`, `production-lifecycle`, `smart-update-guide`, `harness-compatibility`) |
| Rules & legacy stubs | `.agents/rules/common/`, `.agents/models/`, `.opencode/`, `.specify/workflows/` | Removed (single-source `AGENTS.md`, `model: inherit`, on-demand harness sync) |
| Installers | `456L` `install.sh` / `330L` `install.ps1` with duplicated blocks | **`< 120L` thin bootstrappers** delegating Git-mode tracking & `UPGRADE_NOTICE.md` to `update-state.py` / `update-engine.py` |

## Verification commands

```bash
node .agents/scripts/build-skill-index.mjs --check
node .agents/scripts/build-skill-index.mjs --catalog-check
node .agents/scripts/eval-context.mjs --root . --fail-on-trim
node .agents/scripts/check-framework.mjs --root .
node .agents/scripts/verify-fast.mjs --full
python3 -B .agents/scripts/validate-agents.py --root . --strict
```

## Preservation

Existing target workspaces retain previously installed or customized retired skills and agents across sequential local updates under the 3-Way Hash Zero Deletion Policy. Accepted ADRs `0001..0010` and historical feature folders remain immutable.

## Governance artifacts

- [Baseline](../../../.specify/features/uaw-lean-v2/baseline.md)
- [Requirements](../../../.specify/features/uaw-lean-v2/requirements.md)
- [Technical specification](../../../.specify/features/uaw-lean-v2/spec.md)
- [Acceptance report](../../../.specify/features/uaw-lean-v2/acceptance-report.md)
- [Independent review](../../../.specify/features/uaw-lean-v2/implementation/review-round-1.md)
- [ADR 0011](../../../adr/0011-uaw-lean-v2-architecture.md)
- [Skill catalog](../../../.agents/SKILLS.md)
