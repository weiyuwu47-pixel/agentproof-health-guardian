import "dotenv/config";

export type AppMode = "mock" | "real";

const aliases: Record<string, string[]> = {
  ZERO_G_EVM_RPC_URL: ["ZERO_G_RPC_URL"],
  ZERO_G_STORAGE_INDEXER_RPC: ["ZERO_G_STORAGE_RPC"],
  ZERO_G_PROOF_REGISTRY_ADDRESS: ["PROOF_CONTRACT_ADDRESS"],
  ZERO_G_COMPUTE_API_KEY: ["OG_COMPUTE_API_KEY"],
  ZERO_G_COMPUTE_BASE_URL: ["OG_COMPUTE_BASE_URL"],
  ZERO_G_COMPUTE_MODEL: ["OG_COMPUTE_MODEL"],
  OPENAI_API_KEY: ["OG_COMPUTE_API_KEY", "ZERO_G_COMPUTE_API_KEY"],
  OPENAI_BASE_URL: ["OG_COMPUTE_BASE_URL", "ZERO_G_COMPUTE_BASE_URL"],
  OPENAI_MODEL: ["OG_COMPUTE_MODEL", "ZERO_G_COMPUTE_MODEL"]
};

const defaults: Record<string, string> = {
  ZERO_G_EVM_RPC_URL: "https://evmrpc-testnet.0g.ai",
  ZERO_G_CHAIN_ID: "16602",
  ZERO_G_STORAGE_INDEXER_RPC: "https://indexer-storage-testnet-turbo.0g.ai"
};

export function readEnv(name: string): string | undefined {
  const value = process.env[name];
  if (value && value.trim().length > 0) {
    return value;
  }

  for (const alias of aliases[name] ?? []) {
    const aliasValue = process.env[alias];
    if (aliasValue && aliasValue.trim().length > 0) {
      return aliasValue;
    }
  }

  return defaults[name];
}

export function getZeroGMode(): AppMode {
  const mode = readEnv("ZERO_G_MODE") ?? "mock";
  if (mode !== "mock" && mode !== "real") {
    throw new Error(`Invalid ZERO_G_MODE "${mode}". Expected "mock" or "real".`);
  }
  return mode;
}

export function requireEnv(names: string[], context: string): Record<string, string> {
  const missing = names.filter((name) => !readEnv(name));
  if (missing.length > 0) {
    throw new Error(`${context} requires missing env vars: ${missing.join(", ")}`);
  }

  return names.reduce<Record<string, string>>((values, name) => {
    values[name] = readEnv(name) as string;
    return values;
  }, {});
}
