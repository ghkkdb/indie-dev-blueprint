# === 独立开发者黄金模板通用忽略规则 ===
logs/
tmp/
builds/
.DS_Store
Thumbs.db

# 密钥与本机环境（契约保留 .env.example）
.env
.env.*
!.env.example

# 本机工具链与编辑器缓存
.tools/
.vscode/
.idea/

# AI 定制体系白名单：仅跟踪本仓 SOP 技能与规则，不提交外部通用技能体积
/.agents/skills/*
!/.agents/skills/{{SKILL_PREFIX}}-spec/
!/.agents/skills/{{SKILL_PREFIX}}-verify/
!/.agents/skills/{{SKILL_PREFIX}}-review/
!/.agents/skills/{{SKILL_PREFIX}}-doc-sync/
!/.agents/skills/{{SKILL_PREFIX}}-release/

# === 技术栈专属忽略（{{STACK}}） ===
{{STACK_GITIGNORE}}
