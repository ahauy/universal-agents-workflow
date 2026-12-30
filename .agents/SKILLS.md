# Skill Catalog (mục lục)

> Read this file when you need to pick a skill — it is **not** injected into
> the system prompt. Then open exactly one `SKILL.md` from the path column.
> Never load the whole library.

| Tier | Location | Cost | Contents |
| --- | --- | --- | --- |
| Hot | `.agents/skills/` | name + description on every request | 11 entry points and slash commands |
| Cold | `.agents/skill-library/` | zero until read | 15 on-demand skills |

Regenerate with `node .agents/scripts/build-skill-index.mjs`; verify with `--check`.

## Pick fast (symptom → skill)

| Symptom | Skill |
| --- | --- |
| New request, unclear size or scope | `intake-classifier` |
| Run Phase 0 Gate 0 project inception to author docs/foundation/ suite before backlog sharding | `command-project-foundation` |
| Set up or audit CI/CD pipelines, containers, IaC, deployment gates, observability, and DevOps security | `command-devops` |
| Scope is vague, hidden design branches, or need async questionnaire | `grilling` |
| Full-lane elicitation, domain model, requirements.md, IEEE 29148 validation, Gate 1 handover | `domain-baseline` |
| Multi-session roadmap of decision tickets on an issue tracker | `wayfinder` |
| Technical spec.md, plan.md, tasks.md, Gate 2 consistency review, or greenfield scaffold | `technical-planning` |
| Design deep modules, clean seams, or wire polyglot boundary linters | `codebase-design` |
| Implement an approved Full feature across scoped vertical slices | `implementation-orchestrator` |
| Bug reproduced, root cause unknown | `diagnosing-bugs` |
| Resolve an in-progress git merge or rebase conflict hunk-by-hunk | `resolving-merge-conflicts` |
| Build or review marketing/product UI, motion physics, or a11y without AI slop | `design-taste` |
| Over-engineered diff / bloated repo | `ponytail-review` |
| Write architecture/feature docs, agent governance, or plain-language text user guides | `technical-documentation` |
| Verify lane completion, acceptance criteria, and zero Critical bugs before done | `verification-before-completion` |
| Compact active session state and decisions for a fresh agent window | `handoff` |
| Resume interrupted or quota-exhausted session work from auto-checkpoint | `command-resume` |
| Unsure which skill or phase applies | `skills-index` |

## Hot set — already in the system prompt (11)

| Skill | When | Path |
| --- | --- | --- |
| `command-continue-project` | Continue docs/backlog/ (or legacy PRODUCT_BACKLOG_ROADMAP.md) in Fast lane by default, escalating to Full on T1-T7;… | `.agents/skills/command-continue-project/SKILL.md` |
| `command-devops` | Set up DevOps CI/CD, containers, IaC, deploy gates, and observability for target projects. | `.agents/skills/command-devops/SKILL.md` |
| `command-generate-backlog` | Compile sharded docs/backlog/ (platform layers, epics/stories, layer tasks, MoSCoW, RICE, DAG) from Gate 0 foundation… | `.agents/skills/command-generate-backlog/SKILL.md` |
| `command-git-push` | Inspect changes, write Conventional Commits by layer, push the branch, and emit an English PR brief. | `.agents/skills/command-git-push/SKILL.md` |
| `command-project-foundation` | Run Phase 0 Gate 0 project inception via BA skills to author docs/foundation/01..05 (+ DESIGN.md & optional BRD/PRD… | `.agents/skills/command-project-foundation/SKILL.md` |
| `command-resume` | Resume interrupted or quota-exhausted work from the auto-checkpoint, active feature tasks, metrics, handoffs, and git… | `.agents/skills/command-resume/SKILL.md` |
| `command-skill-setup` | Inspect and onboard a project: detect stack, prepare CONTEXT.md and adr/ safely, and configure Git tracking mode. | `.agents/skills/command-skill-setup/SKILL.md` |
| `command-update` | Update the framework through the 3-Way Hash engine; protects project data and user-added skills (Zero Deletion Policy). | `.agents/skills/command-update/SKILL.md` |
| `intake-classifier` | BA checkpoint and lane selector: reuse confirmed evidence; Fast for bounded existing behavior, Full on risk or… | `.agents/skills/intake-classifier/SKILL.md` |
| `ponytail` | Laziest solution that works: YAGNI, stdlib before custom, native before deps, one line before fifty. | `.agents/skills/ponytail/SKILL.md` |
| `skills-index` | Skill catalog router. | `.agents/skills/skills-index/SKILL.md` |

## Intake & Business Analysis (3)

| Skill | When | Path |
| --- | --- | --- |
| `domain-baseline` | Full-lane Step 2 (Gate 1) workflow: runs 6-pillar elicitation via `grilling`, AS-IS/TO-BE/GAP domain modeling (RBAC,… | `.agents/skill-library/engineering/domain-baseline/SKILL.md` |
| `grilling` | The reusable interview primitive and async questionnaire builder. | `.agents/skill-library/productivity/grilling/SKILL.md` |
| `wayfinder` | Plan large, ambiguous efforts (exceeding a single session) as a shared map of decision tickets on an issue tracker… | `.agents/skill-library/engineering/wayfinder/SKILL.md` |

## Planning & Architecture (3)

| Skill | When | Path |
| --- | --- | --- |
| `technical-planning` | Full-lane Step 3 & 3.5 (Gate 2) workflow: designs technical `spec.md`, `plan.md`, and dependency-ordered `tasks.md`… | `.agents/skill-library/engineering/technical-planning/SKILL.md` |
| `codebase-design` | MANDATORY when designing or refactoring module boundaries, service interfaces, domain logic, custom hooks, shared… | `.agents/skill-library/engineering/codebase-design/SKILL.md` |
| `prototype` | Build a throwaway prototype to answer a design question before committing to the real implementation. | `.agents/skill-library/engineering/prototype/SKILL.md` |

## Implementation (3)

| Skill | When | Path |
| --- | --- | --- |
| `implementation-orchestrator` | Use once `domain-baseline` has signed off a feature's baseline (Gate 1) and `technical-planning` has approved `plan.md`… | `.agents/skill-library/engineering/implementation-orchestrator/SKILL.md` |
| `diagnosing-bugs` | MANDATORY when diagnosing, debugging, or troubleshooting hard bugs, regressions, flaky tests, data anomalies, or… | `.agents/skill-library/engineering/diagnosing-bugs/SKILL.md` |
| `resolving-merge-conflicts` | Work through an in-progress git merge or rebase conflict hunk-by-hunk, resolving by intent traced to each side's… | `.agents/skill-library/engineering/resolving-merge-conflicts/SKILL.md` |

## UI, Review & Docs (3)

| Skill | When | Path |
| --- | --- | --- |
| `design-taste` | Unified anti-slop UI design, motion physics, and visual review skill for both public/marketing surfaces and in-app… | `.agents/skill-library/engineering/design-taste/SKILL.md` |
| `technical-documentation` | MANDATORY when writing, updating, or reviewing technical documentation, architecture docs, feature READMEs, API… | `.agents/skill-library/engineering/technical-documentation/SKILL.md` |
| `verification-before-completion` | Verify completion against the selected Fast or Full lane, acceptance criteria, relevant automated checks and zero… | `.agents/skill-library/engineering/verification-before-completion/SKILL.md` |

## Minimal code (ponytail) (1)

| Skill | When | Path |
| --- | --- | --- |
| `ponytail-review` | Diff/repository complexity review or a debt ledger of deliberate ponytail shortcuts. | `.agents/skill-library/engineering/ponytail-review/SKILL.md` |

## Productivity & meta (2)

| Skill | When | Path |
| --- | --- | --- |
| `wait-what` | Use immediately when an explanation, architectural rationale, or decision does not land or feels confusing. | `.agents/skill-library/productivity/wait-what/SKILL.md` |
| `handoff` | Compact the current session context, in-flight work, decisions made, and immediate next actions into a structured… | `.agents/skill-library/productivity/handoff/SKILL.md` |

## How to use a cold skill

1. Find the row that matches the situation (or the symptom in *Pick fast*).
2. Read that one `SKILL.md` with the file-read tool.
3. Follow it. Do not read sibling skills unless it explicitly points at one.
4. A cold skill has no `skill` tool entry — the file read **is** the load.
