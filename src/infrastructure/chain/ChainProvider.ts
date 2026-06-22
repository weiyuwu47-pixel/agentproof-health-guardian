export type ChainCommitResult = {
  mode: "mock" | "real";
  proofId: string;
  txHash: string;
  contractAddress?: string;
  committedAt: string;
};

export type AgentProfileRegistrationInput = {
  agentId: string;
  name: string;
  version: string;
  capabilitiesHash: string;
  metadataHash: string;
};

export type AgentProfileRegistrationResult = {
  mode: "mock" | "real";
  agentProfileId: string;
  txHash: string;
  contractAddress?: string;
  registeredAt: string;
};

export type TaskProofInput = {
  agentId: string;
  taskId: string;
  agentProfileId: string;
  permissionPolicyHash: string;
  rawHealthSnapshotHash: string;
  publicSummaryHash: string;
  agentActionLogHash: string;
  storageRoot: string;
};

export interface ChainProvider {
  registerAgentProfile(input: AgentProfileRegistrationInput): Promise<AgentProfileRegistrationResult>;
  commitTaskProof(input: TaskProofInput): Promise<ChainCommitResult>;
  getAgentProfile?(agentProfileId: string): Promise<unknown>;
  getTaskProof?(proofId: string): Promise<unknown>;
}
