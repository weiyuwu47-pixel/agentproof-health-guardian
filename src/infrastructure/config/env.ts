import "dotenv/config";

export type AppMode = "mock" | "real";

export function readEnv(name: string): string | undefined {
  const value = process.env[name];
  return value && value.trim().length > 0 ? value : undefined;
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
