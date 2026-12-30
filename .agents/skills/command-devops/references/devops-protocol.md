# DevOps / CI-CD Protocol

Read only the sections needed for the requested scope. This command configures a
target project; it never runs live deployments or provider mutations.

## 1. Safety and preservation

- Do not run `git add`, `git commit`, `git push`, deploy/apply commands, cloud
  resource changes, branch-protection API mutations, or secret creation.
- Never print or write secret values. Use names/references only (environment
  secrets, vault/OIDC references, variables).
- Inspect existing config before writing. Preserve custom instructions, accepted
  decisions, and user-owned files. Do not silently overwrite an existing workflow,
  Dockerfile, compose, IaC, or operations document; show the proposed diff/patch for
  material changes and ask before replacing content.
- Use existing project tooling and templates; do not install packages/tools or add
  new runtime dependencies without explicit approval.
- Generated config is not proof of `RELEASE_READY` or `PRODUCTION_VERIFIED`.
  Follow [the production lifecycle](../../../../.agents/docs/production-lifecycle.md)
  for selected releases. Explicit authorization is still required before any
  production write.

## 2. Discover confirmed evidence

Inspect only what exists; never infer a stack without a marker:

| Area | Evidence to inspect |
| --- | --- |
| Stack/build | manifests and lockfiles (`package.json`/lock, `pyproject.toml`, `go.mod`, `Cargo.toml`, Maven/Gradle, Flutter/Swift, etc.) |
| Existing CI | `.github/workflows/`, `.gitlab-ci.yml`, `azure-pipelines.yml`, `Jenkinsfile`, `.circleci/`, `bitbucket-pipelines.yml`, etc. |
| Containers | `Dockerfile`, `.dockerignore`, compose files, container docs/scripts |
| IaC | Terraform/OpenTofu, Pulumi, CloudFormation, Bicep, CDK, Ansible, Helm/K8s manifests |
| Observability | logging/metrics/tracing libraries, health endpoints, dashboards/alerts, NFR docs |
| Operations | `docs/OPERATIONS.md`, `docs/foundation/03-architecture-and-contracts.md`, `docs/releases/`, runbooks |
| Delivery context | Git remote/provider, branches, deployment targets hints, `CONTEXT.md`/ADRs |

Record confirmed commands from existing scripts/config or owner statements; mark
unconfirmed items `ASM-DEV-###` / `BLOCKED` instead of guessing.

## 3. Decide missing material choices

Reuse answered questions and existing config. Ask only what blocks the requested
capability, in 2–3 focused questions:

- CI provider when none exists and remote does not establish one. Prefer GitHub
  Actions only when a GitHub remote is confirmed; otherwise ask.
- Deployment target(s), environments, promotion/approval path, and responsible owner.
- Deployment/verification/recovery commands, or explicit `BLOCKED`.
- Whether containers, IaC, observability, and supply-chain checks are applicable or
  `N/A` with reason.
- Secret/auth mechanism references (prefer OIDC/short-lived credentials when
  confirmed), never values.
- Branch-protection/required-check owner and configuration expectations.

If the owner cannot answer, stop that capability as `BLOCKED`; do not invent a
provider, URL, threshold, command, or default.

## 4. Materialize only the confirmed capabilities

Use templates from [devops templates](../../../../.specify/templates/devops/).

| Capability | Confirmed trigger | Typical target | Template / rule |
| --- | --- | --- | --- |
| CI | Always for code changes unless owner scopes it out | `.github/workflows/ci.yml`, `.gitlab-ci.yml`, or existing provider equivalent | [GitHub CI](../../../../.specify/templates/devops/github-actions-ci.yml) / [GitLab CI](../../../../.specify/templates/devops/gitlab-ci.yml). Confirmed install/build/lint/typecheck/test commands, least-privilege permissions, caching, concurrency. Replace fail-closed placeholders only with confirmed commands. |
| CD / release | Confirmed target and deployment procedure | `.github/workflows/deploy.yml` or existing provider equivalent | [GitHub deploy](../../../../.specify/templates/devops/github-actions-deploy.yml). Manual/protected environment only, immutable candidate, preflight readiness/authorization, confirmed deploy, post-deploy smoke/health verification, documented recovery. Never auto-deploy production on push. |
| Containers | Confirmed containerized runtime/build | `Dockerfile`, `.dockerignore`, local `docker-compose.yml` | [Dockerfile](../../../../.specify/templates/devops/Dockerfile), [.dockerignore](../../../../.specify/templates/devops/.dockerignore), [compose](../../../../.specify/templates/devops/docker-compose.yml). Pin images, non-root runtime, no secrets in layers, local compose only. |
| IaC | Existing tool or owner-confirmed adoption | Existing IaC tree or confirmed new path | [Checklist](../../../../.specify/templates/devops/devops-checklist.md). Reuse existing tool; remote state + locking, environment separation, plan/apply approval, no committed state/secrets. Do not invent provider-specific infrastructure. |
| Observability | Confirmed runtime/stack | Code/docs/config for health, logs, metrics, traces, alerts | Checklist + confirmed stack conventions. Health/readiness endpoint, structured masked logs with correlation IDs, metrics/traces/alerts/SLO ownership; no invented endpoints or thresholds. |
| Security / release | Confirmed provider capabilities | Workflow permissions, scanning config, owner checklist | Least privilege; OIDC when available; secret/dependency scanning only when supported/confirmed; branch-protection/required-check checklist for the owner. Do not mutate provider settings. |
| Operations docs | Project has deployment/operational scope | `docs/OPERATIONS.md` | Create from [operations template](../../../../.specify/templates/operations-template.md) only if absent; otherwise update only confirmed affected sections preserving custom content. Do not create a release record without a selected version. |

For providers other than GitHub/GitLab, extend the existing config or generate an
equivalent using the provider's confirmed syntax/commands. Do not fabricate default
provider behavior.

## 5. Verify and report

- Run only locally available, non-mutating checks (for example syntax validation of
  generated YAML/JSON or existing project linters). If a validator is absent, report
  the file as unverified instead of installing tools.
- Re-read changed files to confirm placeholders are explicit, no secret values or
  tokens were introduced, and existing custom content is preserved.
- Never run deployment, cloud apply, provider API mutations, or Git writes.
- Report:
  1. Created/updated files and why.
  2. Confirmed decisions and evidence reused.
  3. Capabilities configured vs `N/A` (with reason) vs `BLOCKED`/`ASM-DEV-###`.
  4. Owner actions still required (environment reviewers/secrets, branch protection,
     first CI run, selected-release readiness/deployment authorization).
  5. Verification performed and anything unverified.
