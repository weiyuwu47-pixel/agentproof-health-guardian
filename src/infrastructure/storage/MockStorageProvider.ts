import { readJson } from "../../utils/file";
import { hashJson } from "../../utils/hash";
import type { StorageProvider, StorageUploadResult } from "./StorageProvider";

export class MockStorageProvider implements StorageProvider {
  async uploadFile(filePath: string): Promise<StorageUploadResult> {
    const proofBundle = readJson<unknown>(filePath);
    const storageRoot = `mock-0g-storage-root-${hashJson(proofBundle)}`;

    return {
      mode: "mock",
      storageRoot,
      storageUri: `mock://0g-storage/${storageRoot}`,
      uploadedAt: new Date().toISOString()
    };
  }
}
