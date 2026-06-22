export const demoProof = {
  agentIdentity: {
    name: "AgentProof Health Guardian",
    agentId: "health_guardian_001",
    version: "0.1.0",
    ownerAddress: "0xC2Fda1dB4859Ea0D926C8AE6C6327765FbCC725F",
    agentProfileId: "0x1da9ad4e8471aae727d7a83f1da37de6b51e86a8293092a907ed8a03a4a054a4",
    registrationTxHash: "0x60859cc92910d740f14c8bf83569d09767e0c2a13217407dcbdda6abfc9e2d44",
    status: "On-chain Agent Identity Verified"
  },
  permissionScope: {
    allowedData: ["sleep-data.json", "glucose-data.json", "blood-pressure-data.json"],
    deniedData: ["hospital-record.json"]
  },
  summary: {
    computeProvider: "openai-compatible",
    model: "0gm-1.0-35b-a3b",
    summaryType: "redacted_health_summary",
    outputHash: "0x843025629672a47c5864f0c181a5d881f52e9d4fc4b96cf9edd650fdd6ff8f2a",
    medicalDiagnosis: "No",
    rawHealthDataShared: "No",
    excerpt:
      "Authorized sleep, glucose, and blood pressure signals were summarized into a redacted wellness snapshot. Full hospital records were excluded, and the output is not medical advice."
  },
  proof: {
    storageRoot: "0x49b66497edba34b2d91d6ccbe2db849dbc92e040be6559a1f506122d71bf28a2",
    storageUri: "0g://0x49b66497edba34b2d91d6ccbe2db849dbc92e040be6559a1f506122d71bf28a2",
    chainTxHash: "0xe5c434f86e79ba366fe5c7e1fbb685dc64436cbb434521be54bfd66c2c053707",
    proofId: "0xdf977159099c5e85fc433218a685e52338eac92789049cf64cc8dd572724562e",
    contractAddress: "0x31350Fd54F44dae19bb2acD96bB958ed9A074D14"
  },
  verificationChecks: [
    "Agent identity hash check",
    "On-chain agent profile read check",
    "Permission scope check",
    "Output hash check",
    "Action log hash check",
    "Task proof bound to agent profile",
    "On-chain proof read check"
  ]
};
