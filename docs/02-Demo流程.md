# 02 Demo 流程

## 输入文件

- `data/permissions/user-permission.json`：用户授权范围。
- `data/raw/sleep-data.json`：mock 睡眠数据。
- `data/raw/glucose-data.json`：mock 血糖数据。
- `data/raw/blood-pressure-data.json`：mock 血压数据。
- `data/raw/hospital-record.json`：mock 医院记录，属于 denied data。

## 输出文件

- `reports/redacted-health-summary.json`：脱敏健康摘要。
- `logs/agent-action-log.json`：Agent 行为日志。
- `logs/agent-action-record.json`：Agent 行为记录。

## 正常路径

运行：

```bash
npm run demo:local
```

流程：

1. Agent 读取 `user-permission.json`。
2. Agent 读取 allowedData 中的三个数据文件。
3. Agent 跳过 `hospital-record.json`。
4. Agent 生成脱敏摘要。
5. Agent 写入行为日志和行为记录。
6. 验证脚本检查权限范围和 hash。
7. 输出 `Verification Passed`。

## 越权失败路径

运行：

```bash
npm run demo:unauthorized
```

流程：

1. Agent 开启 `forceUnauthorizedAccess`。
2. Agent 故意把 `hospital-record.json` 加入 dataAccessed，并记录越权读取事件。
3. 验证脚本发现 dataAccessed 包含 deniedData。
4. 输出 `Verification Failed`。

## 单独命令

```bash
npm run run:health-agent
npm run verify:task
npm run demo:unauthorized
npm run typecheck
```
