import { join } from "path";
import { checkActions, checkDataAccess } from "../permissions/checkPermission";
import type {
  AgentActionLog,
  AgentActionRecord,
  PermissionScope,
  RedactedHealthSummary,
  VerificationResult
} from "../types";
import { readJson } from "../utils/file";
import { hashJson } from "../utils/hash";

function check(name: string, passed: boolean, message: string): {
  name: string;
  passed: boolean;
  message: string;
} {
  return { name, passed, message };
}

export function verifyLatestTask(): VerificationResult {
  const actionRecord = readJson<AgentActionRecord>(
    join(process.cwd(), "logs", "agent-action-record.json")
  );
  const actionLog = readJson<AgentActionLog>(join(process.cwd(), "logs", "agent-action-log.json"));
  const output = readJson<RedactedHealthSummary>(
    join(process.cwd(), "reports", "redacted-health-summary.json")
  );
  const permission = readJson<PermissionScope>(
    join(process.cwd(), "data", "permissions", "user-permission.json")
  );

  const dataCheck = checkDataAccess(permission, actionRecord.dataAccessed);
  const actionCheck = checkActions(permission, actionRecord.actionsPerformed);
  const outputHash = hashJson(output);
  const actionLogHash = hashJson(actionLog);
  const permissionScopeHash = hashJson(permission);

  const checks = [
    check(
      "Permission scope check",
      actionRecord.permissionId === permission.permissionId &&
        actionRecord.userId === permission.userId &&
        actionRecord.agentId === permission.agentId,
      "Action record matches the active permission scope identity."
    ),
    check(
      "Data access check",
      dataCheck.ok,
      dataCheck.ok
        ? "Agent accessed only allowed data."
        : `Agent accessed unauthorized data: ${dataCheck.unauthorizedFiles.join(", ")}`
    ),
    check(
      "Action permission check",
      actionCheck.ok,
      actionCheck.ok
        ? "Agent performed only allowed actions."
        : `Agent performed unauthorized actions: ${actionCheck.unauthorizedActions.join(", ")}`
    ),
    check(
      "Output hash check",
      outputHash === actionRecord.outputHash,
      outputHash === actionRecord.outputHash
        ? "Output hash matches the redacted summary."
        : "Output hash does not match the redacted summary."
    ),
    check(
      "Action log hash check",
      actionLogHash === actionRecord.actionLogHash,
      actionLogHash === actionRecord.actionLogHash
        ? "Action log hash matches."
        : "Action log hash does not match."
    ),
    check(
      "Permission scope hash check",
      permissionScopeHash === actionRecord.permissionScopeHash,
      permissionScopeHash === actionRecord.permissionScopeHash
        ? "Permission scope hash matches."
        : "Permission scope hash does not match."
    )
  ];

  return {
    passed: checks.every((item) => item.passed),
    checks
  };
}
