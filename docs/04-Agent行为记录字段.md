# 04 Agent 行为记录字段

`AgentActionRecord` 是每次 Agent 执行任务后生成的结构化记录，文件位置是 `logs/agent-action-record.json`。

## 字段说明

- `agentId`：执行任务的 Agent ID。
- `taskId`：本次任务 ID。
- `userId`：用户 ID。
- `taskType`：任务类型，例如 `generate_redacted_health_summary`。
- `permissionId`：本次任务使用的权限 ID。
- `permissionScopeHash`：权限范围的 canonical JSON hash。
- `dataAccessed`：Agent 声明读取过的数据文件。
- `dataDenied`：权限范围中明确拒绝的数据文件。
- `actionsPerformed`：Agent 声明执行过的动作。
- `outputFile`：输出摘要文件路径。
- `inputHash`：任务输入 hash，包含权限、请求文件和动作。
- `outputHash`：输出摘要 hash。
- `actionLogHash`：行为日志 hash。
- `status`：Agent 执行状态，可能是 `success` 或 `failed`。
- `verificationResult`：验证状态，M0 生成时为 `pending`。
- `timestamp`：记录生成时间。

## 设计目标

这些字段让验证脚本能够独立检查：

1. Agent 是否按权限读取数据。
2. Agent 是否只执行授权动作。
3. 摘要、日志和权限范围是否被篡改。
