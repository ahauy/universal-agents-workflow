# Technical Specification — Lean Skill Pruning

## 1. Inventory & Catalog Contract

- **Source skill tree:** 8 hot skills under `.agents/skills/` (`command-continue-project`, `command-generate-backlog`, `command-git-push`, `command-skill-setup`, `command-update`, `intake-classifier`, `ponytail`, `skills-index`) and 31 cold skills under `.agents/skill-library/`.
- **Removed core directories (11):** `.agents/skills/engineering/command-user-guide`, `.agents/skill-library/engineering/{git-workflow,docker-patterns,api-design,frontend-a11y,e2e-testing,postgres-patterns,gap-analysis,improve-codebase-architecture,wizard}`, `.agents/skill-library/productivity/retro`.
- **Removed optional framework directories (5 + empty parent):** `optional-stack-skills/frameworks/{liquid-glass-design,react-rules,frontend-patterns,prisma-patterns,nestjs-patterns}` and `optional-stack-skills/frameworks/`.
- **Removed catalog IDs (7):** `liquid-glass-design`, `react-rules`, `frontend-patterns`, `prisma-patterns`, `nestjs-patterns`, `postgres-patterns`, `docker-patterns` from `optional-stack-skills/catalog.json`, synced to `.agents/catalog.json` via `node .agents/scripts/build-skill-index.mjs --catalog-write`.
- **Index generation:** `.agents/scripts/build-skill-index.mjs` removes retired entries from `HOT_NAMES` and `GROUPS` and regenerates `.agents/SKILLS.md`.

## 2. Retained Skill Trimming & Reference Hygiene

- `.agents/skill-library/engineering/diagnosing-bugs/SKILL.md` (`<= 120` lines): retains YAML frontmatter, credential-redaction rule, 6-Phase Gated Diagnosis loop, and `[HITL-LOOP.md](./HITL-LOOP.md)` link.
- `.agents/skill-library/engineering/scaffold-architecture/SKILL.md` (`<= 120` lines): retains YAML frontmatter, Full-lane greenfield-only gate, 3 blueprint links (`./templates/{c4-layered.md,hexagonal.md,feature-based.md}`), `adr/ADR-ARCH-001` template link (`./templates/adr-arch-001-template.md`), and `CONTEXT.md` map update.
- Retained skills (`command-git-push`, `skills-index`, `domain-modeling`, `elicitation-interview`, etc.) and agents (`backend-developer`, `e2e-runner`, `frontend-developer`) drop stale pointers to retired skills.

## 3. Evaluation, Test & Doc Synchronization

- `.agents/evaluations/context-eval-scenarios.json` updates `budgets` (`expectedTotalSkills: 39`, `expectedHotSkills: 8`, `expectedColdSkills: 31`) and expands `retiredSkills` with all 16 retired IDs. `test-eval-context.mjs` asserts `TRIM === 0` and `--fail-on-trim` exit `0`.
- `test-catalog.mjs`, `test-derived-updates.mjs` (using retained `user-guide` cold skill), `test-workflow.py`, `test-distribution-cleanup.py`, `test-local-instructions.py` (`go-patterns`, `typescript-patterns`), and `test-update-integration.py` (preserving customized retired hot `command-user-guide` and cold skills across two sequential updates) enforce the contract.
- Active docs (`README.md`, `optional-stack-skills/README.md`, `adr/README.md`, `docs/features/README.md`, `.agents/docs/*`) reflect `39 (8 hot / 31 cold)` with zero broken links while leaving immutable ADRs `0001..0009` and historical feature folders intact.
