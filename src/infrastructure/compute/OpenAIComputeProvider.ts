import { readEnv } from "../config/env";
import type { ComputeProvider, HealthSummaryInput, HealthSummaryOutput } from "./ComputeProvider";

type ChatCompletionResponse = {
  choices?: Array<{
    message?: {
      content?: string;
    };
  }>;
};

function requireOpenAIConfig(): {
  apiKey: string;
  baseUrl: string;
  model: string;
} {
  const apiKey = readEnv("OPENAI_API_KEY");
  const baseUrl = readEnv("OPENAI_BASE_URL");
  const model = readEnv("OPENAI_MODEL");

  const missing = [
    ["OPENAI_API_KEY", apiKey],
    ["OPENAI_BASE_URL", baseUrl],
    ["OPENAI_MODEL", model]
  ]
    .filter(([, value]) => !value)
    .map(([key]) => key);

  if (missing.length > 0) {
    throw new Error(
      `OpenAI provider is configured but required env vars are missing: ${missing.join(", ")}`
    );
  }

  return {
    apiKey: apiKey as string,
    baseUrl: (baseUrl as string).replace(/\/$/, ""),
    model: model as string
  };
}

function buildPrompt(input: HealthSummaryInput): string {
  return [
    "Generate a redacted health summary from authorized demo health data.",
    "Do not make medical diagnoses. Do not include raw hospital records.",
    "Return JSON only with fields: summary, includedDataTypes, excludedDataTypes.",
    JSON.stringify({
      userId: input.userId,
      authorizedData: input.authorizedData,
      permissionScope: input.permissionScope
    })
  ].join("\n\n");
}

function safeParseSummary(content: string): Record<string, unknown> {
  try {
    const parsed = JSON.parse(content) as unknown;
    if (parsed && typeof parsed === "object") {
      return parsed as Record<string, unknown>;
    }
  } catch {
    // Some OpenAI-compatible models return prose despite JSON instructions.
  }

  return {
    generatedText: content
  };
}

export class OpenAIComputeProvider implements ComputeProvider {
  name = "openai-compatible";

  async generateHealthSummary(input: HealthSummaryInput): Promise<HealthSummaryOutput> {
    const { apiKey, baseUrl, model } = requireOpenAIConfig();
    const response = await fetch(`${baseUrl}/chat/completions`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model,
        messages: [
          {
            role: "system",
            content:
              "You generate concise redacted health summaries from authorized demo health data. You are not a doctor and must not diagnose."
          },
          {
            role: "user",
            content: buildPrompt(input)
          }
        ],
        temperature: 0.2,
        response_format: { type: "json_object" }
      })
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(
        `OpenAI-compatible compute request failed: ${response.status} ${response.statusText} ${errorText}`
      );
    }

    const data = (await response.json()) as ChatCompletionResponse;
    const content = data.choices?.[0]?.message?.content;
    if (!content) {
      throw new Error("OpenAI-compatible compute response did not include message content.");
    }

    return {
      summaryType: "redacted_health_summary",
      userId: input.userId,
      generatedFor: [],
      includedDataTypes: ["sleep", "glucose", "blood_pressure"],
      excludedDataTypes: ["full_hospital_record"],
      summary: safeParseSummary(content),
      disclaimer:
        "This is not medical advice or diagnosis. It is a redacted summary generated from authorized demo health data.",
      computeProvider: "openai-compatible",
      model
    };
  }
}
