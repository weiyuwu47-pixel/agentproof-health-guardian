import "dotenv/config";
import type { HardhatUserConfig } from "hardhat/config";

const privateKey = process.env.ZERO_G_PRIVATE_KEY;

const config: HardhatUserConfig = {
  solidity: {
    version: "0.8.20",
    settings: {
      optimizer: {
        enabled: true,
        runs: 200
      }
    }
  },
  networks: {
    zeroGTestnet: {
      url: process.env.ZERO_G_EVM_RPC_URL || "https://evmrpc-testnet.0g.ai",
      chainId: Number(process.env.ZERO_G_CHAIN_ID || 16602),
      accounts: privateKey ? [privateKey] : []
    }
  }
};

export default config;
