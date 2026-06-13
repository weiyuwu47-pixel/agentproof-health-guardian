import { verifyM1ProofArtifacts } from "../src/m1/proofFlow";

async function main(): Promise<void> {
  console.log("Verifying M1 AgentProof artifacts...\n");

  try {
    const result = await verifyM1ProofArtifacts();

    for (const check of result.checks) {
      console.log(`${check.name}: ${check.passed ? "passed" : "failed"}`);
      if (!check.passed) {
        console.log(`Reason: ${check.message}`);
      }
    }

    console.log(`\n${result.passed ? "M1 Verification Passed" : "M1 Verification Failed"}`);

    if (!result.passed) {
      process.exitCode = 1;
    }
  } catch (error) {
    console.error("M1 Verification Failed");
    console.error(error instanceof Error ? error.message : error);
    process.exitCode = 1;
  }
}

void main();
