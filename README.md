# AgentProof Health Guardian

中文名：基于 AgentProof 的健康管家 Agent

AgentProof Health Guardian 是一个 CLI MVP，用 mock 健康数据验证 Agent 是否按照用户授权范围读取数据、生成脱敏摘要，并留下可验证行为记录。M1 增加了 0G Storage / 0G Chain proof provider：默认 mock，本地可跑；real mode 需要 `.env` 配置。

## 项目定位

这是一个用于演示 AgentProof 思路的原型：M0 在本地跑通“授权范围 -> Agent 行为 -> 行为记录 -> hash -> 验证”的闭环；M1a 提供 mock proof flow；M1b/M1c 预留并接入真实 0G Storage 上传和 0G Chain proof registry 写入。

用户侧看到的是一个健康管家 Agent，可以基于授权数据生成脱敏健康摘要。开发者侧可以把它理解成未来 AgentProof skill / verification layer 的最小样板。

## M0 能力范围

- 读取 mock 健康数据。
- 读取用户授权范围。
- Health Guardian Agent 只读取被授权的数据。
- 生成脱敏健康摘要。
- 生成 Agent 行为日志。
- 生成 Agent 行为记录。
- 对 input、output、action log、permission scope 生成 SHA-256 hash。
- 运行验证脚本，检查 Agent 是否越权、hash 是否匹配。
- 支持正常成功路径和越权失败路径。

## M1 能力范围

- M1a：mock proof flow，生成 proof bundle、proof metadata、mock storage root、mock chain tx。
- M1b：真实 0G Storage provider，上传 proof bundle / action log / public summary 等可公开 proof 文件，不上传原始健康数据。
- M1c：真实 0G Chain provider，通过 `AgentProofRegistry` 写入 task proof。
- Compute provider 可插拔：默认 `mock`，支持 `local`，`openai` / `anthropic` / `zeroG` 当前为 stub，不真实调用外部 API。

0G 只保存或引用：

- `permissionPolicyHash`
- `rawHealthSnapshotHash`
- `publicSummaryHash`
- `agentActionLogHash`
- `storageRoot`
- `taskId` / `agentId` / `issuer` / `timestamp`

## 不做什么

- 第一版不接真实健康设备或健康 App API。
- 不上传原始健康数据到 0G。
- 第一版不写 Solidity，不上链。
- 第一版不做前端。
- 默认不调用真实 LLM API。
- 第一版不做医疗诊断，也不使用真实健康数据。

## 文件结构

```text
.
├── README.md
├── docs/
├── data/
│   ├── raw/
│   └── permissions/
├── reports/
├── logs/
├── scripts/
├── src/
│   ├── agents/
│   ├── permissions/
│   ├── verification/
│   ├── utils/
│   └── types/
├── package.json
├── tsconfig.json
├── .gitignore
└── .env.example
```

## 如何安装

```bash
npm install
```

## 如何运行正常 demo

```bash
npm run demo:local
```

该命令会先运行健康管家 Agent，再运行验证脚本。预期结果是 `Verification Passed`。

## 如何运行越权失败 demo

```bash
npm run demo:unauthorized
```

该命令会故意让 Agent 记录读取 `hospital-record.json`，验证脚本应输出 `Verification Failed`。

## 如何运行 M1 mock proof demo

```bash
npm run demo:m1
npm run verify:m1
```

默认 `ZERO_G_MODE=mock`，不会调用真实 0G。

## 如何运行 M1 real mode

1. 创建本地 `.env`，不要提交。
2. 填写 `ZERO_G_PRIVATE_KEY`、`ZERO_G_EVM_RPC_URL`、`ZERO_G_STORAGE_INDEXER_RPC`。
3. 编译合约：

```bash
npm run compile:contracts
```

4. 部署 proof registry：

```bash
npm run deploy:proof-registry
```

5. 将输出地址填入 `.env` 的 `ZERO_G_PROOF_REGISTRY_ADDRESS`。
6. 设置 `ZERO_G_MODE=real`。
7. 运行：

```bash
npm run demo:m1
npm run verify:m1
```

real mode 配置缺失会明确失败，不会伪造真实 0G 成功。

## Compute provider

通过 `.env` 切换：

```env
COMPUTE_PROVIDER=mock
```

可选值：

- `mock`：默认，本地确定性摘要。
- `local`：本地确定性摘要，标记为 local provider。
- `openai`：M1 stub，缺少 `OPENAI_API_KEY` 会明确失败，即使有 key 也不会真实调用。
- `anthropic`：M1 stub，缺少 `ANTHROPIC_API_KEY` 会明确失败，即使有 key 也不会真实调用。
- `zeroG`：M1 stub，不真实接 0G Compute。

## 输出文件说明

- `reports/redacted-health-summary.json`：脱敏健康摘要，只包含授权 mock 数据的概览。
- `logs/agent-action-log.json`：Agent 行为日志，记录权限加载、数据读取、摘要生成等事件。
- `logs/agent-action-record.json`：Agent 行为记录，包含数据访问、动作、hash 与验证状态。
- `reports/m1-proof-bundle.json`：M1 proof bundle，只包含 hash 和 proof reference。
- `reports/m1-proof-metadata.json`：M1 proof metadata，包含 storage root、chain tx、proofId 等。
- `logs/m1-agent-action-log.json`：M1 结构化行为日志。

## 下一步

下一步可以在真实 testnet 环境下部署 `AgentProofRegistry`，使用真实 0G Storage 上传 proof bundle，并把关键 hash 写入 0G Chain。0G Compute 不是必需项，可以作为后续 provider 扩展。

## 医疗声明

本项目只使用 mock data。输出内容不是医疗建议或诊断，不能替代医生、营养师或其他专业人士意见。
