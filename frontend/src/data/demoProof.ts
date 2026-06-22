export const demoProof = {
  agentIdentity: {
    name: "AgentProof Health Guardian",
    agentId: "health_guardian_001",
    version: "0.1.0",
    ownerAddress: "0xC2Fda1dB4859Ea0D926C8AE6C6327765FbCC725F",
    agentProfileId: "0x1da9ad4e8471aae727d7a83f1da37de6b51e86a8293092a907ed8a03a4a054a4",
    registrationTxHash: "already-registered",
    status: "On-chain Agent Identity Verified"
  },
  permissionScope: {
    allowedData: ["sleep-data.json", "glucose-data.json", "blood-pressure-data.json"],
    deniedData: ["hospital-record.json"]
  },
  summary: {
    computeProvider: "0g-compute",
    model: "0gm-1.0-35b-a3b",
    summaryType: "redacted_health_summary",
    outputHash: "0x6a0bb23b3c96c95a3d5f15ded4350eabf8aa1b15089d17897acf4d7f7035b76f",
    medicalDiagnosis: "No",
    rawHealthDataShared: "No",
    excerpt:
      "0G Compute generated a redacted wellness snapshot from authorized sleep, glucose, and blood pressure signals. Full hospital records were excluded, and the output is not medical advice."
  },
  proof: {
    storageRoot: "0x8cb4dbe6113031963b02143c39fa401cd5af3b9b2b3a3cb8adcdb2e80ff62576",
    storageUri: "0g://0x8cb4dbe6113031963b02143c39fa401cd5af3b9b2b3a3cb8adcdb2e80ff62576",
    chainTxHash: "0x73f2039ba7888fa54075e38d28a00cac331f7277570fb949451c410ec73d9327",
    proofId: "0xeb35572f502f349fd1306efa64e914faf702cac9d1c76ee7a6f50c3c3003f32f",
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
