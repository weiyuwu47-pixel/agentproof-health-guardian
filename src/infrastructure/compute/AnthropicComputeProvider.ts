import { readEnv } from "../config/env";
import type { ComputeProvider, HealthSummaryInput, HealthSummaryOutput } from "./ComputeProvider";

export class AnthropicComputeProvider implements ComputeProvider {
  name = "anthropic";

  async generateHealthSummary(_input: HealthSummaryInput): Promise<HealthSummaryOutput> {
    if (!readEnv("ANTHROPIC_API_KEY")) {
      throw new Error("Anthropic provider is configured but ANTHROPIC_API_KEY is missing");
    }

    throw new Error("Anthropic provider is a stub in M1 and does not call external APIs.");
  }
}
