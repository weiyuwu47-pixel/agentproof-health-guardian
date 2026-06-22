# AgentProof Health Guardian

中文名：基于 AgentProof 的健康管家 Agent

AgentProof Health Guardian 是一个黑客松 demo 项目，用于展示敏感数据场景下的 Verifiable Agent Workflow。它让一个 Health Guardian Agent 在用户授权范围内读取 mock 健康数据，调用可插拔 compute provider 生成脱敏健康摘要，并把可验证 proof 写入 0G Storage 和 0G Chain。

当前版本定位为 M1.5：M0 本地 CLI 闭环已完成，M1 真实 0G proof flow 已完成，M1.5 增加了轻量 Agent 链上身份验证，并提供一个静态前端 Dashboard 用于录屏和黑客松展示。

## Demo Narrative

这个项目回答一个核心问题：

当 AI Agent 读取睡眠、血糖、血压等敏感健康数据并生成摘要时，用户或第三方如何验证它读取了什么、没有越权、生成结果是否被篡改，以及这次任务是否来自一个已注册的 Agent 身份。

项目不会把原始健康数据上传到 0G。0G 只保存 proof bundle、公开摘要、行为日志、hash metadata 和链上 proof reference。

## Current Status

- M0：本地 CLI 验证闭环。
- M1a：mock proof provider。
- M1b：真实 0G Storage proof bundle 上传。
- M1c：真实 0G Chain `AgentProofRegistry` task proof 写入。
- M1.5：链上 Agent Profile 注册、读取和 task proof 绑定。
- Frontend：静态 React Dashboard，展示 Agent 身份、授权范围、AI 生成记录、0G proof 和验证结果。

## What The Workflow Verifies

1. Agent Identity：Health Guardian Agent 是否已注册到链上，profile hash 是否一致。
2. Permission Scope：本次任务是否只读取用户授权的数据。
3. AI Generation Record：脱敏摘要、compute provider、model 和 output hash 是否可追踪。
4. Action Log：Agent 行为日志是否和 proof metadata 中的 hash 匹配。
5. 0G Storage：proof bundle 是否产生真实 storage root。
6. 0G Chain：task proof 是否写入链上，并绑定到 `agentProfileId`。
7. Verification Result：本地 verifier 是否可以重新计算 hash 并读取链上 proof。

## Privacy Boundary

本项目只使用 mock 健康数据，且明确遵守以下边界：

- 不上传原始健康数据到 0G。
- 不上传完整医院病历。
- 不提交 `.env`。
- 不提交私钥、API key 或真实密钥。
- 不在代码、文档、日志中硬编码私钥。
- 不做医疗诊断。
- 输出内容不是医疗建议。

0G proof 中只包含或引用：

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
│   └── raw/                           # Mock health data
├── docs/                              # M1 0G proof flow notes
├── frontend/                          # Vite + React + Tailwind dashboard
├── logs/                              # Generated action logs
├── outputs/                           # Demo slides and dashboard export artifacts
├── reports/                           # Generated summaries and proof metadata
├── scripts/                           # CLI entrypoints
├── src/
│   ├── agents/                        # Health Guardian agent logic
│   ├── identity/                      # Agent identity hash/profile helpers
│   ├── infrastructure/                # Compute, storage, chain providers
│   ├── m1/                            # M1 proof flow orchestration
│   ├── permissions/                   # Permission loading/checking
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

## Run Local Demo

```bash
npm run demo:local
```

This runs the local Health Guardian Agent and verifier. Expected result:

```text
Verification Passed
```

## Run Unauthorized Access Demo

```bash
npm run demo:unauthorized
```

This intentionally records access to `hospital-record.json`. The verifier should reject it.

## Run M1/M1.5 Proof Demo

Mock mode:

```bash
npm run demo:m1
npm run verify:m1
```

Real 0G mode:

1. Copy `.env.example` to `.env`.
2. Fill local secrets in `.env`. Do not commit `.env`.
3. Compile the registry contract:

```bash
npm run compile:contracts
```

4. Deploy the registry if needed:

```bash
npm run deploy:proof-registry
```

5. Put the deployed contract address into `.env`.
6. Set `ZERO_G_MODE=real`.
7. Run:

```bash
npm run demo:m1
npm run verify:m1
```

In real mode, missing 0G config fails explicitly. The project does not fake `storageRoot`, `txHash`, or on-chain proof success.

## Compute Provider

The compute provider is selected by `COMPUTE_PROVIDER` in `.env`.

Supported values:

- `mock`：default deterministic local summary.
- `local`：deterministic local summary marked as local provider.
- `openai`：OpenAI-compatible `/chat/completions`, using `OPENAI_API_KEY`, `OPENAI_BASE_URL`, `OPENAI_MODEL`.
- `glm`：GLM-compatible provider, using `GLM_API_KEY`, `GLM_BASE_URL`, `GLM_MODEL`.
- `anthropic`：stub for future extension.
- `zeroG`：stub for future 0G Compute integration.

If `COMPUTE_PROVIDER=openai` or `COMPUTE_PROVIDER=glm`, missing key, base URL, or model causes a clear error instead of falling back to mock.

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

The Dashboard shows:

- Agent chain identity.
- User permission scope.
- AI generation record.
- 0G Storage and 0G Chain proof metadata.
- Verification checklist.
- `M1 Verification Passed` result.

## Demo Exports

Generated demo artifacts live under `outputs/`, including:

- `outputs/agentproof-health-guardian-demo.pptx`
- `outputs/dashboard-export/agentproof-health-guardian-dashboard.pdf`
- `outputs/dashboard-export/agentproof-health-guardian-dashboard.html`
- `outputs/dashboard-export/agentproof-health-guardian-dashboard.png`

These are presentation artifacts only. They should not contain private keys or API keys.

## Important Output Files

- `reports/redacted-health-summary.json`：脱敏健康摘要。
- `reports/m1-proof-bundle.json`：proof bundle with hashes and references.
- `reports/m1-proof-metadata.json`：proof metadata with agent identity, storage root, tx hash and proof ID.
- `logs/agent-action-log.json`：local action log.
- `logs/m1-agent-action-log.json`：M1 action log.
- `data/agent/health-guardian-agent-profile.json`：demo Agent Profile。

## Verification Output

A successful M1.5 verification includes checks similar to:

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

## Medical Disclaimer

This project uses mock data only. The generated summary is not medical advice, is not a diagnosis, and cannot replace doctors, nutritionists, or other qualified professionals.
