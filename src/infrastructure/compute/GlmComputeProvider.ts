import { readEnv } from "../config/env";
import { OpenAIComputeProvider } from "./OpenAIComputeProvider";
import type { HealthSummaryInput, HealthSummaryOutput } from "./ComputeProvider";

function setTemporaryOpenAIEnvFromGlm(): void {
  const apiKey = readEnv("GLM_API_KEY");
  const baseUrl = readEnv("GLM_BASE_URL");
  const model = readEnv("GLM_MODEL");

  const missing = [
    ["GLM_API_KEY", apiKey],
    ["GLM_BASE_URL", baseUrl],
    ["GLM_MODEL", model]
  ]
    .filter(([, value]) => !value)
    .map(([key]) => key);

  if (missing.length > 0) {
    throw new Error(`GLM provider is configured but required env vars are missing: ${missing.join(", ")}`);
  }

  process.env.OPENAI_API_KEY = apiKey;
  process.env.OPENAI_BASE_URL = baseUrl;
  process.env.OPENAI_MODEL = model;
}

export class GlmComputeProvider extends OpenAIComputeProvider {
  name = "glm";

  async generateHealthSummary(input: HealthSummaryInput): Promise<HealthSummaryOutput> {
    setTemporaryOpenAIEnvFromGlm();
    const output = await super.generateHealthSummary(input);
    return {
      ...output,
      computeProvider: "glm",
      model: readEnv("GLM_MODEL")
    };
  }
}
