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
    function impact(changes, head = git('rev-parse', 'HEAD')) {
      const file = path.join(root, 'impact.json');
      fs.writeFileSync(file, JSON.stringify({ head, changes }));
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
  assert.equal(preview.version, 1);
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
  a.write(baseline, JSON.stringify({ ...saved, version: 2 }));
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
  a.write('src/AGENTS.md', 'new layering rules');
  assert.equal(a.inspect().mode, 'full');
  fs.unlinkSync(path.join(a.dir, 'src/AGENTS.md'));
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
