# AI 定制五层架构与边界（Rules / Skills / Hooks / MCP / Plugins）

把不同性质的工程知识放进正确的层级，才能既省模型上下文、又避免“规则失控”。

---

## 1. 五层职责总览

| 层级 | 标准位置 | 核心职责（类比） | 加载/触发机制 | Git 归属策略 |
|---|---|---|---|---|
| **Rules** | `AGENTS.md`、`.agents/rules/*.md` | **宪章与红线**：不能做什么、代码规范、隐性不变量 | 常驻或按 `glob` / `model_decision` 自动注入 | **入库** |
| **Skills** | `.agents/skills/<name>/SKILL.md` | **SOP 操作手册**：某类任务的执行步骤、脚本与验收标准 | **按需渐进加载**（平时只暴露名称与 `description`） | 项目专属 SOP **入库**；通用专家技能放**全局** |
| **Hooks** | `.agents/hooks.json` | **生命周期硬拦截器**：命令前后自动检查、阻止未验收结束 | Agent 事件同步触发（`PreToolUse`/`PostToolUse`/`Stop`） | **入库**（仅用相对路径） |
| **MCP Servers** | `mcp_config.json` | **外部手脚与数据源**：连接数据库、API、浏览器、本地编辑器 | 启动时连接并暴露为可调用工具 | **不直接放业务仓**；放全局配置或封装进 Plugin |
| **Plugins** | `.agents/plugins/<name>/` 或全局 | **整包分发单元**：把 MCP + Rules + Skills + Hooks 打包并命名空间隔离 | 启用插件时整套激活，禁用时整套卸载 | 团队/项目专属套件可入库 |

> **Hooks 跨宿主说明**：模板 `resources/templates/hooks.example.json` 按 Antigravity 的 `.agents/hooks.json` 格式编写（默认 `enabled: false`）。若使用 Claude Code 等其他宿主（如 `settings.json` 中的 `hooks`），只需按宿主规范调整外层 JSON 字段，内层直接复用同一条可移植脚本命令即可。

---

## 2. MCP 不放进 `skills/`：正确安放与协作方式

1. **个人通用 MCP**（GitHub、只读数据库、浏览器、Figma、IDE/编辑器桥接）：
   - 放在用户全局配置（例如 `~/.gemini/config/mcp_config.json`）。因为端口、本机路径与凭据因设备而异，不应污染业务仓库。
2. **项目/团队强绑定的能力套件**（需要连特定内部服务，且配套固定规则与操作步骤）：
   - 打包为 **Plugin**（放在 `.agents/plugins/<plugin-name>/`）：
     ```text
     .agents/plugins/<plugin-name>/
     ├── plugin.json        # 必填清单
     ├── mcp_config.json    # 该插件自带 MCP Server（凭据走环境变量）
     ├── hooks.json         # 必须位于插件根目录
     ├── rules/AGENTS.md    # 插件规则
     └── skills/<name>/     # 教 Agent 怎么正确操作该 MCP 的 Skill
         └── SKILL.md
     ```
3. **分工配合**：**MCP 提供能力（工具与资源）**，**Skill 编排步骤（先查什么、禁令是什么、怎么验收）**。

---

## 3. 项目级 vs 全局级 Skills 的分界线

- **项目级 `.agents/skills/`（建议 `.gitignore` 白名单入库）**：只放**换个仓库就无法复用**的 5 个工程 SOP：
  1. `<prefix>-spec`（开发前需求与边界对齐）
  2. `<prefix>-verify`（改后验证与仓检）
  3. `<prefix>-review`（提审前独立自审）
  4. `<prefix>-doc-sync`（里程碑文档与规则同步）
  5. `<prefix>-release`（发版、Tag 与制品归档）
- **用户全局目录（不进业务 Git）**：放跨项目通用的语言、框架、UI、数学、领域专家技能，不要将其提交进业务仓或在多份文档里重复硬编码；推荐仅在 `AGENTS.md` 的「技能路由（按需调用，每次只选一个主专家）」区单点按领域列出常用全局技能/插件的名称与一句话适用边界（不写本机路径），实现全项目技能一页总览。

---

## 4. 3 秒决策树（新能力该放哪一层？）

1. 它连接外部软件/服务并提供工具调用吗？→ **MCP**（个人放全局；成套分发封装进 **Plugin**）。
2. 它是必须 100% 确定性拦截、绝不能靠 AI 自觉记住的规则吗？→ **脚本 + Hooks / Git Hook / CI**。
3. 它是跨任务持续生效的红线、边界或项目反模式吗？→ **Rules**（核心铁律放 `AGENTS.md`，局部约束放 `.agents/rules/`）。
4. 它是某类任务才需要的多步骤操作流程吗？→ **Skill**（项目专属入库，跨项目通用放全局）。
