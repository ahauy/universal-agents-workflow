---
invocation: model
name: diagnosing-bugs
description: >
  MANDATORY when diagnosing, debugging, or troubleshooting hard bugs, regressions, flaky tests,
  data anomalies, or performance issues. Enforces a 6-phase gated diagnosis discipline (Feedback Loop ->
  Reproduce/Minimise -> Hypothesise -> Instrument -> Fix/Regression Test -> Cleanup) to prevent
  unfalsifiable theorizing and unverified fixes.
metadata:
  origin: mattpocock/skills (adapted)
---

# Diagnosing Bugs

Disciplined 6-phase gated methodology for non-trivial bugs, regressions, flaky tests, and performance issues. Skipping phases is prohibited unless explicitly justified.

## Redaction & Credential Hygiene

Redact every secret before outputting logs, traces, or payloads:
- Replace API keys, bearer tokens, passwords, and private keys with `<REDACTED>`.
- Read credentials from environment variables (`.env.test`), never hardcode them in repro scripts.
- Quote only the lines carrying diagnostic signal from HAR traces, network captures, or DB dumps.

## 6-Phase Gated Diagnosis

### Phase 1: Build a Feedback Loop
Build the fastest isolated pass/fail harness that turns **RED** on the exact user symptom before theorizing:
1. Unit / integration test at the closest module seam (target `< 3s`).
2. In-memory HTTP / service test or DB query trace.
3. Headless browser script, captured trace replay, or minimal throwaway harness.
4. Property/fuzz loop (100+ runs or `Promise.all` concurrency) for flaky/race bugs until repro rate `> 80%`.
5. Bisection (`git bisect run`) or differential baseline vs target check.
6. Interactive human-in-the-loop script only when 2FA/OAuth/visual checks are unavoidable — see [HITL-LOOP.md](./HITL-LOOP.md).

If no automated loop can be built, stop and request prerequisites (redacted trace, snapshot, or probe approval).
**Gate**: red-capable, deterministic, fast, single-command runnable.

### Phase 2: Reproduce & Minimise
Capture the initial RED output, verify it matches the reported symptom, then strip unrelated inputs, middleware, and dependencies one by one:
- Removing an element turns it GREEN → **load-bearing** (keep).
- Removing an element keeps it RED → **noise** (discard).
**Gate**: removing any remaining input eliminates the failure.

### Phase 3: Falsifiable Hypotheses
Formulate **3–5 ranked hypotheses** before editing code or adding probes:
- `Hypothesis N`: proposed root cause.
- `Prediction`: if true, probe/action `X` yields observable effect `Y`, while action `Z` changes/eliminates it.
Present the ranked list to the user (proceed in rank order if async).
**Gate**: 3–5 ranked hypotheses with falsifiable predictions.

### Phase 4: Instrument
Test one hypothesis at a time:
- Prefer debugger/breakpoint inspection or targeted boundary logs tagged `[DEBUG-xxxx]`; never dump whole objects globally.
- Change one variable at a time and re-run the Phase 1 loop.
- For performance bugs, measure before and after with profilers (`--cpu-prof`, `EXPLAIN (ANALYZE, BUFFERS)`), never ad-hoc logs.
**Gate**: concrete probe evidence confirms exactly one hypothesis.

### Phase 5: Fix & Regression Test at the Correct Seam
1. Convert the minimal repro into a permanent regression test at the real boundary seam (never mock away the buggy component).
2. Confirm regression test is **RED** before the fix.
3. Apply the targeted fix and confirm both the regression test and original Phase 1 loop turn **GREEN**.
4. Run the full relevant test suite to verify zero collateral regressions.
**Gate**: red-before/green-after regression test + green suite.

### Phase 6: Cleanup
- Re-run the original Phase 1 scenario after cleanup.
- Remove every `[DEBUG-` probe (`git grep '\[DEBUG-'` must be empty).
- Delete throwaway repro scripts not intended as permanent tests.
- Summarize confirmed root cause and fix in the final report.
