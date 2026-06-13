import { runHealthGuardianAgent } from "../src/agents/healthGuardianAgent";
import { readJson } from "../src/utils/file";
import type { PermissionScope } from "../src/types";

async function main(): Promise<void> {
  console.log("Health Guardian Agent started\n");

  const permission = readJson<PermissionScope>("data/permissions/user-permission.json");
  const record = await runHealthGuardianAgent();

  console.log(`Permission loaded: ${permission.permissionId}`);
  console.log("Reading authorized data:");
  for (const fileName of permission.allowedData) {
    console.log(`- ${fileName}`);
  }

  console.log("\nDenied data skipped:");
  for (const fileName of permission.deniedData) {
    console.log(`- ${fileName}`);
  }

  console.log("\nRedacted health summary generated: reports/redacted-health-summary.json");
  console.log("Agent action log created: logs/agent-action-log.json");
  console.log("Agent action record created: logs/agent-action-record.json");
  console.log(`\nInput hash: ${record.inputHash}`);
  console.log(`Output hash: ${record.outputHash}`);
  console.log(`Action log hash: ${record.actionLogHash}`);
  console.log("\nTask completed.");
}

void main();
