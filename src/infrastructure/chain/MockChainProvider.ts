import { hashJson } from "../../utils/hash";
import type {
  AgentProfileRegistrationInput,
  AgentProfileRegistrationResult,
  ChainCommitResult,
  ChainProvider,
  TaskProofInput
} from "./ChainProvider";

export class MockChainProvider implements ChainProvider {
  async registerAgentProfile(
    input: AgentProfileRegistrationInput
  ): Promise<AgentProfileRegistrationResult> {
    const agentProfileId = hashJson({
      agentId: input.agentId,
      name: input.name,
      version: input.version,
      capabilitiesHash: input.capabilitiesHash,
      metadataHash: input.metadataHash
    });

    return {
      mode: "mock",
      agentProfileId,
      txHash: `mock-agent-registration-tx-${hashJson(input)}`,
      contractAddress: "mock-proof-registry",
      registeredAt: new Date().toISOString()
    };
  }

  async commitTaskProof(input: TaskProofInput): Promise<ChainCommitResult> {
    const proofId = hashJson({
      agentId: input.agentId,
      taskId: input.taskId,
      agentProfileId: input.agentProfileId,
      storageRoot: input.storageRoot
    });

    return {
      mode: "mock",
      proofId,
      txHash: `mock-0g-chain-tx-${hashJson(input)}`,
      contractAddress: "mock-proof-registry",
      committedAt: new Date().toISOString()
    };
  }

  async getAgentProfile(agentProfileId: string): Promise<unknown> {
    return {
      agentProfileId,
      active: true
    };
  }
}
