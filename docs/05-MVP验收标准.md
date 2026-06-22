# 05 MVP 验收标准

M0 完成标准：

- `npm run demo:local` 能跑通。
- `npm run verify:task` 输出 `Verification Passed`。
- `npm run demo:unauthorized` 输出 `Verification Failed`。
- 能生成 `reports/redacted-health-summary.json`。
- 能生成 `logs/agent-action-log.json`。
- 能生成 `logs/agent-action-record.json`。
- `npm run typecheck` 通过。
- M0 使用 demo/mock data，不使用真实个人健康数据。
- 输出摘要包含医疗免责声明。
- M0 不接真实 0G、不上链、不调用真实 LLM、不做医疗诊断。

M1.5 当前完成标准：

- `npm run demo:m1` 能在 `ZERO_G_MODE=real` 下跑通。
- `COMPUTE_PROVIDER=zeroG` 能调用真实 0G Compute 生成脱敏摘要。
- proof bundle 能上传到真实 0G Storage，并生成真实 `storageRoot`。
- task proof 能写入真实 0G Chain，并生成真实 `chainProofTxHash` 和 `proofId`。
- Agent Profile 能在链上注册或复用。
- `npm run verify:m1` 输出 `M1 Verification Passed`。
- 验证包含 Agent identity hash、on-chain Agent Profile read、task proof bound to agent profile。
- 原始健康数据和完整医院病历不上 0G。
