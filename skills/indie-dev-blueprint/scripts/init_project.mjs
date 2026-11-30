#!/usr/bin/env node

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';

const SCRIPT_DIR = path.dirname(fileURLToPath(import.meta.url));
const TEMPLATE_DIR = path.resolve(SCRIPT_DIR, '..', 'resources', 'templates');

export const STACK_PRESETS = {
  generic: {
    verifyCommand: '<填入你的项目测试命令>',
    lintCommand: 'node .agents/scripts/check_repo_health.mjs --root . --strict',
    codeGlobs: 'src/**/*, scripts/**/*',
    stackGitignore: 'out/\ndist/\nbuild/',
    ciSetupBlock: `      - name: Configure runtime
        run: echo "Configure toolchain for your stack in .github/workflows/ci.yml"`,
    ciTestStep: `      - name: Run project verification
        run: echo "Replace this step with your real project test command"`,
  },
  node: {
    verifyCommand: 'npm test',
    lintCommand: 'node .agents/scripts/check_repo_health.mjs --root . --strict',
    codeGlobs: 'src/**/*, scripts/**/*, tests/**/*, package.json',
    stackGitignore: 'node_modules/\n.next/\ncoverage/\nnpm-debug.log*',
    ciSetupBlock: `      - uses: actions/setup-node@v4
        with:
          node-version: "22"`,
    ciTestStep: `      - name: Install dependencies (if lockfile exists)
        run: if [ -f package-lock.json ]; then npm ci; elif [ -f package.json ]; then npm install --no-audit --no-fund; fi
      - name: Run tests
        run: npm test --if-present`,
  },
  python: {
    verifyCommand: 'pytest',
    lintCommand: 'node .agents/scripts/check_repo_health.mjs --root . --strict',
    codeGlobs: 'src/**/*, app/**/*, tests/**/*, pyproject.toml',
    stackGitignore: '.venv/\nvenv/\n__pycache__/\n*.py[cod]\n.pytest_cache/\n.ruff_cache/',
    ciSetupBlock: `      - uses: actions/setup-python@v5
        with:
          python-version: "3.12"`,
    ciTestStep: `      - name: Run pytest
        run: |
          python -m pip install --upgrade pip
          if [ -f requirements.txt ]; then pip install -r requirements.txt; fi
          if [ -d tests ]; then pytest; else echo "Add tests under tests/ to enable pytest"; fi`,
  },
  rust: {
    verifyCommand: 'cargo test',
    lintCommand: 'node .agents/scripts/check_repo_health.mjs --root . --strict',
    codeGlobs: 'src/**/*, tests/**/*, Cargo.toml',
    stackGitignore: 'target/\nCargo.lock.bak',
    ciSetupBlock: `      - uses: dtolnay/rust-toolchain@stable`,
    ciTestStep: `      - name: Run cargo test
        run: cargo test`,
  },
  go: {
    verifyCommand: 'go test ./...',
    lintCommand: 'node .agents/scripts/check_repo_health.mjs --root . --strict',
    codeGlobs: 'cmd/**/*, internal/**/*, pkg/**/*, go.mod',
    stackGitignore: 'bin/\ncoverage.out',
    ciSetupBlock: `      - uses: actions/setup-go@v5
        with:
          go-version: "1.23"`,
    ciTestStep: `      - name: Run go test
        run: go test ./...`,
  },
  godot: {
    verifyCommand: 'godot --headless --path . --import && godot --headless --path . --script res://tests/run_tests.gd',
    lintCommand: 'node .agents/scripts/check_repo_health.mjs --root . --strict',
    codeGlobs: 'scripts/**/*.gd, scenes/**/*.tscn, project.godot',
    stackGitignore: '.godot/\n*.apk\n*.aab\n*.keystore\n*.jks',
    ciSetupBlock: `      - name: Configure Godot headless runner
        run: echo "Install or cache your target Godot 4 console binary for CI verification"`,
    ciTestStep: `      - name: Headless Godot verification placeholder
        run: echo "Run: godot --headless --path . --import && godot --headless --path . --script res://tests/run_tests.gd"`,
  },
  mobile: {
    verifyCommand: '<填入原生或跨端测试命令，如 ./gradlew test>',
    lintCommand: 'node .agents/scripts/check_repo_health.mjs --root . --strict',
    codeGlobs: 'src/**/*, android/**/*, ios/**/*, lib/**/*',
    stackGitignore: '*.apk\n*.aab\n*.ipa\n*.keystore\n*.jks\n.gradle/',
    ciSetupBlock: `      - name: Configure mobile toolchain
        run: echo "Add setup-java / Android SDK / Flutter / Xcode steps matching your app"`,
    ciTestStep: `      - name: Run mobile tests
        run: echo "Replace with your mobile test suite command"`,
  },
};

function printHelp() {
  const validStacks = Object.keys(STACK_PRESETS).join(' | ');
  console.log(`Usage: node init_project.mjs [options]

Scaffold an Indie Dev Blueprint (.agents/ + SSOT docs + guardrails + CI) into a target project.

Options:
  --target <dir>    Target project directory (default: ".")
  --name <title>    Display project name (default: basename of target directory)
  --prefix <slug>   Skill name prefix (default: slug derived from target directory)
  --stack <name>    Tech stack preset: ${validStacks} (default: "generic")
  --with-hooks      Also create .agents/hooks.json (disabled by default until reviewed)
  --no-ci           Skip generating .github/workflows/ci.yml
  --dry-run         Preview planned operations without writing files
  --force           Overwrite existing files
  -h, --help        Show this help message
`);
}

function slugifyPrefix(rawName) {
  const slug = rawName
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return slug || 'proj';
}

function renderTemplate(templateRelPath, vars) {
  const tplPath = path.join(TEMPLATE_DIR, templateRelPath);
  let content = fs.readFileSync(tplPath, 'utf8');
  for (const [key, value] of Object.entries(vars)) {
    content = content.replaceAll(`{{${key}}}`, String(value));
  }
  const leftover = content.match(/\{\{[A-Z0-9_]+\}\}/);
  if (leftover) {
    throw new Error(`Unreplaced template placeholder ${leftover[0]} in ${templateRelPath}`);
  }
  return content;
}

export function initProject(options = {}) {
  const targetDir = path.resolve(options.target || '.');
  const stack = options.stack || 'generic';
  if (!Object.hasOwn(STACK_PRESETS, stack)) {
    throw new Error(`Unknown stack "${stack}". Valid stacks: ${Object.keys(STACK_PRESETS).join(', ')}`);
  }

  const preset = STACK_PRESETS[stack];
  const defaultBase = path.basename(targetDir);
  const projectName = options.name || defaultBase;
  const skillPrefix = slugifyPrefix(options.prefix || defaultBase);
  const today = new Date().toISOString().slice(0, 10);
  const dryRun = Boolean(options.dryRun);
  const force = Boolean(options.force);
  const withHooks = Boolean(options.withHooks);
  const includeCi = options.ci !== false;

  const vars = {
    PROJECT_NAME: projectName,
    SKILL_PREFIX: skillPrefix,
    STACK: stack,
    VERIFY_COMMAND: preset.verifyCommand,
    LINT_COMMAND: preset.lintCommand,
    CODE_GLOBS: preset.codeGlobs,
    STACK_GITIGNORE: preset.stackGitignore,
    CI_SETUP_BLOCK: preset.ciSetupBlock,
    CI_TEST_STEP: preset.ciTestStep,
    DATE: today,
  };

  const healthScriptContent = fs.readFileSync(path.join(SCRIPT_DIR, 'check_repo_health.mjs'), 'utf8');
  const repoHealthConfig = fs.readFileSync(path.join(TEMPLATE_DIR, 'repo-health.config.example.json'), 'utf8');

  const planned = [
    { rel: 'AGENTS.md', content: renderTemplate('AGENTS.md.tpl', vars) },
    { rel: '.editorconfig', content: renderTemplate('editorconfig.tpl', vars) },
    { rel: '.env.example', content: renderTemplate('env.example.tpl', vars) },
    { rel: '.gitignore', content: renderTemplate('gitignore.snippet.tpl', vars) },
    { rel: 'docs/SPEC.md', content: renderTemplate('docs/SPEC.md.tpl', vars) },
    { rel: 'docs/ARCHITECTURE.md', content: renderTemplate('docs/ARCHITECTURE.md.tpl', vars) },
    { rel: 'docs/DECISIONS.md', content: renderTemplate('docs/DECISIONS.md.tpl', vars) },
    { rel: 'docs/TASKS.md', content: renderTemplate('docs/TASKS.md.tpl', vars) },
    { rel: 'docs/CHANGELOG.md', content: renderTemplate('docs/CHANGELOG.md.tpl', vars) },
    { rel: 'docs/RUNBOOK.md', content: renderTemplate('docs/RUNBOOK.md.tpl', vars) },
    { rel: '.agents/rules/engineering-invariants.md', content: renderTemplate('rules/engineering-invariants.md.tpl', vars) },
    { rel: '.agents/rules/docs-and-compliance.md', content: renderTemplate('rules/docs-and-compliance.md.tpl', vars) },
    { rel: `.agents/skills/${skillPrefix}-spec/SKILL.md`, content: renderTemplate('skills/spec/SKILL.md.tpl', vars) },
    { rel: `.agents/skills/${skillPrefix}-verify/SKILL.md`, content: renderTemplate('skills/verify/SKILL.md.tpl', vars) },
    { rel: `.agents/skills/${skillPrefix}-review/SKILL.md`, content: renderTemplate('skills/review/SKILL.md.tpl', vars) },
    { rel: `.agents/skills/${skillPrefix}-doc-sync/SKILL.md`, content: renderTemplate('skills/doc-sync/SKILL.md.tpl', vars) },
    { rel: `.agents/skills/${skillPrefix}-release/SKILL.md`, content: renderTemplate('skills/release/SKILL.md.tpl', vars) },
    { rel: '.agents/scripts/check_repo_health.mjs', content: healthScriptContent },
    { rel: '.agents/repo-health.json', content: repoHealthConfig },
  ];

  if (includeCi) {
    planned.push({ rel: '.github/workflows/ci.yml', content: renderTemplate('ci.yml.tpl', vars) });
  }
  if (withHooks) {
    planned.push({
      rel: '.agents/hooks.json',
      content: fs.readFileSync(path.join(TEMPLATE_DIR, 'hooks.example.json'), 'utf8'),
    });
  }

  const result = {
    targetDir,
    projectName,
    skillPrefix,
    stack,
    dryRun,
    created: [],
    overwritten: [],
    skipped: [],
  };

  for (const item of planned) {
    const dest = path.join(targetDir, item.rel);
    const exists = fs.existsSync(dest);
    if (exists && !force) {
      result.skipped.push(item.rel);
      continue;
    }
    if (!dryRun) {
      fs.mkdirSync(path.dirname(dest), { recursive: true });
      fs.writeFileSync(dest, item.content, 'utf8');
    }
    if (exists) {
      result.overwritten.push(item.rel);
    } else {
      result.created.push(item.rel);
    }
  }

  return result;
}

function main() {
  const { values } = parseArgs({
    options: {
      target: { type: 'string', default: '.' },
      name: { type: 'string' },
      prefix: { type: 'string' },
      stack: { type: 'string', default: 'generic' },
      'with-hooks': { type: 'boolean', default: false },
      'no-ci': { type: 'boolean', default: false },
      'dry-run': { type: 'boolean', default: false },
      force: { type: 'boolean', default: false },
      help: { type: 'boolean', short: 'h', default: false },
    },
  });

  if (values.help) {
    printHelp();
    process.exit(0);
  }

  try {
    const res = initProject({
      target: values.target,
      name: values.name,
      prefix: values.prefix,
      stack: values.stack,
      withHooks: values['with-hooks'],
      ci: !values['no-ci'],
      dryRun: values['dry-run'],
      force: values.force,
    });

    const modeTag = res.dryRun ? '[DRY-RUN] ' : '';
    console.log(`${modeTag}Indie Dev Blueprint initialized:`);
    console.log(`  Target: ${res.targetDir}`);
    console.log(`  Project: ${res.projectName} (prefix: ${res.skillPrefix}, stack: ${res.stack})`);
    console.log(`  Created: ${res.created.length}, Overwritten: ${res.overwritten.length}, Skipped: ${res.skipped.length}`);
    for (const rel of res.created) console.log(`  + ${rel}`);
    for (const rel of res.overwritten) console.log(`  ~ ${rel}`);
    for (const rel of res.skipped) console.log(`  = ${rel} (kept existing)`);
    if (res.skipped.includes('.gitignore')) {
      console.log('  Hint: .gitignore already existed; merge .env and .agents/skills/ whitelist rules from resources/templates/gitignore.snippet.tpl.');
    }
    if (!res.dryRun) {
      console.log(`\nNext check:\n  node "${path.join(res.targetDir, '.agents', 'scripts', 'check_repo_health.mjs')}" --root "${res.targetDir}" --strict`);
    }
  } catch (err) {
    console.error(`[ERROR] ${err.message}`);
    process.exit(1);
  }
}

const isEntrypoint = process.argv[1] && path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url));
if (isEntrypoint) {
  main();
}
