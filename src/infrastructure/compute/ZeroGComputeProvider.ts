import type { ComputeProvider, HealthSummaryInput, HealthSummaryOutput } from "./ComputeProvider";

export class ZeroGComputeProvider implements ComputeProvider {
  name = "zeroG";

  async generateHealthSummary(_input: HealthSummaryInput): Promise<HealthSummaryOutput> {
    throw new Error(
      "0G Compute provider is not implemented in M1. Use mock/openai/anthropic/local instead."
    );
  }
}
