# DevOps / CI-CD Setup Checklist

> Use with `/command-devops` and [the DevOps protocol](../../../.agents/skills/command-devops/references/devops-protocol.md).
> Replace placeholders from confirmed project evidence. Keep unknowns as `ASM-`/`BLOCKED`.
> Generated configuration is not `RELEASE_READY` or `PRODUCTION_VERIFIED` evidence;
> follow [the production lifecycle](../../../.agents/docs/production-lifecycle.md)
> for selected releases and [the operations template](../operations-template.md).

## 1. Evidence and decisions

- Repository/remote and confirmed CI provider: `<existing provider or owner decision>`
- Confirmed languages/runtimes/package managers from manifests/lockfiles: `<evidence>`
- Confirmed build, lint/typecheck, and test commands: `<commands and working directories>`
- Deployment targets/environments and owners: `<confirmed targets or N/A reason>`
- Deployment authorization and protected environment reviewers: `<owner/mechanism>`
- Secret references and auth method (prefer OIDC where supported): `<names/references only>`
- Existing CI/CD, container, IaC, and observability configs reused: `<paths or none>`
- Material unknowns/blockers: `<ASM- ids / BLOCKED reasons or none with evidence>`

## 2. CI

- [ ] Pull request and default-branch triggers configured.
- [ ] Confirmed install/build/lint/typecheck/test commands run with lockfile discipline.
- [ ] Least-privilege token permissions and concurrency cancellation configured.
- [ ] Dependency caching/matrix only where confirmed; no secret values in logs or config.
- [ ] Branch protection/required status checks documented for the owner (not auto-applied).

## 3. Continuous delivery / release

- [ ] Deployment is manual or protected-environment gated, never push-to-production.
- [ ] Immutable candidate identity and environment/config revision recorded.
- [ ] Preparedness/readiness checks and explicit production authorization gate the write.
- [ ] Confirmed deploy procedure, post-deploy smoke/health/log checks, and recovery path documented.
- [ ] Provider environment protection, secrets, and reviewer settings listed as owner actions.

## 4. Containers (conditional)

- [ ] Applicability confirmed, or marked `N/A` with reason.
- [ ] `Dockerfile` uses pinned base image tags/digests, reproducible build, non-root runtime.
- [ ] `.dockerignore` excludes VCS, local env/secrets, caches, and build artifacts.
- [ ] Local `docker-compose.yml` is dev-only, uses non-secret values, and has confirmed services.
- [ ] No secrets baked into image layers; healthcheck/port/start command confirmed.

## 5. Infrastructure as Code (conditional)

- [ ] Applicability/tool confirmed (reuse existing Terraform/OpenTofu/Pulumi/CloudFormation/Bicep/CDK/Ansible/etc.), or `N/A`.
- [ ] Remote state backend and locking configured; state/secrets never committed.
- [ ] Environment separation and least-privilege credentials confirmed.
- [ ] Plan/diff review and approval precede apply; rollback/destroy safety documented.

## 6. Observability

- [ ] Health/readiness endpoint(s) confirmed and documented, or `BLOCKED`.
- [ ] Structured logs include correlation/request IDs and redact secrets/PII.
- [ ] Metrics/traces/dashboards/alerts map to confirmed SLOs and ownership, or `N/A`/`BLOCKED`.
- [ ] Alert owner, escalation route, and runbook links recorded in `docs/OPERATIONS.md`.

## 7. Security and supply chain (conditional on confirmed provider)

- [ ] Least-privilege workflow permissions; OIDC preferred over long-lived cloud keys.
- [ ] Dependency/secret scanning and required review documented for the owner if supported.
- [ ] No secret values in templates, workflow logs, docs, or command history.
- [ ] Third-party actions/images pinned to reviewed versions/digests where confirmed.

## 8. Verification and handoff

- [ ] Generated YAML/config syntax checked with locally available validators only; no tool installs.
- [ ] No deployment, cloud apply, provider account mutation, branch-protection mutation, or Git writes run.
- [ ] Owner actions reported: environment protection/secrets, required checks, first CI run.
- [ ] Created/updated files, configured vs `N/A` vs `BLOCKED` capabilities, and unverified items reported.
