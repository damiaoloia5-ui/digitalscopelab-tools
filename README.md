# DigitalScope Tools

纯浏览器本地工具站。工具输入不上传；访问统计由服务器访问日志聚合，后台不接收工具输入内容。

工具名称和数量以 `src/registry/tools.ts` 及构建生成的 `dist/tools-manifest.json` 为准；API 和 Admin 消费清单，不再独立维护工具列表。

本地验证：`npm run lint`、`npm run typecheck`、`npm run test`、`npm run build`。构建会生成 sitemap 和 manifest。

生态当前状态见工作区 [docs/ECOSYSTEM_CURRENT_STATE.md](../../docs/ECOSYSTEM_CURRENT_STATE.md)。2026-10-08 本地构建为 11 项，不能据此推断生产清单或 LIVE 日志采集已经完成。
