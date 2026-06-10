import { createHash } from "crypto";
import { readFileSync } from "fs";
import { canonicalJson } from "./canonicalJson";

export function hashString(input: string): string {
  return `0x${createHash("sha256").update(input).digest("hex")}`;
}

export function hashJson(value: unknown): string {
  return hashString(canonicalJson(value));
}

export function hashFile(filePath: string): string {
  return hashString(readFileSync(filePath, "utf8"));
}
