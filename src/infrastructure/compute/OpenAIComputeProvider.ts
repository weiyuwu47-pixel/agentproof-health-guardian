import { readEnv } from "../config/env";
import type { ComputeProvider, HealthSummaryInput, HealthSummaryOutput } from "./ComputeProvider";

export class OpenAIComputeProvider implements ComputeProvider {
  name = "openai";

  async generateHealthSummary(_input: HealthSummaryInput): Promise<HealthSummaryOutput> {
    if (!readEnv("OPENAI_API_KEY")) {
      throw new Error("OpenAI provider is configured but OPENAI_API_KEY is missing");
    }

    throw new Error("OpenAI provider is a stub in M1 and does not call external APIs.");
  }
}
