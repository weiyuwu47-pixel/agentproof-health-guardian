import "dotenv/config";
import { readFileSync } from "fs";
import { join } from "path";
import { ethers, type InterfaceAbi } from "ethers";

type ContractArtifact = {
  abi: InterfaceAbi;
  bytecode: string;
};

function readArtifact(): ContractArtifact {
  const artifactPath = join(
    process.cwd(),
    "artifacts",
    "contracts",
    "AgentProofRegistry.sol",
    "AgentProofRegistry.json"
  );
  return JSON.parse(readFileSync(artifactPath, "utf8")) as ContractArtifact;
}

async function main(): Promise<void> {
  if (!process.env.ZERO_G_PRIVATE_KEY) {
    throw new Error("ZERO_G_PRIVATE_KEY is required to deploy AgentProofRegistry.");
  }

  const rpcUrl = process.env.ZERO_G_EVM_RPC_URL || "https://evmrpc-testnet.0g.ai";
  const provider = new ethers.JsonRpcProvider(rpcUrl);
  const signer = new ethers.Wallet(process.env.ZERO_G_PRIVATE_KEY, provider);
  const artifact = readArtifact();
  const Registry = new ethers.ContractFactory(artifact.abi, artifact.bytecode, signer);
  const registry = await Registry.deploy();
  await registry.waitForDeployment();

  const address = await registry.getAddress();
  console.log(`AgentProofRegistry deployed: ${address}`);
  console.log("Add this address to .env as ZERO_G_PROOF_REGISTRY_ADDRESS.");
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
