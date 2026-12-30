# Technical Specification — UAW Lean v2

## 1. Agents & Skills Layout

- **3 Tool-Boundary Subagents (`.agents/agents/`):**
  - `code-explorer.md` (`Read, Grep, Glob, Bash`, `model: inherit`, `inheritMcp: false`)
  - `slice-implementer.md` (`Read, Write, Edit, Bash, Grep, Glob`, `model: inherit`)
  - `code-reviewer.md` (`Read, Grep, Glob, Bash`, `model: inherit`, `inheritMcp: false`; 4 Stopping Rules + Passes A, B, C, and D for UI)
- **23 Core Skills (`8 hot / 15 cold`):**
  - **Hot (8):** `command-continue-project`, `command-generate-backlog`, `command-git-push`, `command-skill-setup`, `command-update`, `intake-classifier`, `ponytail`, `skills-index`.
  - **Cold (15):** `domain-baseline` (`<= 210L`), `technical-planning` (`<= 140L`, + `templates/{adr-arch-001-template,c4-layered,feature-based,hexagonal}.md`), `grilling` (`<= 110L`, + async questionnaire), `wayfinder`, `codebase-design` (`<= 210L`, + polyglot boundary linters), `prototype`, `implementation-orchestrator`, `diagnosing-bugs`, `resolving-merge-conflicts`, `design-taste` (`<= 110L` + `references/{frontend-marketing,product-app,motion-and-review}.md`, total `<= 4,500` tokens), `technical-documentation` (`<= 150L` + text-only `templates/user-guide-template.md`), `verification-before-completion`, `ponytail-review`, `handoff`, `wait-what`.
- **Catalog:** `optional-stack-skills/catalog.json` removes `scaffold-architecture` (`34 -> 33` items), mirrored to `.agents/catalog.json`.

## 2. Installer & Updater Centralization

- `.agents/scripts/update-state.py` adds `configure_git_tracking(target_dir, git_mode)` (supporting `team`, `local`, `stealth` with `.git/info/exclude` or `.gitignore` fallback, `hybrid`; guarded by `contained()` and idempotent on `"Universal Agents Workflow"` marker) and `ensure_upgrade_notice(target_dir)` (writes `UPGRADE_NOTICE.md` only if missing, guarded by `contained()`).
- `.agents/scripts/update-engine.py` (`cmd_sync`) invokes both helpers when `installer_paths=True` after saving `workflow-source.json`. No third `.py` module imported; `update-engine.py` remains `< 800` lines.
- `install.sh` (`~90–110L`) and `install.ps1` (`~85–105L`, UTF-8 no BOM) become thin bootstrappers delegating sync/update to `update-engine.py`.

## 3. Core Contracts, Docs & Verification

- `.agents/docs/` retains 4 files: `pipeline-detail.md`, `production-lifecycle.md`, `smart-update-guide.md`, `harness-compatibility.md` (incorporating Token Budget & Hook Latency). `docs/examples/`, `.agents/rules/common/`, `.agents/models/`, `detect-models.mjs`, `.agents/mcp_config.json`, `.agents/skills.json`, `.opencode/`, `.specify/workflows/`, and legacy checklist/constitution templates are removed.
- `AGENTS.md`, `.agents/AGENTS.md`, `GEMINI.md`, `README.md`, `docs/architecture/LANGUAGE_PACK_SPEC.md`, `sync-harnesses.mjs`, root shims, `eval-context.mjs`, and all Node/Python suites align to the 23-skill / 3-agent / 4-doc contract.
