# AgentProof Health Guardian

AgentProof Health Guardian is a hackathon demo for a verifiable health-agent workflow. It shows how a Health Guardian Agent can read only user-authorized demo health data, generate a redacted health summary with 0G Compute, and commit verifiable proof records to 0G Storage and 0G Chain.

The current version is M1.5:

- M0: local CLI verification loop.
- M1: real 0G Compute, 0G Storage, and 0G Chain proof flow.
- M1.5: lightweight on-chain Agent Identity verification.
- Frontend: static dashboard for demo recording and judging.

## Why This Exists

Health data is one of the more sensitive categories of personal data. When an AI Agent reads sleep, glucose, blood pressure, or other health signals and generates a summary, users and third parties need a way to verify:

- what data the Agent was allowed to read;
- what data the Agent actually accessed;
- whether restricted data was excluded;
- which compute provider and model generated the summary;
- whether the output, action log, and proof metadata were modified;
- whether the task proof came from a registered Agent identity.

This project is not a general health app. It is a Verifiable Agent Workflow Dashboard and CLI demo.

## Core Demo Narrative

1. The user defines a permission policy.
2. The Health Guardian Agent reads only authorized demo data.
3. 0G Compute generates a redacted health summary.
4. The system records an Agent action log.
5. Stable hashes are generated for the permission policy, authorized health snapshot, public summary, and action log.
6. A proof bundle is uploaded to 0G Storage.
7. Key proof metadata is written to 0G Chain through `AgentProofRegistry`.
8. The verifier recomputes local hashes and reads on-chain proof data.
9. M1.5 additionally verifies that the task proof is bound to an on-chain Agent Profile.

Raw health data is not uploaded to 0G. Only proof bundles, public summaries, action logs, and hash metadata are used for verification.

## Agent Identity Verification

M1.5 adds a lightweight Agent identity layer.

The demo Agent has a structured Agent Profile stored in:

```text
data/agent/health-guardian-agent-profile.json
```

The profile includes the Agent name, Agent ID, version, owner address, capabilities, permission requirements, and metadata. The project computes stable hashes for:

- `agentProfileHash`
- `capabilitiesHash`
- `metadataHash`

The `AgentProofRegistry` contract stores an on-chain Agent Profile record. During the M1.5 flow:

1. The Agent Profile is registered or reused on-chain.
2. The registry returns an `agentProfileId`.
3. Each task proof is written with that `agentProfileId`.
4. The verifier reads the on-chain Agent Profile.
5. The verifier checks that the profile hash matches the local profile.
6. The verifier checks that the task proof is bound to the registered Agent Profile.

This means the demo does not only prove that a task output exists. It also proves that the task is associated with a specific registered Health Guardian Agent identity.

## What The Workflow Verifies

- Agent identity hash check.
- On-chain Agent Profile read check.
- Permission scope check.
- Output hash check.
- Action log hash check.
- Task proof bound to Agent Profile check.
- On-chain proof read check.
- 0G Storage proof reference presence.
- 0G Chain transaction and proof ID presence.

A successful M1.5 verification includes:

```text
Agent identity hash check: passed
On-chain agent profile read check: passed
Permission scope check: passed
Output hash check: passed
Action log hash check: passed
Task proof bound to agent profile: passed
On-chain proof read check: passed
M1 Verification Passed
```

## Privacy Boundary

This project uses demo health data only. It intentionally follows a strict privacy boundary:

- No raw health data is uploaded to 0G.
- Full hospital records are denied by the demo permission policy.
- `.env` is ignored and must not be committed.
- Private keys and API keys must never be committed.
- Private keys must not be hardcoded in code, docs, logs, or demo artifacts.
- The generated summary is not a medical diagnosis.
- The generated summary is not medical advice.

The 0G proof flow stores or references only proof-related data such as:

- `permissionPolicyHash`
- `rawHealthSnapshotHash`
- `publicSummaryHash`
- `agentActionLogHash`
- `storageRoot`
- `taskId`
- `agentId`
- `issuer`
- `timestamp`
- `agentProfileId`
- `agentProfileHash`
- `capabilitiesHash`
- `metadataHash`

## Project Structure

```text
.
├── contracts/                         # AgentProofRegistry Solidity contract
├── data/
│   ├── agent/                         # Demo Agent Profile
│   ├── permissions/                   # User permission policy
│   └── raw/                           # Demo health data
├── docs/                              # M1 0G proof flow notes
├── frontend/                          # Vite + React + Tailwind dashboard
├── logs/                              # Generated action logs
├── outputs/                           # Demo slides and dashboard export artifacts
├── reports/                           # Generated summaries and proof metadata
├── scripts/                           # CLI entrypoints
├── src/
│   ├── agents/                        # Health Guardian agent logic
│   ├── identity/                      # Agent identity hash/profile helpers
│   ├── infrastructure/                # Compute, storage, and chain providers
│   ├── m1/                            # M1 proof flow orchestration
│   ├── permissions/                   # Permission loading and checking
│   ├── verification/                  # Local verification logic
│   └── zeroG/                         # 0G config and chain helpers
├── .env.example                       # Safe config template, no secrets
├── package.json
└── README.md
```

## Install

```bash
npm install
```

For the frontend:

```bash
cd frontend
npm install
```

## Run The Local Demo

```bash
npm run demo:local
```

This runs the local Health Guardian Agent and verifier. Expected result:

```text
Verification Passed
```

## Run The Unauthorized Access Demo

```bash
npm run demo:unauthorized
```

This intentionally records access to `hospital-record.json`. The verifier should reject it.

## Run The M1/M1.5 Proof Demo

Local mock mode:

```bash
npm run demo:m1
npm run verify:m1
```

Real 0G mode with 0G Compute:

1. Copy `.env.example` to `.env`.
2. Fill local secrets in `.env`.
3. Do not commit `.env`.
4. Compile the registry contract:

```bash
npm run compile:contracts
```

5. Deploy the registry if needed:

```bash
npm run deploy:proof-registry
```

6. Put the deployed contract address into `.env`.
7. Set `ZERO_G_MODE=real` and `COMPUTE_PROVIDER=zeroG`.
8. Run:

```bash
npm run demo:m1
npm run verify:m1
```

In real mode, missing 0G config fails explicitly. The project does not fake `storageRoot`, `txHash`, or on-chain proof success.

## Compute Provider

The compute provider is selected by `COMPUTE_PROVIDER` in `.env`.

Supported values:

- `zeroG`, `zerog`, or `0g`: real 0G Compute through an OpenAI-compatible `/chat/completions` endpoint, using `ZERO_G_COMPUTE_API_KEY`, `ZERO_G_COMPUTE_BASE_URL`, and `ZERO_G_COMPUTE_MODEL`. The `OG_COMPUTE_API_KEY`, `OG_COMPUTE_BASE_URL`, and `OG_COMPUTE_MODEL` aliases are also supported.
- `mock`: default deterministic local summary.
- `local`: deterministic local summary marked as a local provider.
- `openai`: OpenAI-compatible `/chat/completions`, using `OPENAI_API_KEY`, `OPENAI_BASE_URL`, and `OPENAI_MODEL`.
- `glm`: GLM-compatible provider, using `GLM_API_KEY`, `GLM_BASE_URL`, and `GLM_MODEL`.
- `anthropic`: stub for future extension.

If `COMPUTE_PROVIDER=zeroG`, `COMPUTE_PROVIDER=openai`, or `COMPUTE_PROVIDER=glm`, missing key, base URL, or model causes a clear error instead of falling back to mock.

## Frontend Dashboard

The frontend is a static dashboard for demo recording. It does not connect to a backend and does not read `.env`.

Run it locally:

```bash
npm run frontend:dev
```

Build it:

```bash
npm run frontend:build
```

The dashboard shows:

- on-chain Agent identity;
- user permission scope;
- 0G Compute generation record;
- redacted summary;
- 0G Storage and 0G Chain proof metadata;
- verification checklist;
- `M1 Verification Passed` result.

## Demo Exports

Generated demo artifacts live under `outputs/`, including:

- `outputs/agentproof-health-guardian-demo.pptx`
- `outputs/dashboard-export/agentproof-health-guardian-dashboard.pdf`
- `outputs/dashboard-export/agentproof-health-guardian-dashboard.html`
- `outputs/dashboard-export/agentproof-health-guardian-dashboard.png`

These are presentation artifacts only. They should not contain private keys or API keys.

## Important Output Files

- `reports/redacted-health-summary.json`: redacted health summary.
- `reports/m1-proof-bundle.json`: proof bundle with hashes and references.
- `reports/m1-proof-metadata.json`: proof metadata with Agent identity, storage root, transaction hash, and proof ID.
- `logs/agent-action-log.json`: local action log.
- `logs/m1-agent-action-log.json`: M1 action log.
- `data/agent/health-guardian-agent-profile.json`: demo Agent Profile.

## Medical Disclaimer

This project uses demo data only. The generated summary is not medical advice, is not a diagnosis, and cannot replace doctors, nutritionists, or other qualified professionals.
