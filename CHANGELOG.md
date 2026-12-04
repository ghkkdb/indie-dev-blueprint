# 变更日志（CHANGELOG）

本项目的所有重要变更都将记录在此文件中。

格式基于 [Keep a Changelog](https://keepachangelog.com/zh-CN/1.1.0/)，并遵循[语义化版本（Semantic Versioning）](https://semver.org/lang/zh-CN/)。

## [1.3.0] - 2026-12-04

### 新增

- **防漏挂技能路由门禁（`UNROUTED_SKILL`）**：在 `check_repo_health.mjs` 第 5 项检查中增加 `AGENTS.md` 路由完整性校验；若存在 `AGENTS.md`，对未被 `.gitignore` 忽略的入库技能（`.agents/skills/*` 与 `skills/*`）检查是否在 `AGENTS.md` 挂出路径链接或提及技能名，漏挂时发出 `UNROUTED_SKILL` 警告（未入白名单的工作区本地技能自动跳过），并补齐 `isIgnoredByGitignore` 对目录型无尾斜杠规则的支持与自动化测试。

### 优化

- **紧凑型领域分组技能路由**：升级 `AGENTS.md.tpl` 技能路由区块为「技能路由（按需调用，每次只选一个主专家）」，以单行高密度形式汇聚 5 个项目级 SOP 技能链接并预留常用全局领域专家技能/插件的单点路由位；同步更新 `references/customization-layers.md`、`SKILL.md` 与 `README.md`（含初次搭建 / 老项目接入 / 已接入项目升级三大场景指南）。

## [1.2.1] - 2026-11-30

### 优化

- **跨会话任务看板同步闭环**：串联 `AGENTS.md.tpl`、`spec`、`verify` 与 `doc-sync` 模板（`spec → verify → doc-sync`），引导 AI 在开工前对齐 `docs/TASKS.md`、完成任务后主动更新看板进度并明确日常小步不刷 `CHANGELOG.md`；同步更新 `README.md` 说明并在 `tests/blueprint.test.mjs` 增加回归断言。

## [1.2.0] - 2026-11-30

### 新增

- **仓检配置自举与测试扩展**：在仓库根目录新增 `.agents/repo-health.json`，通过 `versionFiles` 自动校验 `package.json` 与 `skills/indie-dev-blueprint/SKILL.md` 版本号同步；在 `tests/blueprint.test.mjs` 扩充 `generic` `.gitignore`、根/子目录 `.env.*` 忽略规则、源码/密钥文件私钥头扫描与自举校验用例。

### 优化

- **对齐 `generic` 预设文档与脚本**：同步 `init_project.mjs` 与 `references/stack-presets.md` 中的 `generic` 默认忽略列表（统一为 `out/`、`dist/`、`build/`）。
- **升级 `.env` 与私钥扫描门禁**：在 `check_repo_health.mjs` 新增零依赖 `.gitignore` 规则匹配（支持锚定、目录规则、通配符、否定反转及嵌套子目录 `.gitignore`），逐文件核验全仓 `.env` / `.env.*` 与 `.env.example` 契约；扩展私钥头扫描至证书/配置及常见源码文件与常见私钥文件名（带 2 MiB 体积上限，并自动跳过已被 `.gitignore` 正确忽略的本地 `.env`）。
- **同步技能与边界说明**：将 `versionFiles` 自举、根/子目录 `.env*` `.gitignore` 校验、私钥扫描边界（建议配合 `gitleaks` 或 GitHub Secret Scanning）及 Antigravity `hooks.example.json` 跨宿主适配说明同步写入 `SKILL.md`、`references/git-release-and-ci.md`、`references/customization-layers.md` 与 `README.md`。
- **文档默认中文化**：将根 `CHANGELOG.md`、`docs/CHANGELOG.md.tpl` 与 `skills/release/SKILL.md.tpl` 的默认小节标题调整为中文（`[未发布]` / `新增`）。

## [1.1.0] - 2026-11-28

### 新增

- **克制融入 ELI5 原则**：
  - 在 `README.md` 新增“30 秒大白话导览（ELI5）”与“ELI5 结合原则：克制用法与禁区”，明确大白话用于人类上手、防过度设计与风险后果说明，严禁渗入 `AGENTS.md`、`.agents/rules/` 与机器门禁输出。
  - 在 `docs/SPEC.md.tpl` 增加 `一句话大白话（ELI5）` 字段。
  - 在 `skills/spec/SKILL.md.tpl` 增加编码前的“一句话人话价值检验（ELI5 Sanity Check）”以防止过度设计。
  - 更新 `skills/review/SKILL.md.tpl` 与 `SKILL.md` 的模式 B（审计与升级），要求重要风险汇报先用 1 句大白话说明后果，再给出精确文件路径与修复方案。

## [1.0.0] - 2026-11-28

### 新增

- **技能入口与参考手册**：创建 `skills/indie-dev-blueprint/SKILL.md`（包含新项目初始化、老项目诊断升级、单点接入三种执行模式）及 5 篇渐进式披露手册，覆盖五层 AI 定制边界（Rules / Skills / Hooks / MCP / Plugins）、SSOT + ADR 治理、原子 Git/发版/CI 实践、防规则腐烂原则与 7 种技术栈预设。
- **零依赖工具脚本**：实现 `init_project.mjs`（支持 `generic`、`node`、`python`、`rust`、`go`、`godot`、`mobile`、`--dry-run`、`--with-hooks`、`--no-ci`、`--force`）与 `check_repo_health.mjs`（检查上下文预算、代码块外 Markdown 断链、本机绝对路径泄露、`.env`/`.gitignore` 契约、私钥头、Skill Frontmatter、防规则腐烂启发式检测及可选多文件版本同步）。
- **黄金模板套件**：提供 `AGENTS.md`、`.editorconfig`、`.env.example`、`.gitignore` 片段、GitHub Actions CI、可选 Antigravity `hooks.json`、`repo-health` 配置、6 份 SSOT 文档（`SPEC`、`ARCHITECTURE`、`DECISIONS`、`TASKS`、`CHANGELOG`、`RUNBOOK`）、2 份 `.agents/rules/` 模板及 5 个项目级 SOP 技能（`spec`、`verify`、`review`、`doc-sync`、`release`）。
- **验证与文档体系**：补充基于 `node:test` 的自动化测试套件（`tests/blueprint.test.mjs`）、GitHub Actions CI 工作流（`.github/workflows/ci.yml`）、本仓自举 `AGENTS.md`、MIT `LICENSE` 与完整 `README.md`。
