# Indie Dev Blueprint (`indie-dev-blueprint`)

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Node.js](https://img.shields.io/badge/Node.js-%3E%3D18-339933.svg)](package.json)
[![Dependencies](https://img.shields.io/badge/Dependencies-Zero-brightgreen.svg)](package.json)
[![Agent Skill](https://img.shields.io/badge/Agent%20Skill-Antigravity%20%7C%20Claude%20Code%20%7C%20Codex%20%7C%20Cursor-black.svg)](skills/indie-dev-blueprint/SKILL.md)

> **English Overview**: **Indie Dev Blueprint** is a zero-dependency, cross-agent (`Antigravity`, `Claude Code`, `Codex`, `Cursor`) engineering skill and starter scaffold for solo developers building any software or game project (Web/SaaS, Desktop, CLI, Mobile, Godot). It establishes a clear five-layer AI customization architecture (**Rules / Skills / Hooks / MCP / Plugins**), a six-file **SSOT + ADR** documentation system, five project-level SOP skills (`spec`, `verify`, `review`, `doc-sync`, `release`), an idempotent CLI scaffolder (`init_project.mjs`), and a strict repository health guardrail (`check_repo_health.mjs`).

一套面向**任意软件与游戏项目**的独立开发者黄金工程蓝图与 AI 协作（`.agents/`）技能包：**零外部运行时依赖**，开箱提供项目初始化脚手架、跨端仓库健康检查门禁、SSOT 文档体系、轻量 ADR 决策日志与五层 AI 定制边界规范。

---

## 目录

- [30 秒大白话导览（ELI5）](#30-秒大白话导览eli5)
- [为什么需要 Indie Dev Blueprint](#为什么需要-indie-dev-blueprint)
- [核心设计理念（5 大工程支柱）](#核心设计理念5-大工程支柱)
- [五层 AI 定制架构与边界（含 MCP 安放准则）](#五层-ai-定制架构与边界含-mcp-安放准则)
- [黄金模板目录全景](#黄金模板目录全景)
- [5 个项目级 SOP 技能闭环](#5-个项目级-sop-技能闭环)
- [ELI5 结合原则：克制用法与禁区](#eli5-结合原则克制用法与禁区)
- [快速安装](#快速安装)
- [三大场景接入指南（初次搭建 / 老项目 / 升级更新）](#三大场景接入指南初次搭建--老项目--升级更新)
- [CLI 脚本参考（零外部依赖）](#cli-脚本参考零外部依赖)
- [本仓库自举与验证](#本仓库自举与验证)
- [开源许可](#开源许可)

---

## 30 秒大白话导览（ELI5）

如果不想先啃工程术语，可以把这套模板想象成**“给一人公司开小店准备的一整套标准化店务体系”**：

- **五层 AI 定制架构就像开店分工**：
  - **Rules（`AGENTS.md` / `.agents/rules/`）= 店规红线**：贴在墙上的“不能把食材放地上、不能泄露客人电话”，AI 店员每班都必须遵守。
  - **Skills（`.agents/skills/`）= 岗位操作手册**：只有要做某件事时才翻开，比如“打烊盘点怎么做、新菜上架先查啥”。
  - **Hooks（`.agents/hooks.json`）= 出餐安检门**：菜端出去前自动扫一眼有没有夹生或漏步骤，不看店员记性，机器硬卡关。
  - **MCP Servers = 外接的厨房设备与供应商**：收银机、冷链库、数据库；工具本身归店里或个人配置，**不塞进操作手册（`skills/`）里**。
  - **Plugins = 标准化加盟模块包**：如果某个外部系统既需要配专门设备（MCP），又要配套店规和手册，就打包成一个可一键开关的加盟包。
- **核心工程习惯一句话解释**：
  - **SSOT（单一数据源）**：菜价只写在价目表总账上，不抄五份贴满墙，避免涨价后客人在门口和收银台看到两个价格。
  - **ADR（`DECISIONS.md`）**：记账本背面写一句“当年为什么把冰柜放门外”，防止半年后新来的 AI 店员好心帮倒忙把它搬回去。
  - **不可变 Tag**：每发出一批货就贴死一张快递单号；哪批出了问题，照着单号原封不动找回当年那一箱。

---

## 为什么需要 Indie Dev Blueprint

独立开发者与 AI 编码助手高频协作时，项目往往会在几周内滑向五个常见陷阱：

1. **规则越写越胖，变成“规则坟场”**：把代码规范、操作步骤、临时计数、版本快照全塞进根文档，上下文爆仓且新规则互相打架。
2. **文档与代码两张皮**：设计稿、看板、README 各写一份数字，改一处忘三处，AI 新开会话就读到过期信息。
3. **缺少“第二双眼睛”与决策记忆**：单人开发没有同事做 PR Review，AI 也看不出“当年为什么加这条绕行逻辑”，一不小心就把刻意设计的防御代码“优化”掉了。
4. **软约束靠祈祷，硬事故靠手救**：没有 `.env.example`、没有断链/绝对路径巡检、没有不可变发布 Tag，出错时难以定位和回滚。
5. **MCP、Skills、Rules 混装一锅**：把个人本机路径、MCP 服务配置或几百兆通用技能直接提交进业务仓库，跨机器协作立刻报错。

**Indie Dev Blueprint** 把上述问题的工程解法沉淀为一套可一键落地的标准脚手架与自动化检查脚本。

---

## 核心设计理念（5 大工程支柱）

1. **真单一数据源（Pointer over Copy）**：架构与规则只写**长期不变的边界与指针**，易变数值与清单只留代码单一源，拒绝跨文档手抄快照。
2. **轻量 ADR（`DECISIONS.md`）防失忆**：把“为什么这么选、放弃了谁、何时推翻”写进 5 行决策记录，防止后续自己或 AI 拆掉“切斯特顿栅栏”。
3. **软规则降维成硬护栏**：凡是机器能 100% 确定性检查的红线（断链、本机绝对路径、`.env` 漏忽略、多文件版本漂移、上下文超限），统一下沉给 [`check_repo_health.mjs`](skills/indie-dev-blueprint/scripts/check_repo_health.mjs) 与 CI，不占 Prompt 篇幅。
4. **防规则腐烂（Anti-Rule-Rot）**：控制 `AGENTS.md` 与局部 Rule 的篇幅预算，支持自动扫描规则内的过期版本号/行数快照；每次真实故障复盘只沉淀成一条精准反模式或单测。
5. **四权分立与发布溯源**：**源码仓库（Git + 不可变 Tag） / 本机配置（本地忽略） / 密钥私钥（环境变量或密钥库） / 发布制品（Releases 或对象存储）**严格分离。

---

## 五层 AI 定制架构与边界（含 MCP 安放准则）

**先记住结论：MCP Server 不放进 `skills/` 目录里。** Rules、Skills、Hooks、MCP、Plugins 各自承担完全不同的职责：

| 层级 | 标准路径 | 核心职责（类比） | 加载/触发方式 | Git 入库建议 |
|---|---|---|---|---|
| **Rules** | `AGENTS.md`、`.agents/rules/*.md` | **宪章与红线**：不能做什么、接口契约、项目踩坑黑名单 | 常驻或按 `glob` / `model_decision` 自动注入 | **入库** |
| **Skills** | `.agents/skills/<name>/SKILL.md` | **SOP 操作手册**：某类任务的执行步骤、内置脚本与验收标准 | **按需渐进加载**（平时只暴露名称与 `description`） | **项目 SOP 入库**；通用专家技能放**全局** |
| **Hooks** | `.agents/hooks.json` | **生命周期硬拦截器**：命令前后自动巡检、未过门禁禁止收工 | Agent 事件同步执行（`PreToolUse` / `PostToolUse` / `Stop`） | **入库**（仅用仓内相对路径） |
| **MCP Servers** | `mcp_config.json` | **外部手脚与数据源**：把数据库、浏览器、编辑器、外部 API 暴露为工具 | 启动时连接并注册工具 | **不直接放业务仓**；放全局或封装进 Plugin |
| **Plugins** | `.agents/plugins/<name>/` 或全局 | **整包分发容器**：把 MCP + Rules + Skills + Hooks 打包并做命名空间隔离 | 启用插件时整套激活 | 团队/项目专属套件可入库 |

### 3 秒决策树：新能力应该放哪一层？

```mermaid
flowchart TD
    Q["新增一项 AI 能力或工程规范"] --> A{"需要连接外部软件/服务并提供工具吗？"}
    A -- "是" --> A1["配置 MCP Server<br/>个人通用放全局 ~/.gemini/config/mcp_config.json<br/>需随项目配套 Rule/Skill 一起分发则打包为 Plugin"]
    A -- "否" --> B{"能用脚本 100% 确定性拦截吗？"}
    B -- "是" --> B1["写检查脚本（如 check_repo_health.mjs）<br/>接入 CI / Git Hook / .agents/hooks.json"]
    B -- "否" --> C{"跨任务始终要遵守的红线或踩坑禁令吗？"}
    C -- "是" --> C1["写进 Rules<br/>全局铁律放 AGENTS.md · 局部约束放 .agents/rules/"]
    C -- "否" --> D["写进 Skill（SKILL.md）<br/>本仓专属工作流放 .agents/skills/ 入库<br/>跨项目通用领域专家技能放用户全局目录"]
```

> 深入机制与 Plugin 目录结构见 [五层定制边界参考手册](skills/indie-dev-blueprint/references/customization-layers.md)。

---

## 黄金模板目录全景

运行脚手架后，目标仓库将获得如下标准化工程结构（所有模板均可按业务裁剪）：

```text
<your-project>/
├── AGENTS.md                         # <100 行：跨工具唯一入口、文档导航、核心铁律与 SOP 路由
├── .editorconfig                     # 统一 UTF-8 / LF / 缩进，消除跨端假 diff
├── .env.example                      # 环境变量契约（真实值放本地 .env，严禁提交）
├── .gitignore                        # 忽略 .env/logs/构建产物，白名单跟踪本仓 5 个 SOP 技能
├── .github/
│   └── workflows/
│       └── ci.yml                    # 最小硬门禁：仓检脚本 + 对应技术栈构建测试
├── docs/                             # 6 份真 SSOT 文档（严禁增生分散小稿）
│   ├── SPEC.md                       # 做什么、给谁用、核心循环与 Non-Goals
│   ├── ARCHITECTURE.md               # 模块分层、永久不变量、验证入口
│   ├── DECISIONS.md                  # 轻量 ADR：为什么这么选 & 何时推翻
│   ├── TASKS.md                      # 当前焦点（<=3 项）+ 验收标准
│   ├── CHANGELOG.md                  # 里程碑摘要
│   └── RUNBOOK.md                    # 运行、发版、换机恢复与排障手册
└── .agents/
    ├── repo-health.json              # 仓检配置（行数上限、忽略目录、多文件版本联动）
    ├── hooks.json                    # （可选 --with-hooks）停机/命令后自动门禁模板（默认关闭）
    ├── scripts/
    │   └── check_repo_health.mjs     # 零依赖仓检脚本（断链 / 路径泄露 / 预算 / .env / 规则腐烂）
    ├── rules/
    │   ├── engineering-invariants.md # 按代码 glob 触发的不变量与 Never-Do 黑名单
    │   └── docs-and-compliance.md    # 按需触发的文档边界与依赖/许可红线
    └── skills/                       # 仅入库本仓强绑定 5 个全周期 SOP
        ├── <prefix>-spec/SKILL.md
        ├── <prefix>-verify/SKILL.md
        ├── <prefix>-review/SKILL.md
        ├── <prefix>-doc-sync/SKILL.md
        └── <prefix>-release/SKILL.md
```

---

## 5 个项目级 SOP 技能闭环

通用语言与框架专家技能（如 React、Rust、Godot、UI 设计）建议留在**个人全局技能目录**；业务仓库内仅维护一套轻量化、覆盖软件全生命周期的 5 个项目级 SOP：

| 技能 | 介入时机 | 核心动作 |
|---|---|---|
| **`<prefix>-spec`** | 开发前 | 对齐 `TASKS.md` 焦点、`SPEC.md` 边界与 `DECISIONS.md` 历史权衡，确认影响面、数据迁移/回滚与可机器验收标准后再写代码。 |
| **`<prefix>-verify`** | 开发后 | 运行 `check_repo_health.mjs --strict` 与项目标准测试命令，以真实退出码作为唯一过关依据。 |
| **`<prefix>-review`** | 提交/合并前 | 独立开发者自审（或交给独立 Subagent）：按 `git diff` 逐项审查不变量、安全/密钥边界、兼容性与负面测试覆盖度。 |
| **`<prefix>-doc-sync`** | 任务/里程碑收口 | 对照 `git diff --stat` 精准同步 6 份核心文档（日常任务完成只同步 `TASKS.md`，不刷 `CHANGELOG`），并顺手清理 `.agents/rules/` 中已过时的条文。 |
| **`<prefix>-release`** | 打包发布 | 干净工作区校验 → 单点升版与 `CHANGELOG` 整理 → 全量回归 → 验包/验签 → 不可变 Git Tag → 四权分立归档。 |

---

## ELI5 结合原则：克制用法与禁区

本模板有意识地把 **ELI5（Explain Like I'm 5，用毫无术语的大白话讲清本质）** 融入“**需要人类做判断和拍板**”的环节，同时严守工程精确性边界：

| 适用位置 | 具体落地方式 | 解决什么问题 |
|---|---|---|
| **模板概览（`README.md` / `docs/SPEC.md`）** | 提供“30 秒大白话导览”与“一句话大白话（ELI5）”栏目 | 让跨背景读者或合作者在 10 秒内看懂项目价值与架构轮廓。 |
| **需求起手（`<prefix>-spec`）** | 动笔前强制执行**“一句话人话价值检验（ELI5 Sanity Check）”** | 如果说不清“这步改动替谁解决了什么真实麻烦”，说明大概率在过度设计。 |
| **体检与自审（模式 B / `<prefix>-review`）** | 风险汇报采用**“先 1 句 ELI5 后果，再给精确文件路径与修复方案”** | 独立开发者跨栈排雷时不被术语淹没，一眼看懂“不改会出什么事”。 |

> **明确禁区（绝不引入 ELI5 的位置）**：
> - **`AGENTS.md` 与 `.agents/rules/`**：给 AI 严格执行的硬约束必须精确、无歧义，禁用比喻或科普长文挤占上下文预算。
> - **`check_repo_health.mjs` 报错与 CI 日志**：机器门禁必须输出确定性错误码、文件与行号，供脚本与流水线消费。

---

## 快速安装

### 方式 1：通过 `skills` CLI 一键安装（推荐）

```bash
# 安装到当前工作区或全局（按目标 Agent 平台自动识别）
npx skills add ghkkdb/indie-dev-blueprint
```

若仅安装在 Antigravity 全局（所有项目可用），或单独引入某个业务项目：

```bash
npx skills add ghkkdb/indie-dev-blueprint -a antigravity -y
```

### 方式 2：手动克隆 / 复制（适用于 Claude Code / Codex / Cursor 等任意支持 `SKILL.md` 的工具）

```bash
git clone https://github.com/ghkkdb/indie-dev-blueprint.git
```

将仓库内的 `skills/indie-dev-blueprint/` 目录整体复制到目标目录：
- **Antigravity 全局**：`~/.gemini/config/skills/indie-dev-blueprint/`
- **任意项目工作区**：`<your-project>/.agents/skills/indie-dev-blueprint/`
- **Claude Code / Codex**：分别复制到对应工具的全局或项目 `skills/indie-dev-blueprint/` 目录。

---

## 三大场景接入指南（初次搭建 / 老项目 / 升级更新）

根据项目当前所处阶段，选择对应的接入姿势。核心原则是：**新项目一次铺平骨架；老项目先审计、绝不盲覆；已接入项目只覆脚本、增量合并定制文件**。

### 场景 1：初次搭建新项目（从零起手）

适合刚建好空仓库、准备开始写第一行代码的场景。

1. **确认 3 项信息**：目标目录（`--target`）、项目名称与技能前缀（`--name` / `--prefix`）、技术栈预设（`--stack`：`generic` | `node` | `python` | `rust` | `go` | `godot` | `mobile`）。
2. **唤起 AI 对话（模式 A）**，或直接运行脚本先演练再落地：

   - **对话提示词示例**：
     > `用 indie-dev-blueprint 帮我初始化这个 <Node/Python/Godot> 项目的工程结构与 .agents/ 体系，项目名 <My App>，前缀 <myapp>`
   - **CLI 命令**：
     ```bash
     # 1) 先预览将生成的文件清单（不落盘）
     node <skill-dir>/scripts/init_project.mjs --target ../my-app --name "My App" --prefix myapp --stack node --dry-run

     # 2) 正式生成完整骨架（默认安全跳过已存在文件）
     node <skill-dir>/scripts/init_project.mjs --target ../my-app --name "My App" --prefix myapp --stack node
     ```
     > 需要启停门禁样例可追加 `--with-hooks`（默认 `enabled: false`）；已有自己的 CI 工作流可追加 `--no-ci`。

3. **初始化后必做 3 件事**：
   - 补齐 [`docs/SPEC.md`](skills/indie-dev-blueprint/resources/templates/docs/SPEC.md.tpl) 的定位与 Non-Goals、[`docs/ARCHITECTURE.md`](skills/indie-dev-blueprint/resources/templates/docs/ARCHITECTURE.md.tpl) 的模块分层；
   - 将 `.agents/skills/<prefix>-verify/SKILL.md` 里的测试命令替换为真实命令；若多文件并存版本号（如 `package.json` 与应用清单），在 `.agents/repo-health.json` 配好 `versionFiles`；
   - 运行严格门禁确认退出码为 `0`：
     ```bash
     node .agents/scripts/check_repo_health.mjs --root . --strict
     ```

---

### 场景 2：老项目接入（渐进审计，绝不盲覆已有文件）

适合已经有源码、文档、`.gitignore` 或 CI 的存量仓库。**铁律：先只读体检，严禁上来就加 `--force` 覆盖现有业务文件**（`init_project.mjs` 默认会自动跳过所有已存在文件）。

- **方式 A · AI 对话审计（推荐，对应模式 B）**：
  > `用 indie-dev-blueprint 审计我当前仓库的文档、Git 发布规范与 .agents/ 设计，先按 ELI5 说明风险后果，再给出不覆盖已有文件的最小改造方案`
- **方式 B · CLI 分步接入**：
  ```bash
  # 1) 先对老仓库做只读健康体检，摸清断链、绝对路径、.env 隐患与规则腐烂
  node <skill-dir>/scripts/check_repo_health.mjs --root .

  # 2) 预览哪些模板文件会被新建、哪些已有文件会被安全跳过
  node <skill-dir>/scripts/init_project.mjs --target . --name "Existing App" --prefix app --stack node --dry-run

  # 3) 补齐缺失文件（已有 CI 可加 --no-ci）
  node <skill-dir>/scripts/init_project.mjs --target . --name "Existing App" --prefix app --stack node --no-ci
  ```
- **老项目最常见的 2 处手动合并点**：
  1. **`.gitignore` 合并**：脚本检测到已有 `.gitignore` 时会自动跳过；请对照 [gitignore.snippet.tpl](skills/indie-dev-blueprint/resources/templates/gitignore.snippet.tpl)，把 `.env` / `.env.*`（反选 `!.env.example`）和 `/.agents/skills/*` 白名单片段手动并入原有 `.gitignore`。
  2. **现有文档渐进收敛**：不必一口气推翻旧笔记，可先保留原有结构，逐步将散落说明归拢进 `docs/` 下的 6 份 SSOT 文档。
- **方式 C · 轻量单点接入**：若暂时不想铺完整骨架，仅需把 [`check_repo_health.mjs`](skills/indie-dev-blueprint/scripts/check_repo_health.mjs) 复制到 `.agents/scripts/` 并按需引入 `docs/DECISIONS.md`（ADR）即可。

---

### 场景 3：已接入项目的更新与升级（同步新版蓝图，保留业务定制）

当你此前已经用本蓝图初始化了项目，如今 `indie-dev-blueprint` 发布了新版本（例如新增了门禁检查项或模板工作流），升级时**务必把仓库里的文件分成两类处理**：

| 文件类别 | 具体路径 | 升级策略 |
|---|---|---|
| **通用门禁脚本（无业务定制）** | `.agents/scripts/check_repo_health.mjs` | **直接覆盖更新**即可立即获得最新检测能力。 |
| **已含业务定制的文件** | `AGENTS.md`、`docs/*.md`、`.agents/repo-health.json`、`.agents/rules/*.md`、`.agents/skills/<prefix>-*/SKILL.md`、`.gitignore`、`.github/workflows/ci.yml` | **严禁使用 `init_project.mjs --force` 硬覆盖**！只对照新版模板做增量合并（`git diff` 审校）。 |

**标准升级 5 步**：

1. **更新全局/本地安装好的蓝图技能**：
   ```bash
   # 若通过 skills CLI 安装，重新拉取最新版本
   npx skills add ghkkdb/indie-dev-blueprint

   # 若通过 git clone 安装，在克隆目录拉取最新提交
   git pull origin main
   ```
2. **确认目标项目工作区干净**：先在目标仓库执行 `git status --short`，确保没有未提交的临时改动混进升级 diff。
3. **执行升级（二选一）**：
   - **AI 对话增量升级（推荐）**：
     > `indie-dev-blueprint 已更新到最新版，请参照最新 SKILL.md 与 templates/ 对比我当前仓库的 .agents/ 与 docs/，直接更新 check_repo_health.mjs，对其余已定制文件只做保留业务逻辑的增量合并`
   - **手动 CLI 升级**：
     ```bash
     # a) 直接同步最新的零依赖仓检脚本
     cp <skill-dir>/scripts/check_repo_health.mjs .agents/scripts/check_repo_health.mjs

     # b) 用 --dry-run 看一眼新版是否新增了以前没有的模板文件（只补缺，不加 --force）
     node <skill-dir>/scripts/init_project.mjs --target . --dry-run

     # c) 对照本仓库 CHANGELOG.md 与目标模板 diff，按需把新章节/新约束合并进已有文件
     ```
     版本变更清单见 [CHANGELOG.md](CHANGELOG.md)。
4. **全量门禁复核**：升级后在目标仓库跑一遍严格仓检与项目测试，排查新版脚本新检出的历史隐患（如子目录 `.env.*` 或源码私钥头）：
   ```bash
   node .agents/scripts/check_repo_health.mjs --root . --strict
   ```
5. **独立原子提交**：确认 `git diff` 无误后，单独提交一次 `chore(agents): upgrade indie-dev-blueprint guardrails` 留痕。

---

## CLI 脚本参考（零外部依赖）

所有脚本均仅使用 Node.js 18+ 内置标准库（`<skill-dir>` 为技能安装目录，如 `skills/indie-dev-blueprint` 或 `~/.gemini/config/skills/indie-dev-blueprint`）。

### 1. `init_project.mjs` —— 项目脚手架生成器

```bash
# 先预览计划生成的文件（不落盘）
node <skill-dir>/scripts/init_project.mjs --target ../my-app --name "My App" --prefix myapp --stack node --dry-run

# 正式生成完整骨架（默认安全跳过已存在文件，不误覆）
node <skill-dir>/scripts/init_project.mjs --target ../my-app --name "My App" --prefix myapp --stack node
```

| 参数 | 默认值 | 说明 |
|---|---|---|
| `--target <dir>` | `.` | 目标项目根目录 |
| `--name <title>` | 目标目录名 | 项目展示名称（写入 `AGENTS.md` 与文档标题） |
| `--prefix <slug>` | 自动提取小写 slug | 5 个项目级 SOP 技能前缀（生成 `<prefix>-spec` 等） |
| `--stack <name>` | `generic` | 技术栈预设：`generic` \| `node` \| `python` \| `rust` \| `go` \| `godot` \| `mobile` |
| `--with-hooks` | `false` | 额外生成 Antigravity 风格的 `.agents/hooks.json` 启停门禁示例（默认 `enabled: false`；Claude Code 等其他宿主可复用内层命令并按宿主规范微调外层字段） |
| `--no-ci` | `false` | 跳过生成 `.github/workflows/ci.yml` |
| `--dry-run` | `false` | 仅打印操作清单，不写入磁盘 |
| `--force` | `false` | 覆盖已存在文件（谨慎使用，已接入项目升级禁用） |

7 种内置技术栈预设详情见 [技术栈预设速查](skills/indie-dev-blueprint/references/stack-presets.md)。

### 2. `check_repo_health.mjs` —— 仓库健康与防腐烂门禁

```bash
# 在任意仓库运行严格检查（警告也视为失败）
node .agents/scripts/check_repo_health.mjs --root . --strict

# 输出机器可读 JSON 报告（适合 CI 或 Hook 消费）
node .agents/scripts/check_repo_health.mjs --root . --strict --json
```

**内置 7 项确定性检查**：
1. **上下文预算**：检查 `AGENTS.md`（默认 `<= 120` 行）与 `.agents/rules/*.md`（默认 `<= 80` 行）行数及 `24 KB` 字节上限。
2. **Markdown 链接完整性**：忽略围栏代码块与行内代码后，校验本地相对链接真实存在，拦截 `file://` URI、逃逸出仓链接及指向 `logs/` `.tools/` `tmp/` 的临时路径。
3. **本机绝对路径泄露**：检测正文中误留的 Windows 盘符路径、`/Users/<name>/` 或 `/home/<name>/`。
4. **密钥与 `.env` 契约**：逐文件校验根目录及子目录 `.env` / `.env.*` 是否被对应层级 `.gitignore` 真实忽略，并提示补齐 `.env.example`；同时扫描文档、配置、密钥文件与常见源码中的私钥头（自动跳过已被 `.gitignore` 正确忽略的本地 `.env*`）。如需检测第三方 API Token 熵值或历史提交泄露，建议搭配 `gitleaks` 或 GitHub Secret Scanning 等专用工具。
5. **Skill Frontmatter 与路由完整性校验**：确保 `.agents/skills/*` 与 `skills/*` 均具备合法 `SKILL.md` 及非空 `name`、`description`；若存在 `AGENTS.md`，对入库项目技能未在 `AGENTS.md` 挂出路由链接或提及名称时发出 `UNROUTED_SKILL` 警告（已被 `.gitignore` 忽略的工作区本地技能自动跳过）。
6. **防规则腐烂（Anti-Rule-Rot）**：在 Rules 与 `SKILL.md` 正文中检出易过时的硬编码行数快照与 `vX.Y.Z` 版本号警告。
7. **多文件版本联动（可选）**：在 `.agents/repo-health.json` 配置 `versionFiles`（`path` + `regex`），自动校验多份清单文件的版本号完全一致。

---

## 本仓库自举与验证

本仓库本身严格遵循该黄金模板进行维护（[AGENTS.md](AGENTS.md) · [CHANGELOG.md](CHANGELOG.md) · [CI 工作流](.github/workflows/ci.yml) · [仓检配置](.agents/repo-health.json)，其中 `versionFiles` 自举校验 `package.json` 与 `SKILL.md` 版本号同步）。

在仓库根目录运行：

```bash
# 运行完整自动化测试套件（脚手架幂等性、7 种技术栈、健康检查正反用例与本仓自检）
npm test

# 对本仓库执行严格健康门禁
npm run lint
```

完整测试用例实现见 [`tests/blueprint.test.mjs`](tests/blueprint.test.mjs)；5 篇延伸设计手册位于：
- [五层定制边界（Rules / Skills / Hooks / MCP / Plugins）](skills/indie-dev-blueprint/references/customization-layers.md)
- [文档 SSOT 与轻量 ADR（DECISIONS.md）](skills/indie-dev-blueprint/references/docs-ssot-and-adr.md)
- [Git 工作流、不可变 Tag、CI 与四权分立](skills/indie-dev-blueprint/references/git-release-and-ci.md)
- [上下文预算、软规则下沉与防规则腐烂](skills/indie-dev-blueprint/references/anti-rule-rot.md)
- [七种技术栈预设说明](skills/indie-dev-blueprint/references/stack-presets.md)

---

## 开源许可

本项目采用 [MIT License](LICENSE) 开源，欢迎在个人或商业软件/游戏项目中自由使用、定制与二次分发。
