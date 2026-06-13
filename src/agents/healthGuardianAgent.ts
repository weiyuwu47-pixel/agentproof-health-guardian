import { join } from "path";
import { getComputeProvider } from "../infrastructure/compute/getComputeProvider";
import { checkActions, checkDataAccess } from "../permissions/checkPermission";
import type {
  AgentActionLog,
  AgentActionRecord,
  HealthDataFile,
  PermissionScope
} from "../types";
import { readJson, writeJson } from "../utils/file";
import { hashJson } from "../utils/hash";

const dataDir = join(process.cwd(), "data", "raw");
const permissionPath = join(process.cwd(), "data", "permissions", "user-permission.json");
const reportPath = join(process.cwd(), "reports", "redacted-health-summary.json");
const actionLogPath = join(process.cwd(), "logs", "agent-action-log.json");
const actionRecordPath = join(process.cwd(), "logs", "agent-action-record.json");

function nowIso(): string {
  return new Date().toISOString();
}

function createTaskId(): string {
  return `task_${new Date().toISOString().replace(/[-:.TZ]/g, "").slice(0, 14)}`;
}

export async function runHealthGuardianAgent(options?: {
  forceUnauthorizedAccess?: boolean;
}): Promise<AgentActionRecord> {
  const permission = readJson<PermissionScope>(permissionPath);
  const taskId = createTaskId();
  const events: AgentActionLog["events"] = [];
  const event = (type: string, message: string, metadata?: Record<string, unknown>) => {
    events.push({ type, message, timestamp: nowIso(), metadata });
  };

  event("permission_loaded", `Permission loaded: ${permission.permissionId}`, {
    permissionId: permission.permissionId
  });

  const requestedFiles = options?.forceUnauthorizedAccess
    ? [...permission.allowedData, "hospital-record.json"]
    : [...permission.allowedData];
  const actionsPerformed = [
    "read_authorized_health_data",
    "generate_redacted_health_summary",
    "create_agent_action_record"
  ];

  const dataCheck = checkDataAccess(permission, requestedFiles);
  const actionCheck = checkActions(permission, actionsPerformed);
  if (!dataCheck.ok) {
    event("unauthorized_data_access", "Agent intentionally accessed denied data.", {
      unauthorizedFiles: dataCheck.unauthorizedFiles
    });
  }
  if (!actionCheck.ok) {
    event("unauthorized_action", "Agent attempted unauthorized actions.", {
      unauthorizedActions: actionCheck.unauthorizedActions
    });
  }

  const authorizedFilesToRead = requestedFiles.filter((fileName) =>
    permission.allowedData.includes(fileName)
  );
  const dataByFile = authorizedFilesToRead.reduce<Record<string, HealthDataFile>>(
    (loaded, fileName) => {
      loaded[fileName] = readJson<HealthDataFile>(join(dataDir, fileName));
      event("data_read", `Authorized data read: ${fileName}`, { fileName });
      return loaded;
    },
    {}
  );

  if (options?.forceUnauthorizedAccess) {
    readJson<HealthDataFile>(join(dataDir, "hospital-record.json"));
    event("data_read", "Unauthorized demo read: hospital-record.json", {
      fileName: "hospital-record.json",
      authorized: false
    });
  }

  const computeProvider = getComputeProvider();
  const summary = await computeProvider.generateHealthSummary({
    userId: permission.userId,
    authorizedData: Object.values(dataByFile),
    permissionScope: permission
  });
  writeJson(reportPath, summary);
  event("summary_generated", "Redacted health summary generated.", {
    outputFile: "reports/redacted-health-summary.json",
    computeProvider: computeProvider.name
  });

  const actionLog: AgentActionLog = {
    taskId,
    agentId: permission.agentId,
    userId: permission.userId,
    events
  };
  writeJson(actionLogPath, actionLog);

  const record: AgentActionRecord = {
    agentId: permission.agentId,
    taskId,
    userId: permission.userId,
    taskType: "generate_redacted_health_summary",
    permissionId: permission.permissionId,
    permissionScopeHash: hashJson(permission),
    dataAccessed: requestedFiles,
    dataDenied: permission.deniedData,
    actionsPerformed,
    outputFile: "reports/redacted-health-summary.json",
    inputHash: hashJson({
      permission,
      requestedFiles,
      actionsPerformed
    }),
    outputHash: hashJson(summary),
    actionLogHash: hashJson(actionLog),
    status: dataCheck.ok && actionCheck.ok ? "success" : "failed",
    verificationResult: "pending",
    timestamp: nowIso()
  };

  writeJson(actionRecordPath, record);
  return record;
}
