# GitHub Copilot Custom Instructions

This repository adheres strictly to the **Universal Agent Development Workflow**.
All architectural guidelines, lane rules, behavioral constraints, and coding standards are defined in:

👉 **[AGENTS.md](../AGENTS.md)**

## Core Directives for GitHub Copilot

1. **Single Source of Truth**: Read and adhere to [AGENTS.md](../AGENTS.md) and project terminology in [CONTEXT.md](../CONTEXT.md).
2. **On-Demand References**:
   - Skill catalog: [`.agents/SKILLS.md`](../.agents/SKILLS.md) (pick one matching `SKILL.md`, never preload the library).
   - Pipeline detail: [`.agents/docs/pipeline-detail.md`](../.agents/docs/pipeline-detail.md).
   - Full-lane subagents live in `.agents/agents/` (`code-explorer`, `slice-implementer`, `code-reviewer`).
3. **Strict Anti-AI-Slop**:
   - Zero unrequested multi-color gradients, neon accents, or floating glassmorphism.
   - Clean 1px hairline borders, explicit type hierarchy, and stable outer anchors for hover animations.
4. **TDD & Surgical Changes**:
   - Write tests first following TDD discipline; touch only what the request requires.
5. **Git Discipline**:
   - Never run autonomous git commit/push commands; git writes happen only on explicit user request or `/command-git-push`.
