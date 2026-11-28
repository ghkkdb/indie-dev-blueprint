# Indie Dev Blueprint · 仓库协作指引

## 项目定位

本仓库封装了一套通用的**独立开发者工程治理与 AI 协作（`.agents/`）蓝图技能**（零外部依赖 Node.js ESM + Markdown 规范体系），适用于 Web/SaaS、桌面工具、CLI、移动端 App 与游戏项目。

## 文档与核心入口

- [使用说明（README）](README.md)：设计理念、五层 AI 架构、安装与 CLI 用法。
- [技能入口（SKILL.md）](skills/indie-dev-blueprint/SKILL.md)：Agent 触发条件与完整执行 SOP。
- [脚手架脚本](skills/indie-dev-blueprint/scripts/init_project.mjs)：新项目初始化与脚手架生成。
- [健康检查脚本](skills/indie-dev-blueprint/scripts/check_repo_health.mjs)：文档断链、绝对路径、上下文预算与密钥契约巡检。
- [自动化测试](tests/blueprint.test.mjs) · [版本记录](CHANGELOG.md)。

## 核心铁律

1. **零外部运行时依赖**：`scripts/*.mjs` 仅使用 Node.js 18+ 内置标准库（`node:*`），禁止引入第三方 npm 包。
2. **模板禁止泄露本机信息**：所有模板、参考文档与脚本不得包含本机绝对路径、真实账号或密钥，占位符统一使用 `<YOUR_PATH>` 或 `~/`。
3. **跨平台路径一致**：文件扫描与路径比较必须兼容 Windows 与 Linux（CI 运行于 Ubuntu）。
4. **先测后交**：修改脚本、模板或文档后，必须同时运行 `npm test` 与 `npm run lint` 且均以退出码 `0` 通过。
