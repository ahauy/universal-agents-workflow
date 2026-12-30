---
name: grilling
invocation: model
description: >
  The reusable interview primitive and async questionnaire builder. Ask detailed,
  branch-following questions about a plan, design, decision, or domain until every
  branch is resolved or explicitly accepted as an assumption, or turn an open
  decision for another stakeholder into a structured Markdown questionnaire.
metadata:
  origin: mattpocock/skills (adapted)
  plane: data
---

# Grilling — Reusable Interview Primitive & Async Questionnaire

## Purpose

Prevent misalignment before writing specs, ADRs, or code. `grilling` is the shared interview loop invoked by `domain-baseline`, `wayfinder`, and `intake-classifier`, plus an **Async Questionnaire Mode** when a decision must be answered by another person.

## Interactive Interview Protocol

1. **Frame.** Restate the request in one sentence so the user can correct misunderstandings immediately.
2. **Branch.** Map the decision tree: which sub-questions MUST be answered before producing an artifact without guessing?
3. **Ask in batches of 2–3.** Cover one pillar at a time (business value, RBAC, states/transitions, rules/formulas, workflows/edge cases, data/privacy/observability, UX/NFRs).
4. **Never assume silently.** Every unresolved branch must either stay an open question or be recorded as an explicit `ASM-<feature>-NN` assumption (marked unconfirmed until approved).
5. **Close the loop.** When every branch is answered or explicitly accepted, output a compact decision summary for sign-off and sync new canonical terms to `CONTEXT.md` inline.

## Async Questionnaire Mode

Use when the blocker is owned by someone outside this session (e.g., product owner, security lead, client). **Grill the SEND (recipient, decision, deadline, return format), not the subject** — never pre-write or bias the recipient's answers.

```markdown
# Questionnaire: <decision title>
- **Recipient:** <role> | **Deadline:** <date> | **Return format:** <table / free-form / meeting>

## Context
<2–5 sentences: what is being decided, what is already confirmed, what is open>

## Questions
1. <Q1>
   - Why it matters: <impact>
   - Good answer looks like: <granularity example, not a leading opinion>
   - Answer: …

## Constraints / Non-goals
<scope fences>

## Traceability
- Feeds: `CONTEXT.md` / `adr/` / `.specify/features/<slug>/`
```

When answers return, record confirmed decisions, `ASM-` resolutions, and canonical terminology into `CONTEXT.md` and any related ADR.

## Boundaries

- Never invent business rules, defaults, or edge cases.
- Do not proceed to code, spec, or ADR before the decision summary is confirmed.
- Record durable architectural trade-offs in `adr/` when they take more than one sentence to justify.
