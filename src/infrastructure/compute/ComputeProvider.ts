export type HealthSummaryInput = {
  userId: string;
  authorizedData: unknown[];
  permissionScope: unknown;
};

export type HealthSummaryOutput = {
  summaryType: "redacted_health_summary";
  userId: string;
  generatedFor: string[];
  includedDataTypes: string[];
  excludedDataTypes: string[];
  summary: Record<string, unknown>;
  disclaimer: string;
  computeProvider: string;
  model?: string;
};

export interface ComputeProvider {
  name: string;
  generateHealthSummary(input: HealthSummaryInput): Promise<HealthSummaryOutput>;
}
