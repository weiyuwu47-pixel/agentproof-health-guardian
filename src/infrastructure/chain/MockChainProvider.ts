import { hashJson } from "../../utils/hash";
import type { ChainCommitResult, ChainProvider, TaskProofInput } from "./ChainProvider";

export class MockChainProvider implements ChainProvider {
  async commitTaskProof(input: TaskProofInput): Promise<ChainCommitResult> {
    const proofId = hashJson({
      agentId: input.agentId,
      taskId: input.taskId,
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
}
