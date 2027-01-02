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

function preflight(t, installs = {}, override) {
  const cwd = fs.mkdtempSync(path.join(os.tmpdir(), 'agent ready '));
  t.after(() => fs.rmSync(cwd, { recursive: true, force: true }));
  const env = { HOME: cwd, PATH: '/usr/bin:/bin' };
  if (override) env.PSTACK_ROOT = path.join(cwd, override);
  // Isolate sibling discovery from the skills bundled in this checkout.
  const installed = path.join(cwd, 'test bundle', 'skills', 'agent-ready');
  for (const file of ['scripts/preflight.sh', 'references/principles.md']) {
    const target = path.join(installed, file);
    fs.mkdirSync(path.dirname(target), { recursive: true });
    fs.copyFileSync(path.join(root, file), target);
  }
  for (const [install, files] of Object.entries(installs)) {
    for (const file of files) {
      const target = path.join(cwd, install, 'skills', file);
      fs.mkdirSync(path.dirname(target), { recursive: true });
      fs.writeFileSync(target, 'fixture');
    }
  }
  const result = spawnSync('bash', [path.join(installed, 'scripts/preflight.sh')], {
    cwd, env, encoding: 'utf8',
  });
  if (result.error) throw result.error;
  assert.equal(result.status, 0, result.stdout + result.stderr);
  return result.stdout;
}

const stack = ['poteto-mode/SKILL.md', ...['autopilot-stack', 'autopilot-full', 'opening-a-pr',
  'refactoring', 'shipping', 'babysit'].map(name => 'poteto-mode/playbooks/' + name + '.md')];

test('an empty home selects local execution without pstack or GitHub CLI', (t) => {
  const report = preflight(t);
  assert.match(report, /^execution +local$/m);
  assert.match(report, /^impact +native$/m);
  assert.match(report, /^cleanup +native$/m);
});

const fire = ['fire/SKILL.md', 'fire/references/dead-code-risk.md'];

test('cleanup prefers bundled fire and does not select a pstack route', t => {
  const report = preflight(t, { 'test bundle': fire, '.agents': fire });
  assert.match(report, /^cleanup +.*\/test bundle\/skills\/fire\/SKILL\.md$/m);
  assert.match(report, /^execution +local$/m);
  assert.match(report, /^impact +native$/m);
});

test('standalone fire works with an explicit pstack root and incomplete installs fall back', t => {
  const report = preflight(t, {
    'custom root': stack, '.codex': [fire[0]], '.agents': fire,
  }, 'custom root');
  assert.match(report, /^execution +autopilot-stack$/m);
  assert.match(report, /^cleanup +.*\/\.agents\/skills\/fire\/SKILL\.md$/m);
  const partial = preflight(t, { '.codex': [fire[0]], '.agents': [fire[1]], '.': fire });
  assert.match(partial, /^cleanup +native$/m);
});

test('all four modes share the same scoped deletion rules and reserve fixes for implement', () => {
  for (const mode of ['audit', 'plan', 'implement', 'review']) {
    const playbook = read('playbooks/' + mode + '.md');
    assert.ok(playbook.includes('principles.md#verify-suspected-dead-code'), mode);
    if (mode !== 'implement') assert.doesNotMatch(playbook, /--fix\b/);
  }
  const policy = read('references/principles.md').split('## Verify suspected dead code\n')[1].split('\n## ')[0];
  assert.match(policy, /narrowest relevant path.*\$fire packages\/editor/);
  assert.match(policy, /Audit, plan and review use analysis only/);
  assert.match(policy, /Only in implement,.*explicitly includes removal.*\$fire --fix/);
  assert.match(policy, /outside that boundary, defer the candidate/);
});

test('impact analysis is optional and independent of the stack execution route', t => {
  const blast = 'blast-radius/SKILL.md';
  assert.match(preflight(t, { '.codex': stack }), /^impact +native$/m);
  for (const files of [[blast], [...stack, blast]]) {
    const report = preflight(t, { 'custom root': files }, 'custom root');
    assert.match(report, /^impact +blast-radius$/m);
    assert.match(report, files.length === 1 ? /^execution +local$/m : /^execution +autopilot-stack$/m);
  }
});

test('Codex, plugin caches and explicit paths can each provide autopilot-stack', (t) => {
  for (const dir of ['.codex', '.claude/plugins/cache/vendor/pstack/1.2', 'custom root']) {
    const report = preflight(t, { [dir]: stack }, dir === 'custom root' ? dir : undefined);
    assert.match(report, /^execution +autopilot-stack$/m);
    assert.match(report, /native +skills\/poteto-mode\/scripts\/check-plan\.mjs/);
  }
});

test('a partial install cannot promote autopilot-full to the execution route', (t) => {
  for (const missing of ['autopilot-stack', 'autopilot-full', 'refactoring']) {
    const report = preflight(t, { '.codex': stack.filter(file => !file.includes(missing)) });
    assert.match(report, /^execution +local$/m);
  }
});

const proof = 'principle-prove-it-works/SKILL.md';
const measurement = 'principle-explain-the-number/SKILL.md';

function principles(report) {
  return Object.fromEntries([...report.matchAll(/^principle +(\S+) (.+)$/gm)].map(m => [m[1], m[2]]));
}

test('every decision in the guide resolves with and without a plugin cache', t => {
  const names = [...read('references/principles.md').matchAll(/\bprinciple-([\w-]+)`/g)]
    .map(match => match[1]);
  assert.ok(names.length > 0);
  const plugin = '.claude/plugins/cache/vendor/pstack/1.2';
  const files = names.map(name => 'principle-' + name + '/SKILL.md');
  const installed = principles(preflight(t, { [plugin]: files }));
  const absent = principles(preflight(t));
  assert.deepEqual(Object.keys(absent).sort(), [...names].sort());
  for (const [i, name] of names.entries()) {
    assert.equal(absent[name], 'native');
    assert.ok(installed[name].endsWith('/' + plugin + '/skills/' + files[i]));
    assert.ok(fs.statSync(installed[name]).isFile());
  }
});

test('standalone principles work locally, with a native fallback for each missing skill', t => {
  const report = preflight(t, { '.agents': [proof, 'principle-unrelated/SKILL.md'] });
  assert.match(report, /^execution +local$/m);
  const sources = principles(report);
  assert.ok(sources['prove-it-works']?.endsWith('/.agents/skills/' + proof), report);
  assert.equal(sources['explain-the-number'], 'native');
  assert.ok(!Object.hasOwn(sources, 'unrelated'));
});

test('principles prefer the selected complete stack when only standalone guides are global', t => {
  const report = preflight(t, {
    '.agents': [proof, measurement], '.codex': [...stack, proof],
  });
  assert.match(report, /^execution +autopilot-stack$/m);
  const sources = principles(report);
  assert.ok(sources['prove-it-works'].endsWith('/.codex/skills/' + proof));
  assert.ok(sources['explain-the-number'].endsWith('/.agents/skills/' + measurement));
});

test('a global pstack installation keeps playbooks and principles off older host copies', t => {
  const report = preflight(t, {
    '.claude/plugins/cache/vendor/pstack/1.2': [...stack, proof, measurement, 'blast-radius/SKILL.md'],
    '.codex': [proof, measurement], '.agents': [...stack, proof],
  });
  assert.match(report, /^execution +autopilot-stack$/m);
  assert.match(report, /^pstack +.*\/\.agents$/m);
  assert.match(report, /^impact +native$/m);
  const sources = principles(report);
  assert.ok(sources['prove-it-works']?.endsWith('/.agents/skills/' + proof), report);
  assert.equal(sources['explain-the-number'], 'native');
});

test('an explicit root confines both principles and playbooks to that installation', t => {
  const report = preflight(t, { '.agents': [...stack, measurement], 'custom root': [proof] }, 'custom root');
  assert.match(report, /^execution +local$/m);
  const sources = principles(report);
  assert.ok(sources['prove-it-works']?.endsWith('/custom root/skills/' + proof), report);
  assert.equal(sources['explain-the-number'], 'native');
});

test('bundled sibling pstack takes precedence over global and host copies', t => {
  const report = preflight(t, {
    'test bundle': [...stack, proof],
    '.agents': [...stack, proof, measurement, 'blast-radius/SKILL.md'],
    '.claude/plugins/cache/vendor/pstack/1.2': [...stack, proof, measurement, 'blast-radius/SKILL.md'],
  });
  assert.match(report, /^execution +autopilot-stack$/m);
  assert.match(report, /^pstack +.*\/test bundle$/m);
  assert.match(report, /^impact +native$/m);
  const sources = principles(report);
  assert.ok(sources['prove-it-works']?.endsWith('/test bundle/skills/' + proof), report);
  assert.equal(sources['explain-the-number'], 'native');
});

test('an explicit PSTACK_ROOT overrides bundled sibling pstack', t => {
  const report = preflight(t, {
    'test bundle': [...stack, measurement],
    'custom root': [proof],
  }, 'custom root');
  assert.match(report, /^execution +local$/m);
  const sources = principles(report);
  assert.ok(sources['prove-it-works']?.endsWith('/custom root/skills/' + proof), report);
  assert.equal(sources['explain-the-number'], 'native');
});

test('repo checkout preflight resolves bundled sibling pstack with an empty home', t => {
  const cwd = fs.mkdtempSync(path.join(os.tmpdir(), 'agent-ready-live-'));
  t.after(() => fs.rmSync(cwd, { recursive: true, force: true }));
  const result = spawnSync('bash', [path.join(root, 'scripts/preflight.sh')], {
    cwd, env: { HOME: cwd, PATH: '/usr/bin:/bin' }, encoding: 'utf8',
  });
  if (result.error) throw result.error;
  assert.equal(result.status, 0, result.stdout + result.stderr);
  const repoRoot = path.resolve(root, '../..');
  assert.match(result.stdout, /^execution +autopilot-stack$/m);
  assert.match(result.stdout, /^impact +blast-radius$/m);
  assert.ok(result.stdout.includes(repoRoot), result.stdout);
  const sources = principles(result.stdout);
  assert.ok(sources['prove-it-works']?.endsWith('/skills/' + proof), result.stdout);
  assert.ok(sources['explain-the-number']?.endsWith('/skills/' + measurement), result.stdout);
});

test('audit and plan share default HTML reports independent of the execution route', () => {
  for (const [mode, page] of [['audit', 'architecture-review'], ['plan', 'architecture-comparison']]) {
    const text = read('playbooks/' + mode + '.md');
    assert.ok(text.includes(page + '-<date>.html'));
    assert.ok(text.includes('references/html-report.md'));
    assert.ok(read('references/html-report.md').includes(page + '-<date>.html'));
  }
});

test('directory audits and plans share a scope and keep outside edits explicit', () => {
  for (const mode of ['audit', 'plan']) {
    assert.ok(read('SKILL.md').includes('$agent-ready ' + mode + ' --scope packages/editor'));
    assert.ok(read('playbooks/' + mode + '.md').includes('--scope'));
  }
  assert.match(read('playbooks/plan.md'), /same HEAD, local edits and directory/);
  assert.match(read('playbooks/implement.md'), /outside files only when explicitly authorized/);
  assert.match(read('references/audit-baseline.md'), /verifiedScopes/);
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
  assert.match(report, /merge options unavailable/i);
  assert.match(report, /branch protection unavailable, required checks unknown/i);
  assert.equal(run('git', 'status', '--porcelain'), '');
});
