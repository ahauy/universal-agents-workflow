#!/usr/bin/env node
/**
 * PreToolUse Hook - Unified `run_command` Guardrails Dispatcher
 *
 * Consolidates all PreToolUse command guardrails into a single Node process:
 * reads stdin JSON once, runs fast checks in order, short-circuits on the
 * first deny, and runs pre-push-test last. Fails open on unexpected errors.
 */

"use strict";

const { readStdinJson, outputJson, log } = require("../lib/utils");

const GUARDS = [
  { name: "block-no-verify", mod: require("./block-no-verify") },
  { name: "git-guardrails", mod: require("./git-guardrails") },
  { name: "package-install-guardian", mod: require("./package-install-guardian") },
  { name: "enforce-commit-convention", mod: require("./enforce-commit-convention") },
  { name: "prevent-direct-main-commit", mod: require("./prevent-direct-main-commit") },
  { name: "prisma-safety-guard", mod: require("./prisma-safety-guard") },
  { name: "pre-push-test", mod: require("./pre-push-test") },
];

function evaluate(input) {
  let finalResult = { decision: "allow" };

  for (const guard of GUARDS) {
    try {
      const result = guard.mod.evaluate(input);
      if (result && result.decision === "deny") {
        return result;
      }
      if (result && result.reason) {
        finalResult = result;
      }
    } catch (err) {
      log(`Guard ${guard.name} threw unexpected error: ${err.message}`);
    }
  }

  return finalResult;
}

async function main() {
  const input = await readStdinJson();
  outputJson(evaluate(input));
}

module.exports = { evaluate, GUARDS };

if (require.main === module) {
  main().catch((err) => {
    log(`Error in run-command-dispatcher: ${err.message}`);
    outputJson({ decision: "allow" });
  });
}
