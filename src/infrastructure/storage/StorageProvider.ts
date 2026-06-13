export type StorageUploadResult = {
  mode: "mock" | "real";
  storageRoot: string;
  storageUri?: string;
  txHash?: string;
  uploadedAt: string;
};

export interface StorageProvider {
  uploadFile(filePath: string): Promise<StorageUploadResult>;
}
