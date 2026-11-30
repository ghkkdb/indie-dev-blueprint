# 技术栈预设速查（Stack Presets）

`scripts/init_project.mjs` 通过 `--stack <name>` 为常见软件与游戏项目预填合理的校验命令、忽略规则、Glob 与 GitHub Actions 步骤。

| `--stack` | 适用项目 | 默认验证命令（`VERIFY_COMMAND`） | 默认代码 Glob | `.gitignore` 重点增量 |
|---|---|---|---|---|
| `generic` | 通用工具 / 多语言混合 | `<填入你的项目测试命令>` | `src/**/*, scripts/**/*` | `out/`, `dist/`, `build/` |
| `node` | Web / SaaS / CLI / TS / JS | `npm test` | `src/**/*, scripts/**/*, tests/**/*, package.json` | `node_modules/`, `.next/`, `coverage/` |
| `python` | 后端 / 数据 / AI / 脚本工具 | `pytest` | `src/**/*, app/**/*, tests/**/*, pyproject.toml` | `.venv/`, `__pycache__/`, `.pytest_cache/`, `*.py[cod]` |
| `rust` | 高性能服务 / CLI / 系统工具 | `cargo test` | `src/**/*, tests/**/*, Cargo.toml` | `target/` |
| `go` | 微服务 / CLI / 网络工具 | `go test ./...` | `cmd/**/*, internal/**/*, pkg/**/*, go.mod` | `bin/`, `coverage.out` |
| `godot` | Godot 4 2D/3D 游戏 | `godot --headless --path . --import && godot --headless --path . --script res://tests/run_tests.gd` | `scripts/**/*.gd, scenes/**/*.tscn, project.godot` | `.godot/`, `*.apk`, `*.aab`, `*.keystore`, `*.jks` |
| `mobile` | Android / iOS / Flutter / 跨端 App | `<填入原生或跨端测试命令，如 ./gradlew test>` | `src/**/*, android/**/*, ios/**/*, lib/**/*` | `*.apk`, `*.aab`, `*.ipa`, `*.keystore`, `*.jks`, `.gradle/` |

## 初始化后定制建议

1. 脚手架生成后，先打开 `docs/ARCHITECTURE.md` 与 `.agents/skills/<prefix>-verify/SKILL.md`，将通用占位命令替换为本仓库真实的构建、类型检查与测试命令。
2. 如项目有多个版本号来源（如 `package.json` + 清单文件 + 客户端配置），在 `.agents/repo-health.json` 的 `versionFiles` 中配置捕获正则，交给 `check_repo_health.mjs` 自动校验同步。
3. 游戏或含大量未导入原图的项目，记得在参考素材目录放入 `.gdignore`（Godot）或相应构建忽略标记，防止打包脚本扫描无关资源。
