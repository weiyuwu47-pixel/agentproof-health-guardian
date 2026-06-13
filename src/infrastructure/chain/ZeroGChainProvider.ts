import { ethers } from "ethers";
import { hashString } from "../../utils/hash";
import { readEnv, requireEnv } from "../config/env";
import type { ChainCommitResult, ChainProvider, TaskProofInput } from "./ChainProvider";

const agentProofRegistryAbi = [
  "event TaskProofCreated(bytes32 indexed proofId,string agentId,string taskId,bytes32 permissionPolicyHash,bytes32 rawHealthSnapshotHash,bytes32 publicSummaryHash,bytes32 agentActionLogHash,bytes32 storageRoot,address indexed issuer,uint256 timestamp)",
  "function createTaskProof(string agentId,string taskId,bytes32 permissionPolicyHash,bytes32 rawHealthSnapshotHash,bytes32 publicSummaryHash,bytes32 agentActionLogHash,bytes32 storageRoot) external returns (bytes32 proofId)",
  "function getTaskProof(bytes32 proofId) external view returns (tuple(string agentId,string taskId,bytes32 permissionPolicyHash,bytes32 rawHealthSnapshotHash,bytes32 publicSummaryHash,bytes32 agentActionLogHash,bytes32 storageRoot,address issuer,uint256 timestamp))"
];

function asBytes32(value: string, label: string): string {
  if (/^0x[0-9a-fA-F]{64}$/.test(value)) {
    return value;
  }

  if (label === "storageRoot") {
    return hashString(value);
  }

  throw new Error(`${label} must be a 0x-prefixed 32-byte hex string.`);
}

function parseProofId(receipt: ethers.TransactionReceipt, contract: ethers.Contract): string | undefined {
  for (const log of receipt.logs) {
    try {
      const parsed = contract.interface.parseLog(log);
      if (parsed?.name === "TaskProofCreated") {
        const proofId = parsed.args.proofId as string;
        return proofId;
      }
    } catch {
      // Ignore logs from other contracts in the same transaction receipt.
    }
  }

  return undefined;
}

export class ZeroGChainProvider implements ChainProvider {
  private contract(): ethers.Contract {
    const env = requireEnv(
      ["ZERO_G_EVM_RPC_URL", "ZERO_G_PRIVATE_KEY", "ZERO_G_PROOF_REGISTRY_ADDRESS"],
      "ZERO_G_MODE=real chain commit"
    );
    const provider = new ethers.JsonRpcProvider(env.ZERO_G_EVM_RPC_URL);
    const signer = new ethers.Wallet(env.ZERO_G_PRIVATE_KEY, provider);
    return new ethers.Contract(env.ZERO_G_PROOF_REGISTRY_ADDRESS, agentProofRegistryAbi, signer);
  }

  async commitTaskProof(input: TaskProofInput): Promise<ChainCommitResult> {
    try {
      const contract = this.contract();
      const tx = await contract.createTaskProof(
        input.agentId,
        input.taskId,
        asBytes32(input.permissionPolicyHash, "permissionPolicyHash"),
        asBytes32(input.rawHealthSnapshotHash, "rawHealthSnapshotHash"),
        asBytes32(input.publicSummaryHash, "publicSummaryHash"),
        asBytes32(input.agentActionLogHash, "agentActionLogHash"),
        asBytes32(input.storageRoot, "storageRoot")
      );
      const receipt = await tx.wait();
      if (!receipt) {
        throw new Error("Transaction receipt was not returned.");
      }

      const proofId = parseProofId(receipt, contract) ?? "";
      return {
        mode: "real",
        proofId,
        txHash: receipt.hash,
        contractAddress: await contract.getAddress(),
        committedAt: new Date().toISOString()
      };
    } catch (error) {
      throw new Error(
        `Real 0G Chain proof commit failed: ${
          error instanceof Error ? error.message : String(error)
        }`
      );
    }
  }

  async getTaskProof(proofId: string): Promise<unknown> {
    if (!proofId) {
      throw new Error("proofId is required to read task proof.");
    }
    const contract = this.contract();
    return contract.getTaskProof(proofId);
  }
}

export function hasZeroGChainConfig(): boolean {
  return Boolean(
    readEnv("ZERO_G_EVM_RPC_URL") &&
      readEnv("ZERO_G_PRIVATE_KEY") &&
      readEnv("ZERO_G_PROOF_REGISTRY_ADDRESS")
  );
}
