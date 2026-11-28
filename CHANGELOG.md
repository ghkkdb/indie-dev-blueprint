# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.0.0] - 2026-11-28

### Added

- **Skill Entry & Manuals**: Created `skills/indie-dev-blueprint/SKILL.md` with three execution modes (Bootstrap, Audit & Upgrade, Individual Guardrail) and five progressive-disclosure manuals covering five-layer AI customization boundaries (Rules / Skills / Hooks / MCP / Plugins), SSOT + ADR governance, atomic Git/release/CI practices, anti-rule-rot principles, and seven stack presets.
- **Zero-Dependency Tooling**: Implemented `init_project.mjs` (supports `generic`, `node`, `python`, `rust`, `go`, `godot`, `mobile`, `--dry-run`, `--with-hooks`, `--no-ci`, `--force`) and `check_repo_health.mjs` (checks context budget, Markdown links outside code blocks, machine-absolute path leaks, `.env`/`.gitignore` contracts, private key headers, skill frontmatter, anti-rule-rot heuristics, and optional multi-file version sync).
- **Starter Template Suite**: Added templates for `AGENTS.md`, `.editorconfig`, `.env.example`, `.gitignore` snippet, GitHub Actions CI, optional Antigravity `hooks.json`, `repo-health` config, 6 SSOT docs (`SPEC`, `ARCHITECTURE`, `DECISIONS`, `TASKS`, `CHANGELOG`, `RUNBOOK`), 2 `.agents/rules/` templates, and 5 project-level SOP skills (`spec`, `verify`, `review`, `doc-sync`, `release`).
- **Verification & Documentation**: Added `node:test` automated test suite (`tests/blueprint.test.mjs`), GitHub Actions CI workflow (`.github/workflows/ci.yml`), dogfooded root `AGENTS.md`, MIT `LICENSE`, and comprehensive `README.md`.
