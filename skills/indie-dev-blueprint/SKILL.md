---
name: indie-dev-blueprint
description: >-
  Bootstrap, audit, or upgrade any software or game repository using the Indie
  Developer Golden Template: five-layer AI customization architecture (Rules /
  Skills / Hooks / MCP / Plugins), six SSOT docs + lightweight ADRs, executable
  repo health guardrails, atomic Git/release SOPs, and CI. Use when initializing
  a new project skeleton, structuring .agents/ directories, checking Rules vs
  Skills vs Hooks vs MCP vs Plugins boundaries, or auditing an existing repo for
  doc drift, broken links, secret hygiene, and rule rot.
license: MIT
compatibility: Node.js 18+ (zero external dependencies). Cross-tool compatible (Antigravity, Claude Code, Codex, Cursor).
metadata:
  author: ghkkdb
  version: "1.2.1"
---

# Indie Dev Blueprint · 独立开发者黄金工程蓝图

套用这套跨软件通用的工程与 `.agents/` 治理体系，用**真单一数据源文档 + 五层 AI 定制边界 + 可执行护栏脚本**替代口头纪律。

## 执行模式选择（先识别用户意图）

### 模式 A：从零初始化新项目（Bootstrap）

1. **确认 3 项最小输入**（缺失再问，勿臆造）：
   - 目标仓库目录（`--target`）
   - 项目展示名与项目级技能前缀（`--name`、`--prefix`）
   - 技术栈预设（`--stack`：`generic` | `node` | `python` | `rust` | `go` | `godot` | `mobile`）
2. **先演练再落地**：
   ```bash
   node ./scripts/init_project.mjs --target <dir> --name "<name>" --prefix <prefix> --stack <stack> --dry-run
   node ./scripts/init_project.mjs --target <dir> --name "<name>" --prefix <prefix> --stack <stack>
   ```
   - 如需要启停门禁样例，可追加 `--with-hooks`（生成 Antigravity 格式模板且默认 `enabled: false`，需审核后启用；若用其他宿主请按其规范微调外层字段）；已有其他 CI 时可传 `--no-ci`。
3. **贴合业务定制**：
   - 补全 `docs/SPEC.md` 定位与 Non-Goals、`docs/ARCHITECTURE.md` 模块分层及 `.agents/skills/<prefix>-verify/SKILL.md` 真实测试命令，并按需在 `AGENTS.md` 的「技能路由」区补充本项目常用的领域/全局专家技能名与一句话边界（不写本机路径）。
   - 若多文件并存版本号（如 `package.json` 与应用清单），在 `.agents/repo-health.json` 配置 `versionFiles` 自动联动校验；生成的 `docs/CHANGELOG.md` 与 `<prefix>-release` 默认使用中文 `[未发布]` / `新增` 标题。
   - 若项目含外部服务或编辑器桥接，严格遵循 [五层定制边界](./references/customization-layers.md)：**MCP 不放入 `skills/`**（个人通用放全局配置，项目成套能力封装进 Plugin）。
4. **运行门禁验收**：执行 `node <target>/.agents/scripts/check_repo_health.mjs --root <target> --strict`，确认退出码 `0`。

### 模式 B：诊断与渐进升级现有项目（Audit & Upgrade）

1. **只读摸底**：盘点现有目录、Git 提交/Tag 习惯、文档分布、`.agents/` 内容与 CI 配置。
2. **运行健康巡检**：
   ```bash
   node ./scripts/check_repo_health.mjs --root <target>
   ```
3. **按五维清单审计现状**：
   - **Git 与发布溯源**：是否缺少发布 Tag、存在超大混合提交、缺少 `.editorconfig` / `.env.example`，或根目录/子目录 `.env` / `.env.*` 未被 `.gitignore` 真实忽略（见 [Git、CI 与四权分立](./references/git-release-and-ci.md)）。
   - **文档真 SSOT 与 ADR**：是否多处手抄易变计数/版本号导致漂移、缺少决策原因记录 `DECISIONS.md`（见 [SSOT 与轻量 ADR](./references/docs-ssot-and-adr.md)）。
   - **AI 定制层级边界**：是否把通用专家技能锁死在业务仓文档、把 MCP 混入技能目录、或缺少独立 `review` / `release` SOP（见 [五层定制边界](./references/customization-layers.md)）。
   - **上下文预算与规则腐烂**：`AGENTS.md` 或 Rules 是否超长、写死了过时版本/行数快照、或可用脚本自动拦截的红线仍在靠文字祈祷（见 [上下文预算与防规则腐烂](./references/anti-rule-rot.md)）。
   - **测试分层**：是否把毫秒单测、集成回归与重型仿真/截图混成巨石测试脚本。
4. **提出按 ROI 排序的最小升级方案（ELI5 后果先行）**：
   - 汇报每项风险时，先用 **1 句 ELI5 大白话**说清“不改会出什么事”，再给出精确的工程改法与对应命令（如先补不可变 Tag / `.env.example` / `check_repo_health.mjs` 硬门禁，再清理规则漂移与拆分文档）；
   - **克制边界**：ELI5 仅用于与人类对齐价值和风险，严禁用比喻弱化 `AGENTS.md`、`.agents/rules/` 或门禁脚本的精确条文；
   - **未经确认绝不直接覆盖已有文件**（调用 `init_project.mjs` 默认安全跳过已存在文件）。

### 模式 C：按需单点接入（Individual Guardrail / SOP）

- 仅需文档断链、绝对路径、上下文预算与密钥契约巡检：复制 [`check_repo_health.mjs`](./scripts/check_repo_health.mjs) 至目标仓 `.agents/scripts/`（内置根/子目录 `.env*` `.gitignore` 校验与文档/配置/密钥/常见源码私钥头扫描，第三方 API Token 熵值检测建议搭配 `gitleaks` 或 GitHub Secret Scanning），必要时配 `.agents/repo-health.json` 的 `versionFiles` 联动校验多文件版本号。
- 仅需补齐单项模板（如 `DECISIONS.md`、`hooks.json` 或 `<prefix>-review`）：按需从 `resources/templates/` 抽取对应模板填入。

---

## 按需查阅参考手册（渐进式披露）

- [五层定制边界（Rules / Skills / Hooks / MCP / Plugins）](./references/customization-layers.md)
- [文档 SSOT 与轻量 ADR（DECISIONS.md）](./references/docs-ssot-and-adr.md)
- [Git 工作流、不可变 Tag、CI 与四权分立](./references/git-release-and-ci.md)
- [上下文预算、软规则下沉与防规则腐烂](./references/anti-rule-rot.md)
- [七种技术栈预设说明（Stack Presets）](./references/stack-presets.md)

## 完成前统一验证门禁

任何生成、迁移或改造完成后，必须实际运行目标仓库的测试命令与仓检门禁：

```bash
node <target>/.agents/scripts/check_repo_health.mjs --root <target> --strict
```

只有退出码为 `0` 且输出 `REPO_HEALTH_OK` 时方可汇报完成；若目标环境缺少运行时工具，必须明示验证受阻。
