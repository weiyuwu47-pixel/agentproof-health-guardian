import { MockStorageProvider } from "../infrastructure/storage/MockStorageProvider";
import { ZeroGStorageProvider } from "../infrastructure/storage/ZeroGStorageProvider";
import { getZeroGMode } from "../infrastructure/config/env";

export async function uploadProofBundle(bundlePathOrObject: unknown): Promise<{
  mode: "mock" | "real";
  storageRoot: string;
  uploadedAt: string;
  details?: unknown;
}> {
  if (typeof bundlePathOrObject !== "string") {
    throw new Error("uploadProofBundle now expects a proof bundle file path.");
  }

  const provider = getZeroGMode() === "real" ? new ZeroGStorageProvider() : new MockStorageProvider();
  const result = await provider.uploadFile(bundlePathOrObject);
  return {
    mode: result.mode,
    storageRoot: result.storageRoot,
    uploadedAt: result.uploadedAt,
    details: {
      storageUri: result.storageUri,
      txHash: result.txHash
    }
  };
}
