import { verifyLatestTask } from "../src/verification/verifyTask";

console.log("Verifying Agent task...\n");

const result = verifyLatestTask();

for (const check of result.checks) {
  console.log(`${check.name}: ${check.passed ? "passed" : "failed"}`);
  if (!check.passed) {
    console.log(`Reason: ${check.message}`);
  }
}

console.log(`\n${result.passed ? "Verification Passed" : "Verification Failed"}`);

if (!result.passed) {
  process.exitCode = 1;
}
