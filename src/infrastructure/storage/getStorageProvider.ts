import { getZeroGMode } from "../config/env";
import type { StorageProvider } from "./StorageProvider";
import { MockStorageProvider } from "./MockStorageProvider";
import { ZeroGStorageProvider } from "./ZeroGStorageProvider";

export function getStorageProvider(): StorageProvider {
  return getZeroGMode() === "real" ? new ZeroGStorageProvider() : new MockStorageProvider();
}
