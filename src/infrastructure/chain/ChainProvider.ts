export type ChainCommitResult = {
  mode: "mock" | "real";
  proofId: string;
  txHash: string;
  contractAddress?: string;
  committedAt: string;
};

export type TaskProofInput = {
  agentId: string;
  taskId: string;
  permissionPolicyHash: string;
  rawHealthSnapshotHash: string;
  publicSummaryHash: string;
  agentActionLogHash: string;
  storageRoot: string;
};

export interface ChainProvider {
  commitTaskProof(input: TaskProofInput): Promise<ChainCommitResult>;
  getTaskProof?(proofId: string): Promise<unknown>;
}
