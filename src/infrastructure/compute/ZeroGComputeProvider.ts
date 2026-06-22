import { readEnv } from "../config/env";
import type { ComputeProvider, HealthSummaryInput, HealthSummaryOutput } from "./ComputeProvider";

type ChatCompletionResponse = {
  choices?: Array<{
    message?: {
      content?: string;
    };
  }>;
};

function requireZeroGComputeConfig(): {
  apiKey: string;
  endpoint: string;
  model: string;
} {
  const apiKey = readEnv("ZERO_G_COMPUTE_API_KEY");
  const baseUrl = readEnv("ZERO_G_COMPUTE_BASE_URL");
  const model = readEnv("ZERO_G_COMPUTE_MODEL");

  const missing = [
    ["ZERO_G_COMPUTE_API_KEY", apiKey],
    ["ZERO_G_COMPUTE_BASE_URL", baseUrl],
    ["ZERO_G_COMPUTE_MODEL", model]
  ]
    .filter(([, value]) => !value)
    .map(([key]) => key);

  if (missing.length > 0) {
    throw new Error(`0G Compute provider is configured but required env vars are missing: ${missing.join(", ")}`);
  }

  const normalizedBaseUrl = (baseUrl as string).replace(/\/$/, "");
  const endpoint = normalizedBaseUrl.endsWith("/chat/completions")
    ? normalizedBaseUrl
    : `${normalizedBaseUrl}/chat/completions`;

  return {
    apiKey: apiKey as string,
    endpoint,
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

async function postChatCompletion(
  endpoint: string,
  apiKey: string,
  body: Record<string, unknown>
): Promise<Response> {
  return fetch(endpoint, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify(body)
  });
}

export class ZeroGComputeProvider implements ComputeProvider {
  name = "0g-compute";

  async generateHealthSummary(input: HealthSummaryInput): Promise<HealthSummaryOutput> {
    const { apiKey, endpoint, model } = requireZeroGComputeConfig();
    const messages = [
      {
        role: "system",
        content:
          "You generate concise redacted health summaries from authorized demo health data. You are not a doctor and must not diagnose."
      },
      {
        role: "user",
        content: buildPrompt(input)
      }
    ];

    const requestBody = {
      model,
      messages,
      temperature: 0.2,
      response_format: { type: "json_object" }
    };

    let response = await postChatCompletion(endpoint, apiKey, requestBody);
    if (!response.ok && response.status === 400) {
      response = await postChatCompletion(endpoint, apiKey, {
        model,
        messages,
        temperature: 0.2
      });
    }

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`0G Compute request failed: ${response.status} ${response.statusText} ${errorText}`);
    }

    const data = (await response.json()) as ChatCompletionResponse;
    const content = data.choices?.[0]?.message?.content;
    if (!content) {
      throw new Error("0G Compute response did not include message content.");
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
      computeProvider: "0g-compute",
      model
    };
  }
}
