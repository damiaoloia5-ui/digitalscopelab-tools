# DigitalScopeLab Tools

> **浏览器本地开发者工具箱**
> 11 款常用开发工具，输入永不上传 —— 隐私优先，打开即用。

[![Vue](https://img.shields.io/badge/Vue-3.5-42b883)](https://vuejs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178c6)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-8-646cff)](https://vite.dev/)
[![Vitest](https://img.shields.io/badge/Test-Vitest-729b1b)](https://vitest.dev/)
[![License](https://img.shields.io/badge/License-Private%20Source-red)](#项目状态)

## 项目简介

**DigitalScopeLab Tools** 是面向开发者的在线工具站，线上地址 `tools.digitalscopelab.com`。所有工具均**在浏览器本地运行**：你粘贴、输入或拖入的内容不会上传到任何服务器，仅在本地内存中参与计算，计算完成即释放。站点只在访问日志层面做聚合统计，不记录任何输入内容。

项目采用 **Vue 3 + TypeScript + Vite + Vue Router** 构建，以「工具注册表（Registry）」为单一事实来源：首页卡片、搜索、导航、路由、SEO 元信息与相关推荐均由同一份注册表派生，新增工具只需在注册表中登记，并自动生成构建期 manifest 与 sitemap。

## 工具清单（11 款）

| # | 工具 | 说明 |
|---|---|---|
| 1 | JSON 格式化 / 校验 | 格式化、压缩与语法校验 |
| 2 | JWT 解码 | 查看 Header / Payload 内容 |
| 3 | Base64 编解码 | 文本 Base64 编码与解码 |
| 4 | UUID 生成器 | 批量生成 UUID |
| 5 | 正则测试器 | 实时匹配与结果高亮 |
| 6 | Markdown 预览 | 即时渲染 Markdown |
| 7 | Unix 时间戳转换 | 时间戳与日期互转 |
| 8 | Cron 表达式生成器 | 可视化生成 Cron 表达式 |
| 9 | YAML ↔ JSON 互转 | 两种格式双向转换 |
| 10 | URL 编解码 / 解析 | 编码、解码与结构解析 |
| 11 | 文本散列 | 计算文本哈希值 |

## 核心特性

- **隐私优先**：所有计算在浏览器本地完成，输入内容不上传、不落库
- **注册表单一事实来源**：`src/registry/tools.ts` 统一描述工具，页面、搜索、导航、路由、SEO、相关推荐全部由它派生
- **构建期自动产物**：构建时生成 `tools-manifest.json` 与 sitemap
- **现代前端**：Vue 3 组合式 API + TypeScript 严格模式 + Vue Router 4
- **移动端适配**：响应式布局与移动端导航
- **完整测试**：覆盖 JSON 核心、manifest、Markdown XSS、移动端导航、隐私静态检查与浏览器验收
- **质量链路**：Prettier + ESLint + vue-tsc + Vitest + 构建一键验证

## 技术栈

| 领域 | 选型 |
|---|---|
| 框架 | Vue 3（Composition API） |
| 语言 | TypeScript 5.9 |
| 构建 | Vite 8 |
| 路由 | Vue Router 4 |
| 测试 | Vitest（含浏览器验收） |
| 规范 | ESLint、Prettier |
| 包管理 | pnpm |

## 仓库结构

```text
.
├── scripts/
│   ├── generate-manifest.mjs   # 构建期生成 tools-manifest.json
│   └── generate-sitemap.mjs
├── src/
│   ├── registry/
│   │   └── tools.ts            # 工具注册表（单一事实来源）
│   ├── tools/                  # 各工具的核心实现与页面
│   ├── components/             # UI 组件
│   ├── router/                 # 路由
│   └── styles/                 # 全局样式
├── tests/                      # 单元与浏览器验收测试
├── index.html
├── package.json
└── vite.config.ts
```

## 快速开始

> 环境要求：Node.js ≥ 20。

```bash
# 安装依赖
pnpm install

# 本地开发
pnpm dev

# 代码规范
pnpm format:check
pnpm lint

# 类型检查
pnpm typecheck

# 单元测试
pnpm test

# 完整验证（格式 + Lint + 类型 + 测试 + 构建）
pnpm verify

# 生产构建（同时生成 sitemap 与 tools-manifest.json）
pnpm build

# 预览构建产物
pnpm preview
```

### 常用脚本一览

| 脚本 | 作用 |
|---|---|
| `pnpm dev` / `build` / `preview` | 开发 / 构建 / 预览 |
| `pnpm lint` / `format:check` | 代码规范检查 |
| `pnpm typecheck` | vue-tsc 类型检查 |
| `pnpm test` / `test:watch` | 运行 / 监听测试 |
| `pnpm verify` | 完整质量验证 |

## 隐私说明

- 输入数据仅在浏览器内存中处理，**不会发送到服务器**
- 站点不保存用户输入，不做任何上传
- 访问统计仅为聚合层面的站点访问日志，与工具输入无关
- Markdown 预览等渲染路径经过 XSS 防护处理

## DigitalScopeLab 生态

| 仓库 | 角色 |
|---|---|
| [digitalscopelab-main](https://github.com/damiaoloia5-ui/digitalscopelab-main) | 品牌官网 |
| [digitalscopelab-admin](https://github.com/damiaoloia5-ui/digitalscopelab-admin) | 管理后台 |
| [digitalscopelab-api](https://github.com/damiaoloia5-ui/digitalscopelab-api) | 统一后端 |
| [digitalscopelab-diagram](https://github.com/damiaoloia5-ui/digitalscopelab-diagram) | 在线绘图 |
| [digitalscopelab-blog](https://github.com/damiaoloia5-ui/digitalscopelab-blog) | 博客系统 |
| [digitalscopelab-intelligence](https://github.com/damiaoloia5-ui/digitalscopelab-intelligence) | 情报平台 |
| [digitalscopelab-open](https://github.com/damiaoloia5-ui/digitalscopelab-open) | 开源中心 |
| [digitalscopelab-tools](https://github.com/damiaoloia5-ui/digitalscopelab-tools) | 开发者工具箱（本仓库） |
| [digitalscopelab-yanxi](https://github.com/damiaoloia5-ui/digitalscopelab-yanxi) | 研析考研平台 |
| [ambient-translate](https://github.com/damiaoloia5-ui/ambient-translate) | 语境翻译 |
| [InkRealm](https://github.com/damiaoloia5-ui/InkRealm) | 墨境小说创作台 |

## 项目状态

- 当前版本：`v0.13.0`
- 维护状态：持续迭代中
- 许可证：未提供开源许可证文件，保留所有权利。

## 贡献与反馈

欢迎通过 Issue 提交新工具建议或问题反馈；PR 请确保 `pnpm verify` 全部通过。

---

© DigitalScopeLab. All rights reserved.
