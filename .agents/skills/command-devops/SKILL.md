---
name: command-devops
description: "Set up DevOps CI/CD, containers, IaC, deploy gates, and observability for target projects."
metadata:
  invocation: user
  aliases: "/devops /setup-devops /cicd"
---

# Command: Stack-Agnostic CI/CD & DevOps Setup (/devops)

Read [the DevOps protocol](references/devops-protocol.md) before changing files.
Reuse confirmed project evidence and ask only for missing material choices; never
invent providers, commands, targets, URLs, thresholds, or secret values.

Optional scope: `/devops [audit|ci|cd|containers|iac|observability|all]`. Default to
`audit`: discover and report gaps, then confirm which capabilities to materialize.

Generated configuration is config-only: never deploy, apply cloud changes, mutate
provider settings, create secrets, or write Git history. Production readiness and
deployment still follow [the production lifecycle](../../../.agents/docs/production-lifecycle.md).
Report created/updated files, configured vs `N/A` vs `BLOCKED` capabilities,
unresolved `ASM-` items, and verification results.
