---
name: command-resume
description: "Resume interrupted or quota-exhausted work from the auto-checkpoint, active feature tasks, metrics, handoffs, and git state. Use when the user types /command-resume or /resume, or opens a new session to continue unfinished work."
metadata:
  invocation: user
  aliases: "/resume /continue-session"
---

# Command: Quota-Safe Session Resume (/command-resume)

Recovers unfinished work in a fresh session — even when the previous session
terminated abruptly due to quota exhaustion, rate limits, or crashes where no
LLM handoff could be written.

---

## Step 1 — Deterministic State Scan (1 command)

Run a single read-only command before reading any large spec or git diff:

```bash
node .agents/scripts/checkpoint.mjs status
```

This combines five on-disk sources without mutating workspace files:
1. `.agents/.cache/checkpoint.json` (zero-LLM `PostToolUse` / `Stop` breadcrumb)
2. `.specify/metrics/active.json` (active lane + story)
3. `.specify/features/<slug>/{baseline.md,plan.md,tasks.md,context-pack.md}`
4. Latest `.agents/handoffs/*.md` (if a proactive handoff exists)
5. `git status --porcelain`, Gate 0 foundation state (`docs/foundation/05-quality-and-gate0.md`), and in-progress `[/]`/`in_progress` items in sharded `docs/backlog/` (`docs/backlog/README.md` + active shard) or legacy `docs/PRODUCT_BACKLOG_ROADMAP.md`

---

## Step 2 — 5-Line Recovery Summary

Always report a compact 5-line checkpoint block before editing code:

- **Context / Branch:** `<branch>` (`<N>` dirty files) · Lane: `<Fast|Full|unknown>`
- **Previous Stop:** `<stopReason + lastCommand status>`
- **Completed:** `<done/total tasks or recently edited files>`
- **Immediate Next Step:** `<next unchecked task or failing verification step>`
- **Action:** `<Resuming now | Paused for Gate 0/1/2 or conflict>`

---

## Step 3 — Targeted Context Load & Execution

- **Resume immediately** when `UAW Resume Status: resume_now` and required gates are satisfied:
  - **Full lane:** read `.specify/features/<slug>/context-pack.md` (if present) or `plan.md` + `tasks.md` plus only the recently touched file(s), then execute `nextTask`.
  - **Fast lane / ad-hoc work:** inspect only the active `docs/backlog/` shard (if any) and `recentFiles` (re-running `lastCommand` first if it failed), then complete implementation → verification → self-check.
- **Pause and ask the user** only when:
  - `await_gate_0` (`docs/foundation/05-quality-and-gate0.md` is still in `DRAFT` — finish Gate 0 audit and obtain explicit user sign-off via `/command-project-foundation`),
  - `await_gate_1` or `await_gate_2` (`baseline.md` lacks `SIGNED-OFF` or `plan.md`/`tasks.md` is missing — see [AGENTS.md](../../../AGENTS.md) §0.2),
  - `resolve_conflicts` (merge/rebase conflict markers exist in git status),
  - `idle` (no unfinished checkpoint or active task found — suggest `/continue` for the next backlog item or `/command-project-foundation` on greenfield).

---

## Step 4 — Closeout

When the resumed work completes and passes verification:
- Run `node .agents/scripts/metrics.mjs end` (automatically clears `.agents/.cache/checkpoint.json`) or `node .agents/scripts/checkpoint.mjs clear`.
- Never run `git add`, `git commit`, or `git push` autonomously; wait for `/command-git-push`.
