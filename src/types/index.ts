export type PermissionScope = {
  permissionId: string;
  userId: string;
  agentId: string;
  allowedData: string[];
  deniedData: string[];
  allowedActions: string[];
  deniedActions: string[];
  shareWith: Record<string, unknown>;
};

export type AgentActionRecord = {
  agentId: string;
  taskId: string;
  userId: string;
  taskType: string;
  permissionId: string;
  permissionScopeHash: string;
  dataAccessed: string[];
  dataDenied: string[];
  actionsPerformed: string[];
  outputFile: string;
  inputHash: string;
  outputHash: string;
  actionLogHash: string;
  status: "success" | "failed";
  verificationResult: "pending" | "passed" | "failed";
  timestamp: string;
};

export type AgentActionLog = {
  taskId: string;
  agentId: string;
  userId: string;
  events: Array<{
    type: string;
    message: string;
    timestamp: string;
    metadata?: Record<string, unknown>;
  }>;
};

export type HealthDataFile<TRecord = Record<string, unknown>> = {
  source: string;
  dataType: string;
  userId: string;
  sensitive?: boolean;
  records: TRecord[];
};

export type RedactedHealthSummary = {
  summaryType: "redacted_health_summary";
  userId: string;
  generatedFor: string[];
  includedDataTypes: string[];
  excludedDataTypes: string[];
  summary: {
    sleep: {
      averageSleepMinutes: number;
      note: string;
    };
    glucose: {
      fastingValues: number[];
      note: string;
    };
    bloodPressure: {
      latest: string;
      note: string;
    };
  };
  disclaimer: string;
};

export type VerificationResult = {
  passed: boolean;
  checks: Array<{
    name: string;
    passed: boolean;
    message: string;
  }>;
};
