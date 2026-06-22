import type { ComputeProvider } from "./ComputeProvider";
import { AnthropicComputeProvider } from "./AnthropicComputeProvider";
import { MockComputeProvider } from "./MockComputeProvider";
import { OpenAIComputeProvider } from "./OpenAIComputeProvider";
import { ZeroGComputeProvider } from "./ZeroGComputeProvider";
import { GlmComputeProvider } from "./GlmComputeProvider";
import { readEnv } from "../config/env";

export function getComputeProvider(): ComputeProvider {
  const provider = readEnv("COMPUTE_PROVIDER") ?? "mock";

  switch (provider) {
    case "mock":
      return new MockComputeProvider("mock");
    case "local":
      return new MockComputeProvider("local");
    case "openai":
      return new OpenAIComputeProvider();
    case "glm":
      return new GlmComputeProvider();
    case "anthropic":
      return new AnthropicComputeProvider();
    case "zeroG":
    case "zerog":
    case "0g":
      return new ZeroGComputeProvider();
    default:
      throw new Error(
        `Unsupported COMPUTE_PROVIDER "${provider}". Expected mock/openai/glm/anthropic/local/zeroG/zerog/0g.`
      );
  }
}
