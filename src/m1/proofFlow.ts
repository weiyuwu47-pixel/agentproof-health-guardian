import { join } from "path";
import { runHealthGuardianAgent } from "../agents/healthGuardianAgent";
import { buildLocalAgentIdentityProof } from "../identity/agentIdentity";
import { getZeroGMode, readEnv } from "../infrastructure/config/env";
import { getChainProvider } from "../infrastructure/chain/getChainProvider";
import type { TaskProofInput } from "../infrastructure/chain/ChainProvider";
import { getStorageProvider } from "../infrastructure/storage/getStorageProvider";
import { checkDataAccess } from "../permissions/checkPermission";
import type {
  HealthDataFile,
  M1AgentActionLog,
  M1AgentActionLogEntry,
  M1ProofMetadata,
  PermissionScope,
  ProofBundle,
  RedactedHealthSummary
} from "../types";
import { readJson, writeJson } from "../utils/file";
import { hashJson, hashString } from "../utils/hash";

const permissionPath = join(process.cwd(), "data", "permissions", "user-permission.json");
const rawDataDir = join(process.cwd(), "data", "raw");
const publicSummaryPath = join(process.cwd(), "reports", "redacted-health-summary.json");
const m1LogPath = join(process.cwd(), "logs", "m1-agent-action-log.json");
const m1ProofPath = join(process.cwd(), "reports", "m1-proof-metadata.json");
const m1BundlePath = join(process.cwd(), "reports", "m1-proof-bundle.json");

function nowIso(): string {
  return new Date().toISOString();
}

function createTaskId(): string {
  return `m1_task_${new Date().toISOString().replace(/[-:.TZ]/g, "").slice(0, 14)}`;
}

function createAction(
  index: number,
  agentId: string,
  actionType: string,
  inputRef: string,
  outputRef: string,
  permissionScope: string,
  status: "success" | "failed",
  reason: string
): M1AgentActionLogEntry {
  return {
    actionId: `m1_action_${String(index).padStart(3, "0")}`,
    agentId,
    actionType,
    inputRef,
    outputRef,
    permissionScope,
    status,
    reason,
    timestamp: nowIso()
  };
}

export function readAuthorizedHealthSnapshot(permission: PermissionScope): Array<{
  fileName: string;
  data: HealthDataFile;
}> {
  return [...permission.allowedData].sort().map((fileName) => ({
    fileName,
    data: readJson<HealthDataFile>(join(rawDataDir, fileName))
  }));
}

export function proofBundleFromMetadata(metadata: M1ProofMetadata): ProofBundle {
  return {
    project: metadata.project,
    milestone: metadata.milestone,
    mode: metadata.mode,
    issuer: metadata.issuer,
    createdAt: metadata.createdAt,
    hashes: {
      taskId: metadata.taskId,
      agentProfileId: metadata.agentProfileId,
      agentProfileHash: metadata.agentProfileHash,
      capabilitiesHash: metadata.capabilitiesHash,
      metadataHash: metadata.metadataHash,
      userIdHash: metadata.userIdHash,
      permissionPolicyHash: metadata.permissionPolicyHash,
      rawHealthSnapshotHash: metadata.rawHealthSnapshotHash,
      publicSummaryHash: metadata.publicSummaryHash,
      agentActionLogHash: metadata.agentActionLogHash
    },
    storageRoot: metadata.storageRoot,
    storageUri: metadata.storageUri,
    proofId: metadata.proofId,
    chainProofTxHash: metadata.chainProofTxHash,
    contractAddress: metadata.contractAddress,
    network: metadata.network,
    note: "This proof bundle stores hashes and references only. It does not include raw health data."
  };
}

export async function runM1ProofDemo(): Promise<M1ProofMetadata> {
  const mode = getZeroGMode();
  const permission = readJson<PermissionScope>(permissionPath);
  const chainProvider = getChainProvider();
  const localIdentityProof = buildLocalAgentIdentityProof(mode);
  const registrationResult = await chainProvider.registerAgentProfile({
    agentId: localIdentityProof.agentId,
    name: localIdentityProof.name,
    version: localIdentityProof.version,
    capabilitiesHash: localIdentityProof.capabilitiesHash,
    metadataHash: localIdentityProof.metadataHash
  });
  const agentIdentityProof = {
    ...localIdentityProof,
    agentProfileId: registrationResult.agentProfileId,
    contractAddress: registrationResult.contractAddress,
    registrationTxHash: registrationResult.txHash,
    registeredAt: registrationResult.registeredAt
  };

  await runHealthGuardianAgent();

  const publicSummary = readJson<RedactedHealthSummary>(publicSummaryPath);
  const rawHealthSnapshot = readAuthorizedHealthSnapshot(permission);
  const unauthorizedRequest = [...permission.allowedData, ...permission.deniedData];
  const unauthorizedCheck = checkDataAccess(permission, unauthorizedRequest);
  const userIdHash = hashString(permission.userId);
  const permissionPolicyHash = hashJson(permission);
  const rawHealthSnapshotHash = hashJson(rawHealthSnapshot);
  const publicSummaryHash = hashJson(publicSummary);
  const taskId = createTaskId();

  const actions = [
    createAction(
      1,
      permission.agentId,
      "read_authorized_health_data",
      "data/raw/*.json",
      "authorized_raw_health_snapshot_hash",
      permissionPolicyHash,
      "success",
      "Agent read only files listed in allowedData for the public summary."
    ),
    createAction(
      2,
      permission.agentId,
      "generate_public_summary",
      "authorized_raw_health_snapshot_hash",
      "reports/redacted-health-summary.json",
      permissionPolicyHash,
      "success",
      "Agent generated a redacted public summary with a medical disclaimer."
    ),
    createAction(
      3,
      permission.agentId,
      "reject_unauthorized_data_request",
      permission.deniedData.join(", "),
      "logs/m1-agent-action-log.json",
      permissionPolicyHash,
      unauthorizedCheck.ok ? "success" : "failed",
      unauthorizedCheck.ok
        ? "No unauthorized data was requested."
        : `Unauthorized request rejected: ${unauthorizedCheck.unauthorizedFiles.join(", ")}`
    ),
    createAction(
      4,
      permission.agentId,
      "generate_proof_metadata",
      "hashes",
      "reports/m1-proof-metadata.json",
      permissionPolicyHash,
      "success",
      "Agent prepared proof metadata containing hashes and references only."
    ),
    createAction(
      5,
      permission.agentId,
      "execute_local_verification",
      "reports/m1-proof-metadata.json",
      "verification_precheck",
      permissionPolicyHash,
      "success",
      "Agent prepared artifacts for independent M1 verification."
    )
  ];

  const m1Log: M1AgentActionLog = {
    project: "AgentProof Health Guardian",
    milestone: "M1",
    taskId,
    agentId: permission.agentId,
    userIdHash,
    actions
  };
  writeJson(m1LogPath, m1Log);

  const createdAt = nowIso();
  const metadataBeforeStorage: M1ProofMetadata = {
    project: "AgentProof Health Guardian",
    milestone: "M1",
    mode,
    agentId: permission.agentId,
    taskId,
    agentIdentityProof,
    agentProfileId: agentIdentityProof.agentProfileId,
    agentProfileHash: agentIdentityProof.agentProfileHash,
    capabilitiesHash: agentIdentityProof.capabilitiesHash,
    metadataHash: agentIdentityProof.metadataHash,
    agentRegistrationTxHash: agentIdentityProof.registrationTxHash ?? "",
    userIdHash,
    permissionPolicyHash,
    rawHealthSnapshotHash,
    publicSummaryHash,
    agentActionLogHash: hashJson(m1Log),
    storageRoot: "",
    storageUri: undefined,
    chainProofTxHash: "",
    proofId: "",
    contractAddress: readEnv("ZERO_G_PROOF_REGISTRY_ADDRESS") ?? "",
    network: readEnv("ZERO_G_CHAIN_ID") ? `0g-chain-${readEnv("ZERO_G_CHAIN_ID")}` : "",
    issuer: permission.agentId,
    createdAt,
    verificationStatus: "pending"
  };

  const proofBundle = proofBundleFromMetadata(metadataBeforeStorage);
  writeJson(m1BundlePath, proofBundle);

  const storageProvider = getStorageProvider();
  const storageResult = await storageProvider.uploadFile(m1BundlePath);
  const metadataWithStorage: M1ProofMetadata = {
    ...metadataBeforeStorage,
    storageRoot: storageResult.storageRoot,
    storageUri: storageResult.storageUri,
    contractAddress:
      storageResult.mode === "mock"
        ? metadataBeforeStorage.contractAddress || "mock-proof-registry"
        : metadataBeforeStorage.contractAddress,
    network:
      storageResult.mode === "mock"
        ? metadataBeforeStorage.network || "0g-mock-local"
        : metadataBeforeStorage.network
  };

  const taskProofInput: TaskProofInput = {
    agentId: metadataWithStorage.agentId,
    taskId: metadataWithStorage.taskId,
    agentProfileId: metadataWithStorage.agentProfileId,
    permissionPolicyHash: metadataWithStorage.permissionPolicyHash,
    rawHealthSnapshotHash: metadataWithStorage.rawHealthSnapshotHash,
    publicSummaryHash: metadataWithStorage.publicSummaryHash,
    agentActionLogHash: metadataWithStorage.agentActionLogHash,
    storageRoot: metadataWithStorage.storageRoot
  };
  const chainResult = await chainProvider.commitTaskProof(taskProofInput);
  const finalMetadata: M1ProofMetadata = {
    ...metadataWithStorage,
    chainProofTxHash: chainResult.txHash,
    proofId: chainResult.proofId,
    contractAddress: chainResult.contractAddress ?? metadataWithStorage.contractAddress
  };

  writeJson(m1ProofPath, finalMetadata);
  writeJson(m1BundlePath, proofBundleFromMetadata(finalMetadata));

  return finalMetadata;
}

export async function verifyM1ProofArtifacts(): Promise<{
  passed: boolean;
  checks: Array<{ name: string; passed: boolean; message: string }>;
}> {
  const permission = readJson<PermissionScope>(permissionPath);
  const publicSummary = readJson<RedactedHealthSummary>(publicSummaryPath);
  const rawHealthSnapshot = readAuthorizedHealthSnapshot(permission);
  const m1Log = readJson<M1AgentActionLog>(m1LogPath);
  const metadata = readJson<M1ProofMetadata>(m1ProofPath);
  const expectedIdentity = buildLocalAgentIdentityProof(metadata.mode);

  const expectedUserIdHash = hashString(permission.userId);
  const expectedPermissionHash = hashJson(permission);
  const expectedRawHash = hashJson(rawHealthSnapshot);
  const expectedSummaryHash = hashJson(publicSummary);
  const expectedLogHash = hashJson(m1Log);
  const unauthorizedRejection = m1Log.actions.find(
    (action) =>
      action.actionType === "reject_unauthorized_data_request" && action.status === "failed"
  );
  const isRealMode = metadata.mode === "real";

  const checks = [
    {
      name: "Agent identity hash check",
      passed:
        metadata.agentProfileHash === expectedIdentity.agentProfileHash &&
        metadata.capabilitiesHash === expectedIdentity.capabilitiesHash &&
        metadata.metadataHash === expectedIdentity.metadataHash,
      message: "Agent identity hashes match the local Agent profile."
    },
    {
      name: "User ID hash check",
      passed: metadata.userIdHash === expectedUserIdHash,
      message: "User ID hash matches permission userId."
    },
    {
      name: "Permission policy hash check",
      passed: metadata.permissionPolicyHash === expectedPermissionHash,
      message: "Permission policy hash matches current permission file."
    },
    {
      name: "Raw health snapshot hash check",
      passed: metadata.rawHealthSnapshotHash === expectedRawHash,
      message: "Raw health snapshot hash matches authorized demo data only."
    },
    {
      name: "Public summary hash check",
      passed: metadata.publicSummaryHash === expectedSummaryHash,
      message: "Public summary hash matches redacted summary report."
    },
    {
      name: "Agent action log hash check",
      passed: metadata.agentActionLogHash === expectedLogHash,
      message: "M1 action log hash matches."
    },
    {
      name: "Storage root check",
      passed:
        typeof metadata.storageRoot === "string" &&
        metadata.storageRoot.length > 0 &&
        (isRealMode || metadata.storageRoot.startsWith("mock-0g-storage-root-0x")),
      message: "Storage root is present and matches the selected mode."
    },
    {
      name: "Chain proof tx check",
      passed:
        typeof metadata.chainProofTxHash === "string" &&
        metadata.chainProofTxHash.length > 0 &&
        (isRealMode || metadata.chainProofTxHash.startsWith("mock-0g-chain-tx-0x")),
      message: "Chain proof transaction reference is present and matches the selected mode."
    },
    {
      name: "Proof ID check",
      passed: typeof metadata.proofId === "string" && (metadata.proofId.length > 0 || isRealMode),
      message:
        metadata.proofId.length > 0
          ? "Proof ID is present."
          : "Real transaction did not expose proofId; check chain tx logs manually."
    },
    {
      name: "Contract address check",
      passed:
        metadata.mode === "mock" ||
        (typeof metadata.contractAddress === "string" && metadata.contractAddress.length > 0),
      message: "Contract address is present when real mode is used."
    },
    {
      name: "Unauthorized rejection log check",
      passed: Boolean(unauthorizedRejection),
      message:
        unauthorizedRejection?.reason ??
        "M1 log must include a failed unauthorized data request rejection."
    }
  ];

  if (isRealMode) {
    const chainProvider = getChainProvider();
    if (chainProvider.getAgentProfile && metadata.agentProfileId) {
      try {
        const profile = chainProvider.getAgentProfile
          ? await chainProvider.getAgentProfile(metadata.agentProfileId)
          : undefined;
        const profileRecord = profile as {
          agentId?: string;
          name?: string;
          version?: string;
          capabilitiesHash?: string;
          metadataHash?: string;
          owner?: string;
          active?: boolean;
        };
        const ownerMatches =
          !expectedIdentity.ownerAddress ||
          (profileRecord.owner ?? "").toLowerCase() === expectedIdentity.ownerAddress.toLowerCase();
        checks.push({
          name: "On-chain agent profile read check",
          passed:
            Boolean(profileRecord?.active) &&
            profileRecord.agentId === expectedIdentity.agentId &&
            profileRecord.name === expectedIdentity.name &&
            profileRecord.version === expectedIdentity.version &&
            profileRecord.capabilitiesHash === expectedIdentity.capabilitiesHash &&
            profileRecord.metadataHash === expectedIdentity.metadataHash &&
            ownerMatches,
          message: "On-chain AgentProfile matches the local Agent identity proof."
        });
      } catch (error) {
        checks.push({
          name: "On-chain agent profile read check",
          passed: false,
          message: error instanceof Error ? error.message : String(error)
        });
      }
    }

    if (chainProvider.getTaskProof && metadata.proofId) {
      try {
        const chainProof = await chainProvider.getTaskProof(metadata.proofId);
        const proofRecord = chainProof as { agentProfileId?: string };
        checks.push({
          name: "On-chain proof read check",
          passed: Boolean(chainProof),
          message: "On-chain proof was readable through the configured registry."
        });
        checks.push({
          name: "Task proof bound to agent profile",
          passed:
            Boolean(proofRecord?.agentProfileId) &&
            proofRecord.agentProfileId === metadata.agentProfileId,
          message: "On-chain TaskProof agentProfileId matches registered AgentProfile."
        });
      } catch (error) {
        checks.push({
          name: "On-chain proof read check",
          passed: false,
          message: error instanceof Error ? error.message : String(error)
        });
      }
    }
  }

  return {
    passed: checks.every((check) => check.passed),
    checks
  };
}
