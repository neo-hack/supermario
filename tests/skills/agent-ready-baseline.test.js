const assert = require('node:assert/strict');
const { execFileSync, spawnSync } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const test = require('node:test');

const helper = path.resolve(__dirname, '../../skills/agent-ready/scripts/audit-baseline.py');
const baseline = 'docs/agent-ready/baseline.json';
const live = ['fail-fast', 'enforcement', 'test-discovery'];
const liveResults = checks => Object.fromEntries(live.map(key => [key, checks[key]]));

function project(t) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'agent-ready baseline-'));
  t.after(() => fs.rmSync(root, { force: true, recursive: true }));
  const results = path.join(root, 'results.json');
  const cwd = path.join(root, 'device-a');
  fs.mkdirSync(cwd);
  const env = {
    PATH: process.env.PATH, HOME: root, GIT_CONFIG_NOSYSTEM: '1',
    GIT_AUTHOR_NAME: 'Fixture', GIT_AUTHOR_EMAIL: 'fixture@example.invalid',
    GIT_COMMITTER_NAME: 'Fixture', GIT_COMMITTER_EMAIL: 'fixture@example.invalid',
  };

  function device(dir) {
    const options = { cwd: dir, env, encoding: 'utf8' };
    const git = (...args) => execFileSync('git', args, options).trim();
    function write(file, text) {
      const location = path.join(dir, file);
      fs.mkdirSync(path.dirname(location), { recursive: true });
      fs.writeFileSync(location, text);
    }
    function commit(message) {
      git('add', '-A');
      git('commit', '-qm', message);
      return git('rev-parse', 'HEAD');
    }
    function run(...args) {
      const result = spawnSync('python3', [helper, ...args], options);
      if (result.error) throw result.error;
      return result;
    }
    const inspect = (...args) => {
      const result = run(...args);
      assert.equal(result.status, 0, result.stderr);
      return JSON.parse(result.stdout);
    };
    const save = (data, ...args) => {
      fs.writeFileSync(results, JSON.stringify(data));
      return inspect('--trunk', 'main', ...args, '--results', results, '--write');
    };
    function impact(changes, head = git('rev-parse', 'HEAD'), scope) {
      const file = path.join(root, 'impact.json');
      fs.writeFileSync(file, JSON.stringify({ head, scope, changes }));
      return ['--impact', file];
    }
    return { git, write, commit, run, inspect, save, impact, dir };
  }

  const a = device(cwd);
  a.git('init', '-q', '-b', 'main');
  a.write('src/app.js', 'app');
  a.write('tests/app.js', 'test');
  const head = a.commit('first source snapshot');
  const first = a.inspect();
  const checks = Object.fromEntries(first.recheck.map(id => [id, {
    status: 'pass', paths: [id === 'test-discovery' ? 'tests/' : 'src/'],
    findings: [], evidence: 'Verified the fixture',
  }]));
  function clone(...args) {
    const other = path.join(root, 'device-b');
    a.git('clone', '-q', ...args, 'file://' + cwd, other);
    return device(other);
  }
  return { ...a, first, head, checks, results, clone };
}

test('a full audit only previews the baseline until explicitly saved, then survives a clone', t => {
  const a = project(t);
  assert.equal(a.first.mode, 'full');
  assert.equal(a.first.recheck.length, 9);
  const scorecard = fs.readFileSync(path.resolve(__dirname,
    '../../skills/agent-ready/references/scorecard.md'), 'utf8');
  assert.deepEqual(a.first.recheck,
    [...scorecard.matchAll(/^\| \d+\. `([\w-]+)`/gm)].map(row => row[1]));
  const data = { head: a.head, checks: a.checks };
  fs.writeFileSync(a.results, JSON.stringify(data));
  const preview = a.inspect('--trunk', 'main', '--results', a.results);
  assert.equal(preview.version, 2);
  assert.equal(a.git('status', '--porcelain'), '');
  assert.deepEqual(a.save(data), preview);
  assert.equal(a.git('ls-files', '--others', '--exclude-standard'), baseline);
  a.commit('share baseline only');
  const b = a.clone();
  const next = b.inspect();
  assert.equal(next.mode, 'incremental');
  assert.deepEqual(next.changed, []);
  assert.deepEqual(next.recheck, live);
  assert.equal(next.reuse.length, 6);
  assert.equal(next.previous['test-discovery'].sha, a.head);
  assert.equal(b.git('status', '--porcelain'), '');
  assert.equal(b.inspect('--full').recheck.length, 9);
});

test('without a Git diff, live checks can regress, be blocked or recover on another machine', t => {
  const a = project(t);
  a.save({ head: a.head, checks: a.checks });
  const head = a.commit('share');
  const b = a.clone();
  assert.deepEqual(b.inspect('--diff').recheck, live);
  fs.writeFileSync(a.results, JSON.stringify({ head, checks: {} }));
  assert.match(b.run('--results', a.results).stderr, /missing.*enforcement/);
  const checks = liveResults(a.checks);
  b.save({ head, checks });
  assert.equal(b.git('status', '--porcelain'), '');
  const refreshed = b.save({ head, checks: {
    ...checks,
    enforcement: { ...checks.enforcement, status: 'partial', findings: ['No required checks'] },
    'test-discovery': { status: 'blocked' },
  } });
  assert.equal(refreshed.checks.enforcement.sha, head);
  assert.equal(refreshed.checks['test-discovery'].blocked, true);
  assert.equal(refreshed.checks['test-discovery'].sha, a.head);
  const saved = b.commit('record current policy and missing runner');
  assert.deepEqual(b.inspect().recheck, live);
  const recovered = b.save({ head: saved, checks });
  assert.equal(recovered.checks.enforcement.status, 'pass');
  assert.equal(recovered.checks['test-discovery'].blocked, undefined);
  assert.equal(recovered.checks['test-discovery'].sha, saved);
});

test('preview flags a feature tip and a baseline saved after squash is reusable in a clone', t => {
  const a = project(t);
  a.git('switch', '-qc', 'topic');
  a.write('src/app.js', 'feature');
  const before = a.commit('feature');
  fs.writeFileSync(a.results, JSON.stringify({ head: before, checks: a.checks }));
  const args = ['--trunk', 'main', '--results', a.results];
  const preview = a.run(...args);
  assert.equal(preview.status, 0, preview.stderr);
  assert.match(preview.stderr, /main.*squash/i);
  assert.equal(JSON.parse(preview.stdout).checks.examples.sha, before);
  assert.equal(a.run(...args, '--write').status, 2);
  assert.equal(a.git('status', '--porcelain'), '');
  a.git('switch', '-q', 'main');
  a.git('merge', '--squash', 'topic');
  const after = a.commit('squashed result');
  assert.notEqual(after, before);
  assert.match(a.run(...args, '--write').stderr, /HEAD/);
  a.save({ head: after, checks: a.checks });
  a.commit('share the verified integration result');
  const next = a.clone().inspect();
  assert.equal(next.mode, 'incremental');
  assert.equal(next.previous.examples.sha, after);
  assert.deepEqual(next.recheck, live);
});

test('baseline writes use a confirmed integration ref even on a differently named branch', t => {
  const a = project(t);
  a.git('branch', 'release/v2');
  a.git('switch', '-qc', 'record-baseline');
  fs.writeFileSync(a.results, JSON.stringify({ head: a.head, checks: a.checks }));
  const args = ['--results', a.results, '--write'];
  assert.match(a.run(...args).stderr, /--trunk/);
  assert.equal(a.run(...args, '--trunk', 'missing').status, 2);
  assert.equal(a.run(...args, '--trunk', 'HEAD').status, 2);
  assert.equal(a.git('status', '--porcelain'), '');
  assert.equal(a.inspect(...args, '--trunk', 'release/v2').checks.examples.sha, a.head);
  const b = a.clone();
  assert.equal(b.inspect(...args, '--trunk', 'origin/release/v2').checks.examples.sha, a.head);
});

test('each check advances independently, rechecks open findings and retains blocked work', t => {
  const a = project(t);
  a.checks.examples.status = 'partial';
  a.checks.examples.findings.push('Outdated example');
  a.save({ head: a.head, checks: a.checks });
  a.commit('share');
  const b = a.clone();
  b.write('tests/app.js', 'more cases');
  const head = b.commit('extend tests');
  const diff = b.inspect('--diff');
  assert.equal(diff.mode, 'diff');
  assert.deepEqual(diff.recheck, live);
  const next = b.inspect();
  assert.deepEqual(next.recheck, ['examples', ...live]);
  assert.deepEqual(next.previous.examples.findings, ['Outdated example']);
  const updated = b.save({ head, checks: {
    examples: { status: 'blocked' }, ...liveResults(a.checks),
  } }, ...b.impact({ 'tests/app.js': { consumers: [], evidence: 'Only test expectations changed.' } }));
  assert.equal(updated.checks['test-discovery'].sha, head);
  assert.equal(updated.checks.examples.sha, a.head);
  assert.equal(updated.checks.examples.blocked, true);
  assert.deepEqual(updated.checks.examples.findings, ['Outdated example']);
  b.commit('refresh completed check');
  const retry = b.inspect();
  assert.deepEqual(retry.recheck, ['examples', ...live]);
  assert.deepEqual(retry.changed, []);
  assert.deepEqual(retry.affected, {});
});

test('a different baseline version requires a new full audit', t => {
  const a = project(t);
  const saved = a.save({ head: a.head, checks: a.checks });
  a.write(baseline, JSON.stringify({ ...saved, version: 999 }));
  a.commit('unknown schema');
  const scope = a.inspect('--diff');
  assert.equal(scope.mode, 'full');
  assert.deepEqual(scope.previous, {});
});

test('local edits, staged deletions and untracked paths affect scope but cannot advance HEAD', t => {
  const a = project(t);
  a.save({ head: a.head, checks: a.checks });
  const head = a.commit('share');
  a.git('rm', '-q', 'tests/app.js');
  a.write('tests/new test.js', 'new test');
  a.write('src/app.js', 'changed locally');
  const plan = a.inspect();
  assert.deepEqual(plan.changed, ['src/app.js', 'tests/app.js', 'tests/new test.js']);
  assert.equal(plan.recheck.length, 9);
  fs.writeFileSync(a.results, JSON.stringify({ head, checks: a.checks }));
  assert.match(a.run('--results', a.results, '--write').stderr, /uncommitted/);
  assert.equal(a.git('diff', '--', baseline), '');
});

test('shallow clones, incomplete history, global changes and unknown files force full audits', t => {
  const a = project(t);
  a.save({ head: a.head, checks: a.checks });
  a.commit('share');
  const shallow = a.clone('--depth', '1');
  assert.equal(shallow.inspect('--diff').mode, 'full');
  a.write('AGENTS.md', 'new layering rules');
  assert.equal(a.inspect().mode, 'full');
  fs.unlinkSync(path.join(a.dir, 'AGENTS.md'));
  a.write('other/new.js', 'new subsystem');
  assert.equal(a.inspect().mode, 'full');
});

test('malformed baselines cannot authorize reuse and stale results cannot overwrite a file', t => {
  const a = project(t);
  a.write(baseline, '{oops');
  a.commit('malformed baseline');
  assert.equal(a.inspect().mode, 'full');
  fs.writeFileSync(a.results, JSON.stringify({ head: a.head, checks: a.checks }));
  const stale = a.run('--results', a.results, '--write');
  assert.equal(stale.status, 2);
  assert.match(stale.stderr, /HEAD/);
  assert.equal(fs.readFileSync(path.join(a.dir, baseline), 'utf8'), '{oops');
});

test('a blocked pass is retried and an unchanged finding avoids a baseline-only loop', t => {
  const a = project(t);
  a.checks.instructions.status = 'fail';
  a.checks.instructions.findings = ['Incorrect path'];
  a.save({ head: a.head, checks: a.checks });
  const head = a.commit('initial baseline');
  const checks = { instructions: a.checks.instructions, ...liveResults(a.checks) };
  a.save({ head, checks });
  assert.equal(a.git('status', '--porcelain'), '');
  a.save({ head, checks: { ...checks, examples: { status: 'blocked' } } });
  const retry = a.commit('record a blocked check');
  assert.deepEqual(a.inspect().recheck, ['instructions', 'examples', ...live]);
  const rows = a.save({ head: retry, checks: { ...checks, examples: a.checks.examples } }).checks;
  assert.equal(rows.examples.blocked, undefined);
  assert.equal(rows.examples.sha, retry);
  assert.equal(rows.instructions.sha, a.head);
});

test('renames recheck both sides, including shared inputs', t => {
  const a = project(t);
  a.checks['fail-fast'].paths.push('tests/');
  a.save({ head: a.head, checks: a.checks });
  a.commit('share');
  a.git('mv', 'src/app.js', 'tests/moved.js');
  a.commit('move across areas');
  const scope = a.inspect('--diff');
  assert.deepEqual(scope.affected.examples, ['src/app.js']);
  assert.deepEqual(scope.affected['test-discovery'], ['tests/moved.js']);
  assert.deepEqual(scope.affected['fail-fast'], ['src/app.js', 'tests/moved.js']);
});

test('an unchanged consumer moves from tentative reuse to required verification in both modes', t => {
  const a = project(t);
  a.write('payment/charge.js', 'module.exports = () => require("../src/app").token;');
  a.write('src/app.js', 'exports.token = "valid";');
  const from = a.commit('payment depends on the token');
  a.checks.examples.paths = ['payment/'];
  a.save({ head: from, checks: a.checks });
  a.commit('share');
  a.write('src/app.js', 'exports.accessToken = "valid";');
  const head = a.commit('rename only the token');
  const value = execFileSync(process.execPath, ['-p', 'require("./payment/charge")()'],
    { cwd: a.dir, encoding: 'utf8' }).trim();
  assert.equal(value, 'undefined');
  const impact = a.impact({
    'src/app.js': { consumers: ['payment/charge.js'], evidence: 'charge() returned ' + value },
  });
  for (const flags of [[], ['--diff']]) {
    const initial = a.inspect(...flags);
    assert.deepEqual(initial.changed, ['src/app.js']);
    assert.equal(initial.needsImpact, true);
    assert.deepEqual(initial.reuse, []);
    const scope = a.inspect(...flags, ...impact);
    assert.deepEqual(scope.indirect, { examples: ['payment/charge.js'] });
    assert.ok(scope.recheck.includes('examples'));
    assert.deepEqual(scope.reuse, []);
    assert.ok(scope.recheck.includes('test-discovery'));
  }
  const { examples, ...direct } = a.checks;
  fs.writeFileSync(a.results, JSON.stringify({ head, checks: direct }));
  assert.match(a.run('--results', a.results).stderr, /impact/);
  assert.match(a.run(...impact, '--results', a.results).stderr, /missing.*examples/);
  fs.writeFileSync(a.results, JSON.stringify({ head, checks: { ...direct, examples: { status: 'blocked' } } }));
  const blocked = a.inspect(...impact, '--results', a.results).checks.examples;
  assert.equal(blocked.sha, from);
  assert.ok(blocked.paths.includes('src/app.js'));
  const saved = a.save({ head, checks: { ...direct, examples: {
    ...examples, status: 'fail', findings: ['Token missing'], evidence: 'charge() returned undefined',
  } } }, ...impact);
  assert.equal(saved.checks.examples.sha, head);
  assert.ok(saved.checks.examples.paths.includes('src/app.js'));
  assert.equal(saved.checks['test-discovery'].sha, from);
  a.commit('share expanded coverage');
  a.write('src/app.js', 'exports.token = "restored";');
  assert.deepEqual(a.inspect('--diff').affected.examples, ['src/app.js']);
});

test('unbounded and unmapped impacts require full coverage, stale or partial evidence is refused', t => {
  const a = project(t);
  a.save({ head: a.head, checks: a.checks });
  a.commit('share');
  a.write('tests/app.js', 'updated');
  a.commit('changed tests');
  for (const row of [null, { consumers: ['other/worker.js'], evidence: 'Separate reader' }]) {
    const scope = a.inspect('--diff', ...a.impact({ 'tests/app.js': row }));
    assert.equal(scope.mode, 'full');
    assert.equal(scope.recheck.length, 9);
    assert.deepEqual(scope.reuse, []);
  }
  const cleared = { 'tests/app.js': { consumers: [], evidence: 'No production code changed.' } };
  assert.equal(a.run(...a.impact(cleared, a.head)).status, 2);
  assert.equal(a.run(...a.impact({})).status, 2);
  assert.equal(a.run(...a.impact({ 'tests/app.js': { consumers: [] } })).status, 2);
  assert.equal(a.inspect(...a.impact(cleared)).reuse.length, 6);
});

test('a sync commit on a sibling branch cannot supply evidence', t => {
  const a = project(t);
  a.git('switch', '-qc', 'other');
  a.write('src/app.js', 'other branch');
  const head = a.commit('other source');
  fs.writeFileSync(a.results, JSON.stringify({ head, checks: a.checks }));
  const baselineData = a.inspect('--results', a.results);
  a.git('switch', '-q', 'main');
  a.write(baseline, JSON.stringify(baselineData));
  const integrated = a.commit('copied baseline only');
  const scope = a.inspect();
  assert.equal(scope.mode, 'full');
  assert.match(scope.reason, /divergent/);
  assert.deepEqual(scope.reuse, []);
  const checks = { ...a.checks, examples: { status: 'blocked' } };
  fs.writeFileSync(a.results, JSON.stringify({ head: integrated, checks }));
  const stale = a.run('--results', a.results, '--trunk', 'main', '--write');
  assert.equal(stale.status, 2);
  assert.match(stale.stderr, /blocked evidence/);
  assert.equal(a.git('status', '--porcelain'), '');
  a.save({ head: integrated, checks: a.checks });
  a.commit('replace orphaned evidence with verified results');
  assert.deepEqual(a.inspect().recheck, live);
});

test('invalid coverage, incomplete scores and blocked first runs never write a baseline', t => {
  const a = project(t);
  for (const checks of [
    {},
    { ...a.checks, instructions: { status: 'blocked' } },
    { ...a.checks, examples: { ...a.checks.examples, paths: ['../private'] } },
    { ...a.checks, examples: { ...a.checks.examples, paths: ['/tmp/local'] } },
  ]) {
    fs.writeFileSync(a.results, JSON.stringify({ head: a.head, checks }));
    assert.equal(a.run('--trunk', 'main', '--results', a.results, '--write').status, 2);
    assert.equal(fs.existsSync(path.join(a.dir, baseline)), false);
  }
});

const editor = 'packages/editor';
const ui = 'packages/ui';
const scopeFlags = ['--scope', editor];
const isolated = { consumers: [], evidence: 'No callers outside the changed example.' };

function areaChecks(a, dir) {
  return Object.fromEntries(Object.entries(a.checks).map(([key, row]) => [key, {
    ...row, paths: [dir + '/'], evidence: 'Replayed the edit in ' + dir,
  }]));
}

function workspace(t) {
  const a = project(t);
  a.write(ui + '/index.js', 'ui');
  a.write('apps/web/index.js', 'web');
  const start = a.commit('workspace');
  a.checks.examples.paths = ['packages/', 'apps/web/'];
  a.checks.placement.paths = ['packages/'];
  const rows = a.save({ head: start, checks: a.checks });
  a.write(baseline, JSON.stringify({ ...rows, version: 1 }));
  a.commit('legacy whole-repo audit');
  return { ...a, start };
}

function addEditor(a) {
  a.write(editor + '/package.json', '{"name":"editor"}');
  a.write(editor + '/index.js', 'editor');
  return a.commit('add an editor package');
}

test('a scoped v2 upgrade preserves pending UI edits and traces editor consumers in another clone', t => {
  const a = workspace(t);
  a.write(ui + '/index.js', 'unreviewed change');
  a.commit('edit UI');
  const head = addEditor(a);
  const initial = a.inspect('--diff');
  assert.deepEqual(initial.suggestedScopes, [editor]);
  assert.equal(initial.mode, 'diff');
  const focused = a.inspect('--scope', editor + '/', '--diff');
  assert.equal(focused.scope, editor);
  assert.equal(focused.mode, 'full');
  assert.deepEqual(focused.previous, {});
  assert.equal(focused.recheck.length, 9);
  const checks = areaChecks(a, editor);
  const saved = a.save({ head, scope: editor, checks }, ...scopeFlags);
  assert.equal(saved.version, 2);
  assert.equal(saved.checks.examples.sha, a.start);
  assert.equal(saved.checks.examples.scoped[editor].sha, head);
  a.commit('share scoped verification');
  const b = a.clone();
  assert.deepEqual(b.inspect(...scopeFlags).recheck, live);
  assert.equal(b.inspect('--scope', ui).mode, 'full');
  const pending = b.inspect();
  assert.equal(pending.mode, 'incremental');
  assert.deepEqual(pending.affected.examples, [ui + '/index.js']);
  assert.equal(pending.needsImpact, true);
  assert.deepEqual(pending.changed, [editor + '/index.js', editor + '/package.json', ui + '/index.js']);
  const impact = b.impact({
    [ui + '/index.js']: isolated, [editor + '/package.json']: isolated,
    [editor + '/index.js']: { consumers: ['apps/web/index.js'], evidence: 'Web uses the changed API.' },
  });
  const global = b.inspect(...impact);
  assert.deepEqual(global.indirect.examples, ['apps/web/index.js']);
  assert.ok(!global.reviewScopes.examples);
  assert.ok(global.recheck.includes('placement'));
  const updated = b.save({
    head: global.head, verifiedScopes: global.reviewScopes,
    checks: Object.fromEntries(global.recheck.map(key => [key, a.checks[key]])),
  }, ...impact);
  assert.equal(updated.checks.examples.scoped[editor].sha, head);
  assert.equal(updated.checks.examples.sha, global.head);
  assert.equal(updated.checks.enforcement.scoped, undefined);
  const next = b.commit('refresh the checks that covered UI and the live checks');
  // The other root rows still predate editor, so its callers remain in scope.
  assert.deepEqual(b.inspect().changed, [editor + '/index.js', editor + '/package.json']);
  const full = b.save({ head: next, checks: a.checks }, '--full');
  assert.equal(full.checks.examples.scoped, undefined);
  assert.equal(full.checks.examples.sha, next);
});

test('separate diffs catch a reversion to the root snapshot and a deleted scoped package', t => {
  const a = workspace(t);
  a.write(ui + '/index.js', 'v2');
  const head = a.commit('change an existing package');
  a.save({ head, scope: ui, checks: areaChecks(a, ui) }, '--scope', ui);
  a.commit('record UI v2');
  a.write(ui + '/index.js', 'ui');
  a.commit('revert UI to its original contents');
  const reverted = a.inspect('--diff');
  assert.deepEqual(reverted.affected.examples, [ui + '/index.js']);
  assert.deepEqual(reverted.reviewScopes.examples, [ui]);
  assert.deepEqual(a.inspect('--scope', ui).changed, [ui + '/index.js']);
  const editorHead = addEditor(a);
  a.save({ head: editorHead, scope: editor, checks: areaChecks(a, editor) }, ...scopeFlags);
  a.commit('track a second directory');
  a.git('rm', '-rq', editor);
  const removed = a.commit('remove editor entirely');
  const plan = a.inspect();
  assert.deepEqual(plan.reviewScopes.examples, [editor, ui]);
  assert.ok(plan.changed.includes(editor + '/package.json'));
  assert.ok(plan.affected.examples.includes(editor + '/index.js'));
  const impact = a.impact(Object.fromEntries(plan.changed.map(p => [p, isolated])));
  const updated = a.save({ head: removed, verifiedScopes: plan.reviewScopes, checks: a.checks }, ...impact);
  assert.equal(updated.checks.examples.scoped, undefined);
});

test('scoped results work before a global audit, retry blocked work and preserve sibling findings', t => {
  const a = project(t);
  const head = addEditor(a);
  const checks = areaChecks(a, editor);
  const first = a.save({ head, scope: editor, checks }, ...scopeFlags);
  assert.equal(first.checks.examples.sha, undefined);
  a.commit('start with just editor');
  assert.equal(a.inspect().mode, 'full');
  assert.deepEqual(a.inspect(...scopeFlags, '--diff').recheck, live);
  const shared = a.git('rev-parse', 'HEAD');
  const blocked = a.save({ head: shared, scope: editor,
    checks: { ...liveResults(checks), examples: { status: 'blocked' } } }, ...scopeFlags);
  assert.deepEqual(blocked.checks.examples.scoped[editor], {
    ...checks.examples, sha: head, blocked: true,
  });
  a.commit('record missing access');
  assert.deepEqual(a.inspect(...scopeFlags, '--diff').recheck, ['examples', ...live]);
  const other = areaChecks(a, 'src');
  other.examples.status = 'fail';
  other.examples.findings = ['Missing example in src'];
  const updated = a.save({ head: a.git('rev-parse', 'HEAD'), scope: 'src', checks: other }, '--scope', 'src');
  assert.deepEqual(updated.checks.examples.scoped[editor], blocked.checks.examples.scoped[editor]);
  a.commit('share another scope');
  const saved = a.save({ head: a.git('rev-parse', 'HEAD'), scope: editor,
    checks: { ...liveResults(checks), examples: checks.examples } }, ...scopeFlags);
  assert.equal(saved.checks.examples.scoped[editor].blocked, undefined);
  assert.deepEqual(saved.checks.examples.scoped.src.findings, ['Missing example in src']);
  a.commit('editor recovered');
  assert.equal(a.inspect().effectiveStatus.examples, 'fail');
});

test('scoped impact follows both directions across boundaries and remembers an outside producer', t => {
  const a = workspace(t);
  const head = addEditor(a);
  const checks = areaChecks(a, editor);
  a.save({ head, scope: editor, checks }, ...scopeFlags);
  a.commit('share');
  a.write('src/app.js', 'contract');
  const current = a.commit('change outside editor');
  const pending = a.inspect(...scopeFlags);
  assert.equal(pending.needsImpact, true);
  assert.deepEqual(pending.recheck, live);
  const changes = {
    'src/app.js': { consumers: [editor + '/index.js', 'apps/web/index.js'], evidence: 'Both use this API.' },
  };
  assert.match(a.run(...scopeFlags, ...a.impact(changes)).stderr, /scope/);
  const impact = a.impact(changes, current, editor);
  const expanded = a.inspect(...scopeFlags, ...impact);
  assert.equal(expanded.recheck.length, 9);
  assert.deepEqual(expanded.externalConsumers, ['apps/web/index.js']);
  const saved = a.save({ head: current, scope: editor, checks }, ...scopeFlags, ...impact);
  assert.ok(saved.checks.examples.scoped[editor].paths.includes('src/app.js'));
  a.commit('remember dependency');
  a.write('src/app.js', 'contract v2');
  assert.deepEqual(a.inspect(...scopeFlags, '--diff').affected.examples, ['src/app.js']);
  assert.deepEqual(a.inspect().reviewScopes.examples, [editor]);
  a.write('pnpm-lock.yaml', 'root');
  assert.equal(a.inspect(...scopeFlags).mode, 'full');
  assert.equal(a.inspect().mode, 'full');
});

test('scope paths, overlapping baselines and mismatched results fail closed', t => {
  const a = workspace(t);
  const head = addEditor(a);
  const checks = areaChecks(a, editor);
  const data = { head, scope: editor, checks };
  fs.writeFileSync(a.results, JSON.stringify(data));
  assert.match(a.run('--full', '--results', a.results).stderr, /scope/);
  fs.writeFileSync(a.results, JSON.stringify({ ...data, scope: ui }));
  assert.match(a.run(...scopeFlags, '--results', a.results).stderr, /scope/);
  a.save(data, ...scopeFlags);
  a.commit('register editor');
  a.write(editor + '/src/app.js', 'app');
  a.write(editor + '-old/AGENTS.md', 'different package');
  fs.symlinkSync(ui, path.join(a.dir, 'link'));
  assert.match(a.run(...scopeFlags, '--scope', ui).stderr, /one --scope/);
  for (const dir of ['', '.', '..', 'src/../packages', '.git', 'link', a.dir, 'missing',
    'src/app.js', 'packages', editor + '/src']) {
    assert.equal(a.run('--scope', dir).status, 2, dir);
  }
  assert.equal(a.inspect('--scope', editor + '-old').scope, editor + '-old');
  assert.deepEqual(a.inspect(...scopeFlags).affected.examples, [editor + '/src/app.js']);
  const malformed = JSON.parse(fs.readFileSync(path.join(a.dir, baseline), 'utf8'));
  malformed.checks.examples.scoped.packages = malformed.checks.examples.scoped[editor];
  a.write(baseline, JSON.stringify(malformed));
  const badHead = a.commit('overlapping scope entries');
  assert.equal(a.inspect().mode, 'full');
  fs.writeFileSync(a.results, JSON.stringify({ ...data, head: badHead }));
  assert.equal(a.run(...scopeFlags, '--results', a.results, '--trunk', 'main', '--write').status, 2);
  assert.equal(a.git('status', '--porcelain'), '');
});

test('an editor outside every root coverage path still requires consumer tracing after a scoped pass', t => {
  const a = project(t);
  a.save({ head: a.head, checks: a.checks });
  a.commit('only src and tests are covered');
  const head = addEditor(a);
  assert.deepEqual(a.inspect().suggestedScopes, [editor]);
  const checks = areaChecks(a, editor);
  a.save({ head, scope: editor, checks }, ...scopeFlags);
  a.commit('editor audited independently');
  const pending = a.inspect('--diff');
  assert.deepEqual(pending.recheck, live);
  assert.equal(pending.needsImpact, true);
  const impact = a.impact({
    [editor + '/index.js']: { consumers: ['src/app.js'], evidence: 'App loads this export.' },
    [editor + '/package.json']: isolated,
  });
  const final = a.inspect('--diff', ...impact);
  assert.ok(final.recheck.includes('examples'));
  assert.deepEqual(final.indirect.examples, ['src/app.js']);
  const data = { head: pending.head, checks: a.checks };
  fs.writeFileSync(a.results, JSON.stringify(data));
  assert.match(a.run('--diff', ...impact, '--results', a.results).stderr, /verifiedScopes/);
  const shallow = a.clone('--depth', '1');
  assert.equal(shallow.inspect(...scopeFlags).mode, 'full');
  assert.equal(shallow.inspect().mode, 'full');
});

test('a first blocked scoped check keeps no invented score and a retry only verifies outstanding checks', t => {
  const a = workspace(t);
  const head = addEditor(a);
  const checks = areaChecks(a, editor);
  const saved = a.save({ head, scope: editor, checks: {
    ...checks, examples: { status: 'blocked' },
  } }, ...scopeFlags);
  assert.equal(saved.checks.examples.sha, a.start);
  assert.deepEqual(saved.checks.examples.scoped[editor], { blocked: true });
  const shared = a.commit('share eight complete checks');
  for (const flags of [[], ['--diff']]) {
    assert.deepEqual(a.inspect(...scopeFlags, ...flags).recheck, ['examples', ...live]);
    assert.deepEqual(a.inspect(...flags).reviewScopes.examples, [editor]);
  }
  const retry = a.save({ head: shared, scope: editor,
    checks: { ...liveResults(checks), examples: checks.examples } }, ...scopeFlags);
  assert.equal(retry.checks.examples.scoped[editor].sha, shared);
  assert.equal(retry.checks.examples.sha, a.start);
});

test('a scoped pass leaves global failures open and narrower path lists cannot hide edits', t => {
  const a = project(t);
  const head = addEditor(a);
  a.checks.examples = {
    ...a.checks.examples, status: 'fail', findings: ['UI still broken'], paths: ['packages/'],
  };
  a.save({ head, checks: a.checks });
  const shared = a.commit('global finding');
  const checks = areaChecks(a, editor);
  checks.examples.paths = [editor + '/package.json'];
  a.save({ head: shared, scope: editor, checks }, ...scopeFlags);
  a.commit('a pass for editor only');
  const global = a.inspect();
  assert.equal(global.effectiveStatus.examples, 'fail');
  assert.deepEqual(global.previous.examples.findings, ['UI still broken']);
  a.write(editor + '/index.js', 'new example');
  assert.deepEqual(a.inspect('--diff').reviewScopes.examples, [editor]);
  a.write('packages/AGENTS.md', 'new shared rules');
  assert.ok(a.inspect(...scopeFlags, '--diff').affected.examples.includes('packages/AGENTS.md'));
});
