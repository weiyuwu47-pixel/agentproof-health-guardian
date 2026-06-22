import { join } from "path";
import type { AgentIdentityProof, AgentProfileRecord, ZeroGMode } from "../types";
import { readEnv } from "../infrastructure/config/env";
import { readJson } from "../utils/file";
import { hashJson } from "../utils/hash";

const agentProfilePath = join(process.cwd(), "data", "agent", "health-guardian-agent-profile.json");

export function readAgentProfile(): AgentProfileRecord {
  return readJson<AgentProfileRecord>(agentProfilePath);
}

export function buildLocalAgentIdentityProof(mode: ZeroGMode): AgentIdentityProof {
  const profile = readAgentProfile();
  const ownerAddress = readEnv("ZERO_G_WALLET_ADDRESS") ?? (mode === "mock" ? "mock_owner" : "");

  if (!ownerAddress) {
    throw new Error("ZERO_G_WALLET_ADDRESS is required for real Agent identity proof.");
  }

  const resolvedProfile = {
    ...profile,
    owner: profile.owner.startsWith("env:") ? ownerAddress : profile.owner
  };
  const profileHash = hashJson(resolvedProfile);

  return {
    agentProfileId: "",
    agentProfileHash: profileHash,
    agentId: profile.agentId,
    name: profile.name,
    version: profile.version,
    ownerAddress,
    capabilitiesHash: hashJson(profile.capabilities),
    metadataHash: profileHash
  };
}
