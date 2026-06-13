import type { ZeroGMode } from "../types";
import { getZeroGMode, readEnv, requireEnv } from "../infrastructure/config/env";

export type ZeroGConfig = {
  mode: ZeroGMode;
  rpcUrl?: string;
  privateKey?: string;
  chainId?: string;
  storageRpc?: string;
  storageIndexer?: string;
  storagePrivateKey?: string;
  proofContractAddress?: string;
};

export function getZeroGConfig(): ZeroGConfig {
  return {
    mode: getZeroGMode(),
    rpcUrl: readEnv("ZERO_G_EVM_RPC_URL"),
    privateKey: readEnv("ZERO_G_PRIVATE_KEY"),
    chainId: readEnv("ZERO_G_CHAIN_ID"),
    storageIndexer: readEnv("ZERO_G_STORAGE_INDEXER_RPC"),
    proofContractAddress: readEnv("ZERO_G_PROOF_REGISTRY_ADDRESS")
  };
}

export function requireRealStorageConfig(config: ZeroGConfig): void {
  void config;
  requireEnv(
    ["ZERO_G_EVM_RPC_URL", "ZERO_G_PRIVATE_KEY", "ZERO_G_STORAGE_INDEXER_RPC"],
    "ZERO_G_MODE=real storage upload"
  );
}

export function requireRealChainConfig(config: ZeroGConfig): void {
  void config;
  requireEnv(
    ["ZERO_G_EVM_RPC_URL", "ZERO_G_PRIVATE_KEY", "ZERO_G_CHAIN_ID", "ZERO_G_PROOF_REGISTRY_ADDRESS"],
    "ZERO_G_MODE=real chain commit"
  );
}
