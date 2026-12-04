# {{PROJECT_NAME}} · AI 协作入口

> 技术栈：`{{STACK}}` · 本文件为跨工具唯一协作入口，保持精简（建议 `< 100` 行），不写易变数字快照。

## 文档导航（单一数据源）

- [产品规格（SPEC）](docs/SPEC.md)：定位、核心能力、范围边界与 Non-Goals。
- [系统架构（ARCHITECTURE）](docs/ARCHITECTURE.md)：模块分层、数据流、永久不变量与验证入口。
- [决策记录（DECISIONS）](docs/DECISIONS.md)：轻量 ADR，记录重要架构/权衡取舍与推翻条件。
- [任务看板（TASKS）](docs/TASKS.md)：当前焦点（限 3 项）、验收标准与短期队列。
- [里程碑日志（CHANGELOG）](docs/CHANGELOG.md)：版本里程碑摘要（不记流水账）。
- [运行与发版手册（RUNBOOK）](docs/RUNBOOK.md)：本地配置、构建、发版、换机恢复与排障。

## 核心工程铁律

1. **先读后改，守住不变量**：修改模块前先确认 [ARCHITECTURE.md](docs/ARCHITECTURE.md) 中的永久不变量与 [DECISIONS.md](docs/DECISIONS.md) 中的既有权衡。
2. **机器门禁为准**：任何功能或结构改动后，必须执行 `{{VERIFY_COMMAND}}` 与 `{{LINT_COMMAND}}`，以真实退出码为准；未实际运行不得声称通过。
3. **凭据与本机路径零入库**：密钥走本地 `.env`（契约见 [`.env.example`](.env.example)），文档与规则禁止出现本机绝对路径或临时日志链接。
4. **收口同步**：每完成 [TASKS.md](docs/TASKS.md) 中的一项任务、达到里程碑或变更架构契约后，主动通过 `{{SKILL_PREFIX}}-doc-sync` 同步进度与受影响文档并清理过时规则（日常小步仅更新 `TASKS.md`，不向 `CHANGELOG.md` 写流水账）。

## 技能路由（按需调用，每次只选一个主专家）

- **项目工程 SOP（`.agents/skills/` 入库）**：[`{{SKILL_PREFIX}}-spec`](.agents/skills/{{SKILL_PREFIX}}-spec/SKILL.md)（改前对齐看板与边界）；[`{{SKILL_PREFIX}}-verify`](.agents/skills/{{SKILL_PREFIX}}-verify/SKILL.md)（改后测试与仓检）；[`{{SKILL_PREFIX}}-review`](.agents/skills/{{SKILL_PREFIX}}-review/SKILL.md)（提审前独立自审）；[`{{SKILL_PREFIX}}-doc-sync`](.agents/skills/{{SKILL_PREFIX}}-doc-sync/SKILL.md)（任务/里程碑同步文档）；[`{{SKILL_PREFIX}}-release`](.agents/skills/{{SKILL_PREFIX}}-release/SKILL.md)（打包、Tag 与归档）。
- **常用领域专家（用户全局目录 / 插件，按项目按需增删）**：`<领域名>`：`<skill-name>`（`<一句话适用场景与边界>`）。
