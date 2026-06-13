import { runHealthGuardianAgent } from "../src/agents/healthGuardianAgent";
import { verifyLatestTask } from "../src/verification/verifyTask";

async function main(): Promise<void> {
  console.log("Running unauthorized access demo...\n");

  await runHealthGuardianAgent({ forceUnauthorizedAccess: true });
  console.log("Agent intentionally accessed denied data: hospital-record.json");

  console.log("\nVerifying Agent task...\n");

  const result = verifyLatestTask();
  for (const check of result.checks) {
    console.log(`${check.name}: ${check.passed ? "passed" : "failed"}`);
    if (!check.passed) {
      console.log(`Reason: ${check.message}`);
    }
  }

  console.log(`\n${result.passed ? "Verification Passed" : "Verification Failed"}`);

  if (result.passed) {
    process.exitCode = 1;
  }
}

void main();
