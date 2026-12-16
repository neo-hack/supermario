const assert = require('node:assert/strict');
const { spawnSync } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const test = require('node:test');
const yaml = require('js-yaml');

const root = path.resolve(__dirname, '../../skills/agent-ready');
const read = (file) => fs.readFileSync(path.join(root, file), 'utf8');

test('agent-ready is manual in Claude and Codex and routes to four playbooks', () => {
  const entry = read('SKILL.md');
  assert.equal(yaml.load(entry.split('---')[1])['disable-model-invocation'], true);
  assert.equal(yaml.load(read('agents/openai.yaml')).policy.allow_implicit_invocation, false);

  for (const mode of ['audit', 'plan', 'implement', 'review']) {
    const file = 'playbooks/' + mode + '.md';
    assert.ok(entry.includes(file), 'missing route to ' + file);
    assert.ok(read(file).trim(), 'empty playbook ' + file);
  }
  for (const [, file] of entry.matchAll(/`((?:playbooks|references|scripts)\/[\w.-]+)`/g)) {
    assert.ok(fs.statSync(path.join(root, file)).isFile(), file);
  }
});

function preflight(t, install, files = [], override = false) {
  const cwd = fs.mkdtempSync(path.join(os.tmpdir(), 'agent ready '));
  t.after(() => fs.rmSync(cwd, { recursive: true, force: true }));
  const env = { HOME: cwd, PATH: '/usr/bin:/bin' };
  const base = path.join(cwd, install);
  if (override) env.PSTACK_ROOT = base;
  for (const file of files) {
    const target = path.join(base, 'skills', 'poteto-mode', file);
    fs.mkdirSync(path.dirname(target), { recursive: true });
    fs.writeFileSync(target, 'fixture');
  }
  const result = spawnSync('bash', [path.join(root, 'scripts/preflight.sh')], {
    cwd, env, encoding: 'utf8',
  });
  if (result.error) throw result.error;
  assert.equal(result.status, 0, result.stdout + result.stderr);
  return result.stdout;
}

const stack = ['SKILL.md', ...['autopilot-stack', 'autopilot-full', 'opening-a-pr',
  'refactoring', 'shipping', 'babysit'].map(name => 'playbooks/' + name + '.md')];

test('an empty home selects local execution without pstack or GitHub CLI', (t) => {
  assert.match(preflight(t, ''), /^execution +local$/m);
});

test('Codex, plugin caches and explicit paths can each provide autopilot-stack', (t) => {
  for (const dir of ['.codex', '.claude/plugins/cache/vendor/pstack/1.2', 'custom root']) {
    const report = preflight(t, dir, stack, dir === 'custom root');
    assert.match(report, /^execution +autopilot-stack$/m);
    assert.match(report, /native +skills\/poteto-mode\/scripts\/check-plan\.mjs/);
  }
});

test('a partial install cannot promote autopilot-full to the execution route', (t) => {
  for (const missing of ['autopilot-stack', 'autopilot-full', 'refactoring']) {
    const report = preflight(t, '.codex', stack.filter(file => !file.includes(missing)));
    assert.match(report, /^execution +local$/m);
  }
});

test('audit and plan share default HTML reports independent of the execution route', () => {
  for (const [mode, page] of [['audit', 'architecture-review'], ['plan', 'architecture-comparison']]) {
    const text = read('playbooks/' + mode + '.md');
    assert.ok(text.includes(page + '-<date>.html'));
    assert.ok(text.includes('references/html-report.md'));
    assert.ok(read('references/html-report.md').includes(page + '-<date>.html'));
  }
});

test('inaccessible branch protection leaves required checks unknown', (t) => {
  const cwd = fs.mkdtempSync(path.join(os.tmpdir(), 'agent-ready-'));
  t.after(() => fs.rmSync(cwd, { recursive: true, force: true }));
  const repo = path.join(cwd, 'repo');
  fs.mkdirSync(repo);
  fs.writeFileSync(path.join(cwd, 'gh'), '#!/bin/sh\n[ "$1" = auth ] && [ "$2" = status ]\n', { mode: 0o755 });
  const env = { HOME: cwd, PATH: cwd + ':/usr/bin:/bin', GIT_CONFIG_NOSYSTEM: '1' };
  function run(cmd, ...args) {
    const result = spawnSync(cmd, args, { cwd: repo, env, encoding: 'utf8' });
    if (result.error) throw result.error;
    assert.equal(result.status, 0, result.stderr);
    return result.stdout;
  }
  run('git', 'init', '-q');
  run('git', '-c', 'user.name=Fixture', '-c', 'user.email=fixture@example.invalid',
    'commit', '--allow-empty', '-qm', 'fixture');
  const report = run('bash', path.join(root, 'scripts/repo-facts.sh'));
  assert.match(report, /branch protection unavailable, required checks unknown/i);
  assert.equal(run('git', 'status', '--porcelain'), '');
});
