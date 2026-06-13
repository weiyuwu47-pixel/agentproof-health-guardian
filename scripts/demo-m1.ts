import { runM1ProofDemo } from "../src/m1/proofFlow";

async function main(): Promise<void> {
  console.log("M1 AgentProof Health Guardian Demo");

  try {
    const metadata = await runM1ProofDemo();

    console.log(`Mode: ${metadata.mode}`);
    console.log(`Raw Health Snapshot Hash: ${metadata.rawHealthSnapshotHash}`);
    console.log(`Permission Policy Hash: ${metadata.permissionPolicyHash}`);
    console.log(`Public Summary Hash: ${metadata.publicSummaryHash}`);
    console.log(`Agent Action Log Hash: ${metadata.agentActionLogHash}`);
    console.log(`0G Storage Root: ${metadata.storageRoot}`);
    console.log(`0G Chain Proof Tx: ${metadata.chainProofTxHash}`);
    console.log("Proof Metadata: reports/m1-proof-metadata.json");
    console.log("M1 Agent Action Log: logs/m1-agent-action-log.json");
    console.log("Status: M1 demo completed");
  } catch (error) {
    console.error("Status: M1 demo failed");
    console.error(error instanceof Error ? error.message : error);
    process.exitCode = 1;
  }
}

void main();
