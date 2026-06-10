# AgentProof Health Guardian

中文名：基于 AgentProof 的健康管家 Agent

AgentProof Health Guardian 是一个本地 CLI MVP，用 mock 健康数据验证 Agent 是否按照用户授权范围读取数据、生成脱敏摘要，并留下可验证行为记录。

## 项目定位

这是一个用于演示 AgentProof 思路的 M0 原型：先不接入真实区块链、真实健康设备或真实 AI 模型，而是在本地跑通“授权范围 -> Agent 行为 -> 行为记录 -> hash -> 验证”的闭环。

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

## 不做什么

- 第一版不接真实健康设备或健康 App API。
- 第一版不接入真实 0G Storage / 0G Chain。
- 第一版不写 Solidity，不上链。
- 第一版不做前端。
- 第一版不调用真实 LLM API。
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

## 输出文件说明

- `reports/redacted-health-summary.json`：脱敏健康摘要，只包含授权 mock 数据的概览。
- `logs/agent-action-log.json`：Agent 行为日志，记录权限加载、数据读取、摘要生成等事件。
- `logs/agent-action-record.json`：Agent 行为记录，包含数据访问、动作、hash 与验证状态。

## 下一步 M1

M1 可以接入 0G Storage 和 0G Chain，把本地输出的摘要、行为日志和行为记录上传到可验证基础设施，并将关键 hash 写入链上记录。M0 当前重点是先把本地 CLI 可运行和验证逻辑做清楚。

## 医疗声明

本项目只使用 mock data。输出内容不是医疗建议或诊断，不能替代医生、营养师或其他专业人士意见。
