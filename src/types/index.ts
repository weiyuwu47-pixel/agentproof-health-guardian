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
  computeProvider?: string;
  model?: string;
};

export type VerificationResult = {
  passed: boolean;
  checks: Array<{
    name: string;
    passed: boolean;
    message: string;
  }>;
};

export type AgentProfileRecord = {
  agentId: string;
  name: string;
  version: string;
  owner: string;
  capabilities: string[];
  limitations: string[];
  description: string;
};

export type AgentIdentityProof = {
  agentProfileId: string;
  agentProfileHash: string;
  agentId: string;
  name: string;
  version: string;
  ownerAddress: string;
  capabilitiesHash: string;
  metadataHash: string;
  contractAddress?: string;
  registrationTxHash?: string;
  registeredAt?: string;
};

export type ZeroGMode = "mock" | "real";

export type M1AgentActionLogEntry = {
  actionId: string;
  agentId: string;
  actionType: string;
  inputRef: string;
  outputRef: string;
  permissionScope: string;
  status: "success" | "failed";
  reason: string;
  timestamp: string;
};

export type M1AgentActionLog = {
  project: "AgentProof Health Guardian";
  milestone: "M1";
  taskId: string;
  agentId: string;
  userIdHash: string;
  actions: M1AgentActionLogEntry[];
};

export type M1ProofMetadata = {
  project: "AgentProof Health Guardian";
  milestone: "M1";
  mode: ZeroGMode;
  agentId: string;
  taskId: string;
  agentIdentityProof?: AgentIdentityProof;
  agentProfileId: string;
  agentProfileHash: string;
  capabilitiesHash: string;
  metadataHash: string;
  agentRegistrationTxHash: string;
  userIdHash: string;
  permissionPolicyHash: string;
  rawHealthSnapshotHash: string;
  publicSummaryHash: string;
  agentActionLogHash: string;
  storageRoot: string;
  storageUri?: string;
  chainProofTxHash: string;
  proofId: string;
  contractAddress: string;
  network: string;
  issuer: string;
  createdAt: string;
  verificationStatus: "pending" | "passed" | "failed";
};

export type ProofBundle = {
  project: "AgentProof Health Guardian";
  milestone: "M1";
  mode: ZeroGMode;
  issuer: string;
  createdAt: string;
  hashes: {
    taskId: string;
    agentProfileId: string;
    agentProfileHash: string;
    capabilitiesHash: string;
    metadataHash: string;
    userIdHash: string;
    permissionPolicyHash: string;
    rawHealthSnapshotHash: string;
    publicSummaryHash: string;
    agentActionLogHash: string;
  };
  storageRoot: string;
  storageUri?: string;
  proofId: string;
  chainProofTxHash: string;
  contractAddress: string;
  network: string;
  note: string;
};
