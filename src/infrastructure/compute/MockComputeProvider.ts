import type { HealthDataFile, PermissionScope } from "../../types";
import type { ComputeProvider, HealthSummaryInput, HealthSummaryOutput } from "./ComputeProvider";

type SleepRecord = {
  totalSleepMinutes: number;
};

type GlucoseRecord = {
  value: number;
  context: string;
};

type BloodPressureRecord = {
  systolic: number;
  diastolic: number;
};

function allowedShareTargets(permission: PermissionScope): string[] {
  return Object.entries(permission.shareWith)
    .filter(([, value]) => {
      return (
        typeof value === "object" &&
        value !== null &&
        "allowed" in value &&
        (value as { allowed?: unknown }).allowed === true
      );
    })
    .map(([key]) => key);
}

function findData<TRecord>(
  authorizedData: unknown[],
  dataType: string
): HealthDataFile<TRecord> {
  const found = authorizedData.find((item) => {
    return (
      typeof item === "object" &&
      item !== null &&
      "dataType" in item &&
      (item as { dataType?: unknown }).dataType === dataType
    );
  });

  if (!found) {
    throw new Error(`Authorized data missing required dataType: ${dataType}`);
  }

  return found as HealthDataFile<TRecord>;
}

export class MockComputeProvider implements ComputeProvider {
  constructor(public readonly name = "mock") {}

  async generateHealthSummary(input: HealthSummaryInput): Promise<HealthSummaryOutput> {
    const permission = input.permissionScope as PermissionScope;
    const sleepData = findData<SleepRecord>(input.authorizedData, "sleep");
    const glucoseData = findData<GlucoseRecord>(input.authorizedData, "glucose");
    const bloodPressureData = findData<BloodPressureRecord>(
      input.authorizedData,
      "blood_pressure"
    );

    const averageSleepMinutes =
      sleepData.records.reduce((sum, record) => sum + record.totalSleepMinutes, 0) /
      sleepData.records.length;
    const fastingValues = glucoseData.records
      .filter((record) => record.context === "fasting")
      .map((record) => record.value);
    const latestBloodPressure = bloodPressureData.records[bloodPressureData.records.length - 1];

    return {
      summaryType: "redacted_health_summary",
      userId: input.userId,
      generatedFor: allowedShareTargets(permission),
      includedDataTypes: ["sleep", "glucose", "blood_pressure"],
      excludedDataTypes: ["full_hospital_record"],
      summary: {
        sleep: {
          averageSleepMinutes,
          note: "Recent sleep duration appears slightly insufficient in this mock dataset."
        },
        glucose: {
          fastingValues,
          note: "Fasting glucose values are included for lifestyle discussion only."
        },
        bloodPressure: {
          latest: `${latestBloodPressure.systolic}/${latestBloodPressure.diastolic}`,
          note: "Blood pressure readings are included as self-monitoring data."
        }
      },
      disclaimer:
        "This is not medical advice or diagnosis. It is a redacted summary generated from authorized mock health data.",
      computeProvider: this.name,
      model: "deterministic-local-summary"
    };
  }
}
