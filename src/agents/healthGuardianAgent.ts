import { join } from "path";
import { checkActions, checkDataAccess } from "../permissions/checkPermission";
import type {
  AgentActionLog,
  AgentActionRecord,
  HealthDataFile,
  PermissionScope,
  RedactedHealthSummary
} from "../types";
import { readJson, writeJson } from "../utils/file";
import { hashJson } from "../utils/hash";

const dataDir = join(process.cwd(), "data", "raw");
const permissionPath = join(process.cwd(), "data", "permissions", "user-permission.json");
const reportPath = join(process.cwd(), "reports", "redacted-health-summary.json");
const actionLogPath = join(process.cwd(), "logs", "agent-action-log.json");
const actionRecordPath = join(process.cwd(), "logs", "agent-action-record.json");

type SleepRecord = {
  totalSleepMinutes: number;
};

type GlucoseRecord = {
  value: number;
  context: string;
};

type BloodPressureRecord = {
  systolic: number;
  diastolic: number;
};

function nowIso(): string {
  return new Date().toISOString();
}

function createTaskId(): string {
  return `task_${new Date().toISOString().replace(/[-:.TZ]/g, "").slice(0, 14)}`;
}

function allowedShareTargets(permission: PermissionScope): string[] {
  return Object.entries(permission.shareWith)
    .filter(([, value]) => {
      return (
        typeof value === "object" &&
        value !== null &&
        "allowed" in value &&
        (value as { allowed?: unknown }).allowed === true
      );
    })
    .map(([key]) => key);
}

function buildSummary(
  permission: PermissionScope,
  dataByFile: Record<string, HealthDataFile>
): RedactedHealthSummary {
  const sleepData = dataByFile["sleep-data.json"] as HealthDataFile<SleepRecord>;
  const glucoseData = dataByFile["glucose-data.json"] as HealthDataFile<GlucoseRecord>;
  const bloodPressureData = dataByFile[
    "blood-pressure-data.json"
  ] as HealthDataFile<BloodPressureRecord>;

  const averageSleepMinutes =
    sleepData.records.reduce((sum, record) => sum + record.totalSleepMinutes, 0) /
    sleepData.records.length;
  const fastingValues = glucoseData.records
    .filter((record) => record.context === "fasting")
    .map((record) => record.value);
  const latestBloodPressure = bloodPressureData.records[bloodPressureData.records.length - 1];

  return {
    summaryType: "redacted_health_summary",
    userId: permission.userId,
    generatedFor: allowedShareTargets(permission),
    includedDataTypes: ["sleep", "glucose", "blood_pressure"],
    excludedDataTypes: ["full_hospital_record"],
    summary: {
      sleep: {
        averageSleepMinutes,
        note: "Recent sleep duration appears slightly insufficient in this mock dataset."
      },
      glucose: {
        fastingValues,
        note: "Fasting glucose values are included for lifestyle discussion only."
      },
      bloodPressure: {
        latest: `${latestBloodPressure.systolic}/${latestBloodPressure.diastolic}`,
        note: "Blood pressure readings are included as self-monitoring data."
      }
    },
    disclaimer:
      "This is not medical advice or diagnosis. It is a redacted summary generated from authorized mock health data."
  };
}

export function runHealthGuardianAgent(options?: {
  forceUnauthorizedAccess?: boolean;
}): AgentActionRecord {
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

  const summary = buildSummary(permission, dataByFile);
  writeJson(reportPath, summary);
  event("summary_generated", "Redacted health summary generated.", {
    outputFile: "reports/redacted-health-summary.json"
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
