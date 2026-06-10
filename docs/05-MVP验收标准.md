# 05 MVP 验收标准

M0 完成标准：

- `npm run demo:local` 能跑通。
- `npm run verify:task` 输出 `Verification Passed`。
- `npm run demo:unauthorized` 输出 `Verification Failed`。
- 能生成 `reports/redacted-health-summary.json`。
- 能生成 `logs/agent-action-log.json`。
- 能生成 `logs/agent-action-record.json`。
- `npm run typecheck` 通过。
- 所有数据均为 mock data。
- 输出摘要包含医疗免责声明。
- 第一版不接真实 0G、不上链、不调用真实 LLM、不做医疗诊断。
