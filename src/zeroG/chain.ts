import type { M1ProofMetadata } from "../types";
import { getChainProvider } from "../infrastructure/chain/getChainProvider";
import { hashString } from "../utils/hash";

export async function writeProofToChain(proof: {
  permissionPolicyHash: string;
  rawHealthSnapshotHash: string;
  publicSummaryHash: string;
  agentActionLogHash: string;
  storageRoot: string;
  agentProfileId?: string;
  issuer: string;
  timestamp: string;
}): Promise<{
  mode: "mock" | "real";
  txHash: string;
  contractAddress?: string;
  network?: string;
  writtenAt: string;
  details?: unknown;
}> {
  const provider = getChainProvider();
  const result = await provider.commitTaskProof({
    agentId: proof.issuer,
    taskId: proof.timestamp,
    agentProfileId: proof.agentProfileId ?? hashString(`legacy-agent-profile:${proof.issuer}`),
    permissionPolicyHash: proof.permissionPolicyHash,
    rawHealthSnapshotHash: proof.rawHealthSnapshotHash,
    publicSummaryHash: proof.publicSummaryHash,
    agentActionLogHash: proof.agentActionLogHash,
    storageRoot: proof.storageRoot
  });

  return {
    mode: result.mode,
    txHash: result.txHash,
    contractAddress: result.contractAddress,
    network: result.mode === "mock" ? "0g-mock-local" : undefined,
    writtenAt: result.committedAt,
    details: {
      proofId: result.proofId
    }
  };
}

export function chainProofPayload(metadata: M1ProofMetadata): {
  permissionPolicyHash: string;
  rawHealthSnapshotHash: string;
  publicSummaryHash: string;
  agentActionLogHash: string;
  storageRoot: string;
  agentProfileId?: string;
  issuer: string;
  timestamp: string;
} {
  return {
    permissionPolicyHash: metadata.permissionPolicyHash,
    rawHealthSnapshotHash: metadata.rawHealthSnapshotHash,
    publicSummaryHash: metadata.publicSummaryHash,
    agentActionLogHash: metadata.agentActionLogHash,
    storageRoot: metadata.storageRoot,
    agentProfileId: metadata.agentProfileId,
    issuer: metadata.issuer,
    timestamp: metadata.createdAt
  };
}
