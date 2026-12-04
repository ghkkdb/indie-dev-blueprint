import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

import { runRepoHealthCheck } from '../skills/indie-dev-blueprint/scripts/check_repo_health.mjs';
import { STACK_PRESETS, initProject } from '../skills/indie-dev-blueprint/scripts/init_project.mjs';

const TEST_DIR = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(TEST_DIR, '..');
const INIT_SCRIPT = path.join(REPO_ROOT, 'skills', 'indie-dev-blueprint', 'scripts', 'init_project.mjs');
const HEALTH_SCRIPT = path.join(REPO_ROOT, 'skills', 'indie-dev-blueprint', 'scripts', 'check_repo_health.mjs');

function makeTempDir(prefix = 'indie-blueprint-test-') {
  return fs.mkdtempSync(path.join(os.tmpdir(), prefix));
}

function collectFiles(dir) {
  const out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      out.push(...collectFiles(full));
    } else if (entry.isFile()) {
      out.push(full);
    }
  }
  return out;
}

test('init_project.mjs --dry-run creates zero files and exits 0', (t) => {
  const tmp = makeTempDir();
  t.after(() => fs.rmSync(tmp, { recursive: true, force: true }));

  const proc = spawnSync(
    process.execPath,
    [INIT_SCRIPT, '--target', tmp, '--name', 'DryApp', '--prefix', 'dryapp', '--stack', 'node', '--dry-run'],
    { encoding: 'utf8' },
  );

  assert.equal(proc.status, 0, proc.stderr);
  assert.match(proc.stdout, /\[DRY-RUN\]/);
  assert.deepEqual(fs.readdirSync(tmp), []);
});

test('init_project.mjs scaffolds node + hooks with zero leftover placeholders and passes strict health check', (t) => {
  const tmp = makeTempDir();
  t.after(() => fs.rmSync(tmp, { recursive: true, force: true }));

  const proc = spawnSync(
    process.execPath,
    [INIT_SCRIPT, '--target', tmp, '--name', 'My SaaS', '--prefix', 'mysaas', '--stack', 'node', '--with-hooks'],
    { encoding: 'utf8' },
  );
  assert.equal(proc.status, 0, proc.stderr);

  const expectedPaths = [
    'AGENTS.md',
    '.editorconfig',
    '.env.example',
    '.gitignore',
    '.github/workflows/ci.yml',
    '.agents/hooks.json',
    '.agents/repo-health.json',
    '.agents/scripts/check_repo_health.mjs',
    '.agents/rules/engineering-invariants.md',
    '.agents/rules/docs-and-compliance.md',
    '.agents/skills/mysaas-spec/SKILL.md',
    '.agents/skills/mysaas-verify/SKILL.md',
    '.agents/skills/mysaas-review/SKILL.md',
    '.agents/skills/mysaas-doc-sync/SKILL.md',
    '.agents/skills/mysaas-release/SKILL.md',
    'docs/SPEC.md',
    'docs/ARCHITECTURE.md',
    'docs/DECISIONS.md',
    'docs/TASKS.md',
    'docs/CHANGELOG.md',
    'docs/RUNBOOK.md',
  ];

  for (const rel of expectedPaths) {
    assert.equal(fs.existsSync(path.join(tmp, rel)), true, `Missing generated file: ${rel}`);
  }

  for (const filePath of collectFiles(tmp)) {
    const content = fs.readFileSync(filePath, 'utf8');
    assert.equal(/\{\{[A-Z0-9_]+\}\}/.test(content), false, `Leftover placeholder in ${filePath}`);
  }

  const agentsMd = fs.readFileSync(path.join(tmp, 'AGENTS.md'), 'utf8');
  const specSkillMd = fs.readFileSync(path.join(tmp, '.agents', 'skills', 'mysaas-spec', 'SKILL.md'), 'utf8');
  const verifySkillMd = fs.readFileSync(path.join(tmp, '.agents', 'skills', 'mysaas-verify', 'SKILL.md'), 'utf8');

  assert.match(fs.readFileSync(path.join(tmp, 'docs', 'SPEC.md'), 'utf8'), /ELI5/);
  assert.match(agentsMd, /技能路由（按需调用，每次只选一个主专家）/);
  assert.match(agentsMd, /docs\/TASKS\.md/);
  assert.match(agentsMd, /mysaas-doc-sync/);
  assert.match(specSkillMd, /ELI5 Sanity Check/);
  assert.match(specSkillMd, /docs\/TASKS\.md/);
  assert.match(verifySkillMd, /docs\/TASKS\.md/);
  assert.match(verifySkillMd, /mysaas-doc-sync/);
  assert.match(fs.readFileSync(path.join(tmp, '.agents', 'skills', 'mysaas-review', 'SKILL.md'), 'utf8'), /ELI5/);

  const health = spawnSync(
    process.execPath,
    [path.join(tmp, '.agents', 'scripts', 'check_repo_health.mjs'), '--root', tmp, '--strict', '--json'],
    { encoding: 'utf8' },
  );
  assert.equal(health.status, 0, `Health check failed:\n${health.stdout}\n${health.stderr}`);
  const parsed = JSON.parse(health.stdout);
  assert.equal(parsed.ok, true);
  assert.equal(parsed.stats.errorCount, 0);
  assert.equal(parsed.stats.warningCount, 0);
});

test('init_project.mjs preserves existing files without --force and overwrites with --force', (t) => {
  const tmp = makeTempDir();
  t.after(() => fs.rmSync(tmp, { recursive: true, force: true }));

  initProject({ target: tmp, name: 'KeepTest', prefix: 'keep', stack: 'python' });
  const specPath = path.join(tmp, 'docs', 'SPEC.md');
  fs.writeFileSync(specPath, '# Custom User Spec\n', 'utf8');

  const second = initProject({ target: tmp, name: 'KeepTest', prefix: 'keep', stack: 'python', force: false });
  assert.ok(second.skipped.includes('docs/SPEC.md'));
  assert.equal(fs.readFileSync(specPath, 'utf8'), '# Custom User Spec\n');

  const third = initProject({ target: tmp, name: 'KeepTest', prefix: 'keep', stack: 'python', force: true });
  assert.ok(third.overwritten.includes('docs/SPEC.md'));
  assert.notEqual(fs.readFileSync(specPath, 'utf8'), '# Custom User Spec\n');
});

test('init_project.mjs supports all 7 stacks and rejects unknown stack', (t) => {
  const stacks = Object.keys(STACK_PRESETS);
  assert.deepEqual(stacks.sort(), ['generic', 'go', 'godot', 'mobile', 'node', 'python', 'rust']);

  for (const stack of stacks) {
    const tmp = makeTempDir(`bp-${stack}-`);
    t.after(() => fs.rmSync(tmp, { recursive: true, force: true }));
    const res = initProject({ target: tmp, name: `App-${stack}`, prefix: stack, stack });
    assert.ok(res.created.length >= 18);
    if (stack === 'generic') {
      const gi = fs.readFileSync(path.join(tmp, '.gitignore'), 'utf8');
      assert.match(gi, /^out\/$/m);
      assert.match(gi, /^dist\/$/m);
      assert.match(gi, /^build\/$/m);
    }
    const report = runRepoHealthCheck({ root: tmp, strict: true });
    assert.equal(report.ok, true, `Strict check failed for stack ${stack}: ${JSON.stringify(report)}`);
  }

  const badTmp = makeTempDir('bp-bad-');
  t.after(() => fs.rmSync(badTmp, { recursive: true, force: true }));
  const badProc = spawnSync(
    process.execPath,
    [INIT_SCRIPT, '--target', badTmp, '--stack', 'unknown_stack'],
    { encoding: 'utf8' },
  );
  assert.notEqual(badProc.status, 0);
  assert.match(badProc.stderr, /Unknown stack/);
});

test('check_repo_health.mjs catches broken links, absolute paths, logs/ refs, .env leaks, bad skills, rule rot, and version mismatches while ignoring fenced code blocks', (t) => {
  const tmp = makeTempDir();
  t.after(() => fs.rmSync(tmp, { recursive: true, force: true }));

  initProject({ target: tmp, name: 'LintCases', prefix: 'lc', stack: 'node' });

  // Case A: broken link, file:// URI, logs/ link, and Windows absolute path in prose vs safe fenced/inline code
  const winDriveSample = ['C:', 'Users', 'demo', 'secret.txt'].join('\\');
  const fileUriSample = 'file://' + '/tmp/local.md';
  fs.writeFileSync(
    path.join(tmp, 'docs', 'SPEC.md'),
    [
      '# LintCases Spec',
      '',
      'Broken [missing](missing-doc.md)',
      `Local URI [uri](${fileUriSample})`,
      'Temp ref [log](../logs/run.log)',
      `Prose path ${winDriveSample}`,
      '',
      'Safe inline code `' + winDriveSample + '` and `[broken](nope.md)`.',
      '',
      '```text',
      winDriveSample,
      '[ignored](does-not-exist.md)',
      '```',
      '',
    ].join('\n'),
    'utf8',
  );

  // Case B: .env present without .env.example and without .gitignore rule
  fs.rmSync(path.join(tmp, '.env.example'));
  fs.writeFileSync(path.join(tmp, '.gitignore'), 'node_modules/\n', 'utf8');
  fs.writeFileSync(path.join(tmp, '.env'), 'SECRET=1\n', 'utf8');

  // Case C: skill missing frontmatter
  const badSkillDir = path.join(tmp, '.agents', 'skills', 'lc-broken');
  fs.mkdirSync(badSkillDir, { recursive: true });
  fs.writeFileSync(path.join(badSkillDir, 'SKILL.md'), '# Missing Frontmatter\n', 'utf8');

  // Case D: rule rot warning (line snapshot & hardcoded version)
  fs.writeFileSync(
    path.join(tmp, '.agents', 'rules', 'rot.md'),
    '---\ntrigger: always_on\n---\n\n该模块已超过 1500 行，当前为 v2.3.4 规则。\n',
    'utf8',
  );

  // Case E: version mismatch across configured versionFiles
  fs.writeFileSync(path.join(tmp, 'package.json'), '{"version": "1.0.0"}\n', 'utf8');
  fs.writeFileSync(path.join(tmp, 'manifest.txt'), 'app_version=1.0.1\n', 'utf8');
  fs.writeFileSync(
    path.join(tmp, '.agents', 'repo-health.json'),
    JSON.stringify({
      versionFiles: [
        { path: 'package.json', regex: '"version"\\s*:\\s*"([^"]+)"' },
        { path: 'manifest.txt', regex: '^app_version=(.+)$' },
      ],
    }),
    'utf8',
  );

  const report = runRepoHealthCheck({ root: tmp, strict: true });
  assert.equal(report.ok, false);

  const errorCodes = new Set(report.errors.map((e) => e.code));
  const warningCodes = new Set(report.warnings.map((w) => w.code));

  assert.ok(errorCodes.has('BROKEN_LINK'));
  assert.ok(errorCodes.has('FILE_URI_LINK'));
  assert.ok(errorCodes.has('FORBIDDEN_LINK_TARGET'));
  assert.ok(errorCodes.has('MACHINE_ABSOLUTE_PATH'));
  assert.ok(errorCodes.has('ENV_NOT_GITIGNORED'));
  assert.ok(errorCodes.has('INVALID_SKILL_FRONTMATTER'));
  assert.ok(errorCodes.has('VERSION_MISMATCH'));

  assert.ok(warningCodes.has('MISSING_ENV_EXAMPLE'));
  assert.ok(warningCodes.has('RULE_ROT_LINE_SNAPSHOT'));
  assert.ok(warningCodes.has('RULE_ROT_VERSION_SNAPSHOT'));

  // Ensure code block and inline code inside SPEC.md were NOT flagged
  const specErrors = report.errors.filter((e) => e.file === 'docs/SPEC.md');
  assert.equal(specErrors.length, 4, `Unexpected extra errors in SPEC.md: ${JSON.stringify(specErrors)}`);
});

test('check_repo_health.mjs validates .env / .env.* gitignore rules strictly across root and nested paths', (t) => {
  // 1. Only ".env" in .gitignore must fail when ".env.local" exists
  {
    const tmp = makeTempDir('bp-env-local-');
    t.after(() => fs.rmSync(tmp, { recursive: true, force: true }));
    initProject({ target: tmp, name: 'EnvLocal', prefix: 'el', stack: 'node' });
    fs.writeFileSync(path.join(tmp, '.gitignore'), '.env\n', 'utf8');
    fs.writeFileSync(path.join(tmp, '.env.local'), 'TOKEN=1\n', 'utf8');
    const report = runRepoHealthCheck({ root: tmp, strict: true });
    assert.equal(report.ok, false);
    assert.ok(report.errors.some((e) => e.code === 'ENV_NOT_GITIGNORED' && e.message.includes('.env.local')));
  }

  // 2. Anchored "/.env" in root .gitignore must fail when "apps/web/.env" exists
  {
    const tmp = makeTempDir('bp-env-anchored-');
    t.after(() => fs.rmSync(tmp, { recursive: true, force: true }));
    initProject({ target: tmp, name: 'EnvAnchored', prefix: 'ea', stack: 'node' });
    fs.writeFileSync(path.join(tmp, '.gitignore'), '/.env\n', 'utf8');
    fs.mkdirSync(path.join(tmp, 'apps', 'web'), { recursive: true });
    fs.writeFileSync(path.join(tmp, 'apps', 'web', '.env'), 'TOKEN=1\n', 'utf8');
    const report = runRepoHealthCheck({ root: tmp, strict: true });
    assert.equal(report.ok, false);
    assert.ok(report.errors.some((e) => e.code === 'ENV_NOT_GITIGNORED' && e.message.includes('apps/web/.env')));
  }

  // 3. Negated "!.env.local" must fail even when ".env.*" is present
  {
    const tmp = makeTempDir('bp-env-negated-');
    t.after(() => fs.rmSync(tmp, { recursive: true, force: true }));
    initProject({ target: tmp, name: 'EnvNegated', prefix: 'en', stack: 'node' });
    fs.writeFileSync(path.join(tmp, '.gitignore'), '.env.*\n!.env.local\n', 'utf8');
    fs.writeFileSync(path.join(tmp, '.env.local'), 'TOKEN=1\n', 'utf8');
    const report = runRepoHealthCheck({ root: tmp, strict: true });
    assert.equal(report.ok, false);
    assert.ok(report.errors.some((e) => e.code === 'ENV_NOT_GITIGNORED' && e.message.includes('.env.local')));
  }

  // 4. Root ".env" + ".env.*" + "!.env.example" protects both root and nested .env.local
  {
    const tmp = makeTempDir('bp-env-root-ok-');
    t.after(() => fs.rmSync(tmp, { recursive: true, force: true }));
    initProject({ target: tmp, name: 'EnvRootOk', prefix: 'ero', stack: 'node' });
    fs.writeFileSync(path.join(tmp, '.gitignore'), '.env\n.env.*\n!.env.example\n', 'utf8');
    fs.writeFileSync(path.join(tmp, '.env.local'), 'TOKEN=1\n', 'utf8');
    fs.mkdirSync(path.join(tmp, 'apps', 'web'), { recursive: true });
    fs.writeFileSync(path.join(tmp, 'apps', 'web', '.env.local'), 'TOKEN=2\n', 'utf8');
    const report = runRepoHealthCheck({ root: tmp, strict: true });
    assert.equal(report.ok, true, JSON.stringify(report));
  }

  // 5. Nested .gitignore + local .env.example passes even without root ignore or root .env.example
  {
    const tmp = makeTempDir('bp-env-nested-ok-');
    t.after(() => fs.rmSync(tmp, { recursive: true, force: true }));
    fs.writeFileSync(path.join(tmp, '.gitignore'), 'node_modules/\n', 'utf8');
    fs.mkdirSync(path.join(tmp, 'apps', 'web'), { recursive: true });
    fs.writeFileSync(path.join(tmp, 'apps', 'web', '.gitignore'), '.env.local\n', 'utf8');
    fs.writeFileSync(path.join(tmp, 'apps', 'web', '.env.example'), 'TOKEN=\n', 'utf8');
    fs.writeFileSync(path.join(tmp, 'apps', 'web', '.env.local'), 'TOKEN=secret\n', 'utf8');
    const report = runRepoHealthCheck({ root: tmp, strict: true });
    assert.equal(report.ok, true, JSON.stringify(report));
  }

  // 6. Directory-only rule ("secrets/") protects secrets/.env
  {
    const tmp = makeTempDir('bp-env-dir-ok-');
    t.after(() => fs.rmSync(tmp, { recursive: true, force: true }));
    initProject({ target: tmp, name: 'EnvDirOk', prefix: 'edo', stack: 'node' });
    fs.writeFileSync(path.join(tmp, '.gitignore'), 'secrets/\n', 'utf8');
    fs.mkdirSync(path.join(tmp, 'secrets'), { recursive: true });
    fs.writeFileSync(path.join(tmp, 'secrets', '.env'), 'TOKEN=secret\n', 'utf8');
    const report = runRepoHealthCheck({ root: tmp, strict: true });
    assert.equal(report.ok, true, JSON.stringify(report));
  }
});

test('check_repo_health.mjs scans .pem, source files, and .env.example for private key headers while skipping gitignored local .env', (t) => {
  const tmp = makeTempDir('bp-key-scan-');
  t.after(() => fs.rmSync(tmp, { recursive: true, force: true }));

  initProject({ target: tmp, name: 'KeyScan', prefix: 'ks', stack: 'node' });
  fs.writeFileSync(path.join(tmp, '.gitignore'), '.env\n.env.*\n!.env.example\n', 'utf8');

  const fakeRsaHeader = '-----BEGIN ' + 'RSA PRIVATE KEY-----';
  const fakeGenericHeader = '-----BEGIN ' + 'PRIVATE KEY-----';

  fs.mkdirSync(path.join(tmp, 'certs'), { recursive: true });
  fs.mkdirSync(path.join(tmp, 'src'), { recursive: true });
  fs.writeFileSync(path.join(tmp, 'certs', 'dev.pem'), `${fakeRsaHeader}\nMOCK\n`, 'utf8');
  fs.writeFileSync(path.join(tmp, 'src', 'leaked.js'), `const k = "${fakeGenericHeader}";\n`, 'utf8');
  fs.writeFileSync(path.join(tmp, '.env.example'), `KEY="${fakeGenericHeader}"\n`, 'utf8');
  fs.writeFileSync(path.join(tmp, '.env'), `REAL_KEY="${fakeRsaHeader}"\n`, 'utf8');

  const report = runRepoHealthCheck({ root: tmp, strict: true });
  assert.equal(report.ok, false);
  assert.equal(
    report.errors.some((e) => e.code === 'ENV_NOT_GITIGNORED'),
    false,
    `Unexpected ENV_NOT_GITIGNORED: ${JSON.stringify(report.errors)}`,
  );

  const keyFiles = report.errors
    .filter((e) => e.code === 'PRIVATE_KEY_HEADER')
    .map((e) => e.file)
    .sort();
  assert.deepEqual(keyFiles, ['.env.example', 'certs/dev.pem', 'src/leaked.js']);
});

test('check_repo_health.mjs warns UNROUTED_SKILL for tracked unlisted skills while skipping gitignored workspace skills', (t) => {
  const tmp = makeTempDir('bp-unrouted-skill-');
  t.after(() => fs.rmSync(tmp, { recursive: true, force: true }));

  initProject({ target: tmp, name: 'RouteCheck', prefix: 'ur', stack: 'node' });

  // 1. Gitignored workspace-only skill (not whitelisted in .gitignore) should NOT warn UNROUTED_SKILL
  const ignoredSkillDir = path.join(tmp, '.agents', 'skills', 'external-tool');
  fs.mkdirSync(ignoredSkillDir, { recursive: true });
  fs.writeFileSync(
    path.join(ignoredSkillDir, 'SKILL.md'),
    '---\nname: external-tool\ndescription: Workspace-local external helper skill.\n---\n\n# External Tool\n',
    'utf8',
  );
  const firstReport = runRepoHealthCheck({ root: tmp, strict: true });
  assert.equal(firstReport.ok, true, JSON.stringify(firstReport));
  assert.equal(firstReport.warnings.length, 0);

  // 2. Whitelisted tracked skill missing from AGENTS.md MUST warn UNROUTED_SKILL
  fs.appendFileSync(path.join(tmp, '.gitignore'), '\n!/.agents/skills/ur-deploy/\n', 'utf8');
  const trackedSkillDir = path.join(tmp, '.agents', 'skills', 'ur-deploy');
  fs.mkdirSync(trackedSkillDir, { recursive: true });
  fs.writeFileSync(
    path.join(trackedSkillDir, 'SKILL.md'),
    '---\nname: ur-deploy\ndescription: Deploy checklist for RouteCheck.\n---\n\n# Deploy\n',
    'utf8',
  );
  const secondReport = runRepoHealthCheck({ root: tmp, strict: true });
  assert.equal(secondReport.ok, false);
  assert.ok(
    secondReport.warnings.some(
      (w) => w.code === 'UNROUTED_SKILL' && w.file === '.agents/skills/ur-deploy/SKILL.md',
    ),
    JSON.stringify(secondReport),
  );

  // 3. Adding the skill to AGENTS.md resolves UNROUTED_SKILL
  fs.appendFileSync(path.join(tmp, 'AGENTS.md'), '\n- **部署发布**：`ur-deploy`（执行部署前核对）。\n', 'utf8');
  const thirdReport = runRepoHealthCheck({ root: tmp, strict: true });
  assert.equal(thirdReport.ok, true, JSON.stringify(thirdReport));
  assert.equal(thirdReport.errors.length, 0);
  assert.equal(thirdReport.warnings.length, 0);
});

test('self-check dogfooding: indie-dev-blueprint repository passes strict health check', () => {
  assert.equal(fs.existsSync(path.join(REPO_ROOT, '.agents', 'repo-health.json')), true);
  const proc = spawnSync(
    process.execPath,
    [HEALTH_SCRIPT, '--root', REPO_ROOT, '--strict', '--json'],
    { encoding: 'utf8' },
  );
  assert.equal(proc.status, 0, `Self lint failed:\n${proc.stdout}\n${proc.stderr}`);
  const report = JSON.parse(proc.stdout);
  assert.equal(report.ok, true);
  assert.equal(report.stats.errorCount, 0);
  assert.equal(report.stats.warningCount, 0);
});
