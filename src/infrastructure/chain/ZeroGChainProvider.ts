import { ethers } from "ethers";
import { hashString } from "../../utils/hash";
import { readEnv, requireEnv } from "../config/env";
import type {
  AgentProfileRegistrationInput,
  AgentProfileRegistrationResult,
  ChainCommitResult,
  ChainProvider,
  TaskProofInput
} from "./ChainProvider";

const agentProofRegistryAbi = [
  "event AgentRegistered(bytes32 indexed agentProfileId,string agentId,string name,string version,bytes32 capabilitiesHash,bytes32 metadataHash,address indexed owner,uint256 registeredAt)",
  "event TaskProofCreated(bytes32 indexed proofId,string agentId,string taskId,bytes32 agentProfileId,bytes32 permissionPolicyHash,bytes32 rawHealthSnapshotHash,bytes32 publicSummaryHash,bytes32 agentActionLogHash,bytes32 storageRoot,address indexed issuer,uint256 timestamp)",
  "function registerAgent(string agentId,string name,string version,bytes32 capabilitiesHash,bytes32 metadataHash) external returns (bytes32 agentProfileId)",
  "function createTaskProof(string agentId,string taskId,bytes32 agentProfileId,bytes32 permissionPolicyHash,bytes32 rawHealthSnapshotHash,bytes32 publicSummaryHash,bytes32 agentActionLogHash,bytes32 storageRoot) external returns (bytes32 proofId)",
  "function getAgentProfile(bytes32 agentProfileId) external view returns (tuple(string agentId,string name,string version,bytes32 capabilitiesHash,bytes32 metadataHash,address owner,uint256 registeredAt,bool active))",
  "function getTaskProof(bytes32 proofId) external view returns (tuple(string agentId,string taskId,bytes32 agentProfileId,bytes32 permissionPolicyHash,bytes32 rawHealthSnapshotHash,bytes32 publicSummaryHash,bytes32 agentActionLogHash,bytes32 storageRoot,address issuer,uint256 timestamp))"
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

function parseAgentProfileId(
  receipt: ethers.TransactionReceipt,
  contract: ethers.Contract
): string | undefined {
  for (const log of receipt.logs) {
    try {
      const parsed = contract.interface.parseLog(log);
      if (parsed?.name === "AgentRegistered") {
        return parsed.args.agentProfileId as string;
      }
    } catch {
      // Ignore logs from other contracts in the same transaction receipt.
    }
  }

  return undefined;
}

function profileIsActive(profile: unknown): boolean {
  if (!profile || typeof profile !== "object") {
    return false;
  }

  const namedActive = (profile as { active?: unknown }).active;
  if (typeof namedActive === "boolean") {
    return namedActive;
  }

  const indexedActive = (profile as { [index: number]: unknown })[7];
  return indexedActive === true;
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

  private async signerAddress(): Promise<string> {
    const contract = this.contract();
    const runner = contract.runner;
    if (!runner || !("getAddress" in runner) || typeof runner.getAddress !== "function") {
      throw new Error("Could not resolve signer address for agent profile registration.");
    }
    return runner.getAddress();
  }

  private async expectedAgentProfileId(agentId: string): Promise<string> {
    const owner = await this.signerAddress();
    return ethers.solidityPackedKeccak256(["string", "address"], [agentId, owner]);
  }

  async registerAgentProfile(
    input: AgentProfileRegistrationInput
  ): Promise<AgentProfileRegistrationResult> {
    try {
      const contract = this.contract();
      const expectedProfileId = await this.expectedAgentProfileId(input.agentId);
      const existingProfile = await contract.getAgentProfile(expectedProfileId);

      if (profileIsActive(existingProfile)) {
        return {
          mode: "real",
          agentProfileId: expectedProfileId,
          txHash: "already-registered",
          contractAddress: await contract.getAddress(),
          registeredAt: new Date().toISOString()
        };
      }

      const tx = await contract.registerAgent(
        input.agentId,
        input.name,
        input.version,
        asBytes32(input.capabilitiesHash, "capabilitiesHash"),
        asBytes32(input.metadataHash, "metadataHash")
      );
      const receipt = await tx.wait();
      if (!receipt) {
        throw new Error("Agent registration transaction receipt was not returned.");
      }

      return {
        mode: "real",
        agentProfileId: parseAgentProfileId(receipt, contract) ?? expectedProfileId,
        txHash: receipt.hash,
        contractAddress: await contract.getAddress(),
        registeredAt: new Date().toISOString()
      };
    } catch (error) {
      throw new Error(
        `Real 0G Agent profile registration failed: ${
          error instanceof Error ? error.message : String(error)
        }`
      );
    }
  }

  async commitTaskProof(input: TaskProofInput): Promise<ChainCommitResult> {
    try {
      const contract = this.contract();
      const tx = await contract.createTaskProof(
        input.agentId,
        input.taskId,
        asBytes32(input.agentProfileId, "agentProfileId"),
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

  async getAgentProfile(agentProfileId: string): Promise<unknown> {
    if (!agentProfileId) {
      throw new Error("agentProfileId is required to read agent profile.");
    }
    const contract = this.contract();
    return contract.getAgentProfile(agentProfileId);
  }
}

export function hasZeroGChainConfig(): boolean {
  return Boolean(
    readEnv("ZERO_G_EVM_RPC_URL") &&
      readEnv("ZERO_G_PRIVATE_KEY") &&
      readEnv("ZERO_G_PROOF_REGISTRY_ADDRESS")
  );
}
