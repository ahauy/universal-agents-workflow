---
name: command-continue-project
description: "Continue docs/backlog/ (or legacy PRODUCT_BACKLOG_ROADMAP.md) in Fast lane by default, escalating to Full on T1-T7; unblocks [!] and builds the next layer/story. Use on /command-continue-project, /continue or /next."
metadata:
  invocation: user
  aliases: "/continue /next /auto-continue-project"
---

# Command: Continue Project Workflow (/command-continue-project)

Picks the next platform layer or story from the **sharded backlog** (`docs/backlog/README.md`, schema `2.0`, templates in [backlog README](../../../.specify/templates/backlog/README-template.md)) — or falls back to legacy `docs/PRODUCT_BACKLOG_ROADMAP.md` (schema `1.1`/`1.2`, [roadmap template](../../../.specify/templates/PRODUCT_BACKLOG_ROADMAP-template.md)) — and runs it in the **Fast lane** unless a hard trigger fires. Lane rules live in [AGENTS.md](../../../AGENTS.md) §2.

**Requires:** `docs/backlog/README.md` (`schema-version: "2.0"`) **or** legacy `docs/PRODUCT_BACKLOG_ROADMAP.md` (`1.1`/`1.2`). If neither exists, ask the user to run `/command-project-foundation` (greenfield) or `/command-generate-backlog`.

---

## Step 0 — Pre-flight (read-only)

Run `git status --short --branch`. **Do not** fetch, rebase, stash, or install anything (`AGENTS.md` §0.1 forbids autonomous git).

| Finding | Action |
| --- | --- |
| Dirty working tree | Report modified files and ask whether to continue on top or stop. |
| Branch diverged from remote | Report it; let the user choose rebase, merge, or ignore. |
| On `main`/`master` | Ask before creating `feat/<slug>`; never branch silently. |
| Lockfile or schema drift | Mention it; install only after user approval. |

---

## Step 1 — Discover & Scan the Backlog (Dual-Format)

Check `docs/backlog/README.md` first; fall back to `docs/PRODUCT_BACKLOG_ROADMAP.md` only when `docs/backlog/README.md` does not exist.

### Mode A — Sharded Backlog (`docs/backlog/README.md`, schema `2.0`)

1. Read `docs/backlog/README.md` (`< 150` lines) and keep its YAML `tech-stack` + `foundation-gate0` fields in context.
2. Pick the target from the Execution Queue, in strict order:
   - first `[/]` (in-progress item);
   - else the first `[ ]` item — **always select uncompleted prerequisite `00-platform-layers/L*.md` items before dependent `epics/EPIC-*/US-*.md` stories**;
   - skip `[~]` (deferred).
3. **Scoped Load Only**: open **ONLY** the selected shard (never load sibling epics or other stories) plus the specific sections of `docs/foundation/01..05` cited by `traces_to` (and root `DESIGN.md` only if the shard touches UI).
4. **Dependency Gate**: verify every `depends_on` entry is `[x]` / `status: done`; if any prerequisite is incomplete, refuse and name the blocking layer or story.
5. **Blocked Item (`[!]` / `status: blocked`)**: escalation trigger T5. Run a targeted interview (2–3 questions/batch), record confirmed answers in the shard, then continue in the **Full lane**. Never code while still `[!]`.
6. Extract: id, title, slug, effort, context-budget, `AC-1..N`, and applicable `Layer 1..5` tasks (or `L<N>-T<NN>` platform layer tasks).

### Mode B — Legacy Single-File Roadmap (`docs/PRODUCT_BACKLOG_ROADMAP.md`, schema `1.1`/`1.2`)

1. Read targeted sections of `docs/PRODUCT_BACKLOG_ROADMAP.md` and keep YAML `tech-stack` in context (do not write `00-tech-context.md` in Fast lane).
2. Pick first `[/]`, else first `[ ]` in the active sprint (skip `[~]`; unblock `[!]` via T5 interview before Full lane).
3. Enforce `Depends-on` `[x]` gate; extract US id, title, slug, effort, context-budget, AC, and backend/frontend tasks.

---

## Step 2 — BA Checkpoint & Lane Selection

Apply `AGENTS.md` §2 identically to sharded layers/stories and legacy stories. Reuse confirmed shard AC, `docs/foundation/*`, and code/test evidence; ask only unanswered material questions and record unknowns as `ASM-`. Never approve missing business assumptions just because an item is unblocked.

| Trigger | Full lane because |
| --- | --- |
| T1 — diff > 250 lines or > 8 files | too large for one context |
| T2 — breaking/structural schema change | migration risk |
| T3 — auth, RBAC, billing, PII | security review required |
| T4 — new entity, service, or public contract | design must be recorded |
| T5 — item marked `[!]` / `blocked` | unresolved decisions |
| T6 — user typed `/full` or requested audit-grade artifacts | explicit request |
| T7 — new or unresolved business behavior/rules/defaults | baseline decisions required |

Effort `S`/`M` never overrides T1–T7. Announce once:

```markdown
🎯 <ID> — <title>
⚡ Lane: Fast | Full (<trigger or "no trigger">)
📋 Effort: <S|M|L|XL> · Source: <docs/backlog/... | roadmap>
```

Record metrics: `node .agents/scripts/metrics.mjs start --lane <fast|full> --story <id>` (add `--trigger T#` when escalating).

---

## Step 3 — Fast Lane (Default)

One context. No subagents. No `.specify/features/` folder.

1. **Read before writing**: files named by the shard/story, matching tests, and `CONTEXT.md`.
2. **Plan in ≤ 5 lines** in chat: files, approach, tests to add, risk.
3. **Execute applicable Layer 1..5 tasks** (or `L<N>-T<NN>` platform tasks) in one context:
   - **Red**: write failing test / reproduce bug and run it.
   - **Green**: minimal implementation, then run focused tests.
   - **Verify**: run repo test/lint/typecheck for touched areas (report honestly if no runner exists).
4. **Self-check** before closing:
   - `[SECURITY]` injection, secrets, authz, unsafe deserialization
   - `[SPEC_FIDELITY]` every AC covered, zero invented business rules
   - `[RELIABILITY]` explicit error handling, async, null/undefined paths
5. **Close**:
   - **Sharded mode**: update the shard (`status: done` + checked tasks) **and** flip its queue entry in `docs/backlog/README.md` to `[x]`.
   - **Legacy mode**: mark `[x]` in `docs/PRODUCT_BACKLOG_ROADMAP.md`.
   - Run `node .agents/scripts/metrics.mjs end`. Commit only on `/command-git-push` or explicit user approval.

Write `test-plan.md` only if > 3 test cases are needed. Skip `baseline.md`, `00-intake.md`, `CHANGELOG.md`, and `context-pack.md`.

---

## Step 4 — Full Lane (Triggered or Requested)

Create `.specify/features/<slug>/` and execute the gated pipeline:

- **4a. Domain Baseline (Gate 1)**: Run `intake-classifier` → `domain-baseline` (inherits signed-off `docs/foundation/01..05` as macro baseline + shard AC; authors only the feature delta without re-asking settled rules). Stop for explicit `SIGNED-OFF v1.0` approval.
- **4b. Technical Plan (Gate 2)**: Run `technical-planning` (inherits `docs/foundation/03-architecture-and-contracts.md` & `04-ux-and-screens.md`; maps story Layer 1–5 tasks into `tasks.md`), run pre-Gate-2 consistency check, and write `context-pack.md`. Stop for Gate 2 approval (greenfield Step 3.5 scaffold runs only after Gate 2 if needed).
- **4c. Implementation**: `implementation-orchestrator` reuses the story's Layer 1–5 breakdown for `slice-plan.md` and dispatches independent cohesive slices (`Data+Logic+API` together, `UI` separately) to `slice-implementer` with TDD per slice.
- **4d. Review (Gate 3)**: `code-reviewer` Pass A + Pass B (+ Pass C if > 300 lines; Pass D if UI changed). Max 3 rounds; zero unresolved `Critical`.
- **4e. Docs (Gate 4)**: `technical-documentation` (`docs/features/<slug>/README.md` + index; ADR only if architecture changed; end-user guide only when requested/release-scoped).
- **4f. Close**: Run full test suite once; mark `[x]` / `status: done` in **both** the target shard and `docs/backlog/README.md` (or legacy roadmap); run `node .agents/scripts/metrics.mjs end --review-rounds <n>`. Commit only on `/command-git-push` or explicit approval.

---

## Delivery Boundary

Marking `[x]` means `DEV_COMPLETE` against item AC only — never a release or deployment claim. For selected releases, follow [production lifecycle](../../docs/production-lifecycle.md) separately; never create per-story release files.

## Output Format

```markdown
🎯 **Item:** <L#-slug | US-ID> — <title>
📌 **Source / Epic:** <00-platform-layers | EPIC-NN | sprint>
⚡ **Lane:** Fast | Full (<trigger>)
📋 **Effort / Budget:** <S|M|L|XL> · <fast ≤40k | full ≤250k>
🔗 **Dependency gate:** ✅ clear | 🚫 blocked by <ID>
📊 **Stage:** <read | red | green | verify | review | docs | done>
🚀 **Next action:** <one concrete step>
```

## Exit Checklist

- [ ] Dual-format discovery checked `docs/backlog/README.md` first; only target shard + matching `docs/foundation/*` sections loaded
- [ ] Prerequisite `00-platform-layers/L*.md` and `depends_on` verified `[x]` / `done` before dependent stories
- [ ] BA checkpoint & T1–T7 applied; lane announced with trigger (or "no trigger")
- [ ] Fast lane: one context, Layer 1..5 tasks verified, both shard & `docs/backlog/README.md` (or legacy roadmap) updated to `[x]`
- [ ] Full lane: Gate 1 and Gate 2 approved before code; Gate 3 zero Critical; Gate 4 indexed
- [ ] Roadmap checkbox updated
- [ ] No git mutation beyond what the user approved
