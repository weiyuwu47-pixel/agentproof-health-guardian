import { Indexer, ZgFile } from "@0gfoundation/0g-storage-ts-sdk";
import { ethers } from "ethers";
import { readEnv, requireEnv } from "../config/env";
import type { StorageProvider, StorageUploadResult } from "./StorageProvider";

type UploadResult =
  | {
      txHash: string;
      rootHash: string;
      txSeq: number;
    }
  | {
      txHashes: string[];
      rootHashes: string[];
      txSeqs: number[];
    };

function firstTxHash(result: UploadResult): string {
  return "txHash" in result ? result.txHash : result.txHashes[0] ?? "";
}

export class ZeroGStorageProvider implements StorageProvider {
  async uploadFile(filePath: string): Promise<StorageUploadResult> {
    const env = requireEnv(
      ["ZERO_G_EVM_RPC_URL", "ZERO_G_PRIVATE_KEY", "ZERO_G_STORAGE_INDEXER_RPC"],
      "ZERO_G_MODE=real storage upload"
    );

    const file = await ZgFile.fromFilePath(filePath);
    try {
      const [tree, treeError] = await file.merkleTree();
      if (treeError !== null || tree === null) {
        throw new Error(`0G Storage merkle tree failed: ${treeError?.message ?? "unknown error"}`);
      }

      const provider = new ethers.JsonRpcProvider(env.ZERO_G_EVM_RPC_URL);
      const signer = new ethers.Wallet(env.ZERO_G_PRIVATE_KEY, provider);
      const indexer = new Indexer(env.ZERO_G_STORAGE_INDEXER_RPC);
      const [uploadResult, uploadError] = await indexer.upload(
        file,
        env.ZERO_G_EVM_RPC_URL,
        signer
      );

      if (uploadError !== null || uploadResult === null) {
        throw new Error(`0G Storage upload failed: ${uploadError?.message ?? "unknown error"}`);
      }

      const storageRoot = tree.rootHash();
      if (!storageRoot) {
        throw new Error("0G Storage merkle tree did not return a root hash.");
      }

      return {
        mode: "real",
        storageRoot,
        storageUri: `0g://${storageRoot}`,
        txHash: firstTxHash(uploadResult),
        uploadedAt: new Date().toISOString()
      };
    } catch (error) {
      throw new Error(
        `Real 0G Storage upload failed for ${filePath}: ${
          error instanceof Error ? error.message : String(error)
        }`
      );
    } finally {
      await file.close();
    }
  }
}

export function hasZeroGStorageConfig(): boolean {
  return Boolean(
    readEnv("ZERO_G_EVM_RPC_URL") &&
      readEnv("ZERO_G_PRIVATE_KEY") &&
      readEnv("ZERO_G_STORAGE_INDEXER_RPC")
  );
}
