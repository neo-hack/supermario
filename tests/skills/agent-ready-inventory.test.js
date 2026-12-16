const assert = require('node:assert/strict');
const { spawnSync } = require('node:child_process');
const { mkdtempSync, rmSync, writeFileSync } = require('node:fs');
const { tmpdir } = require('node:os');
const path = require('node:path');
const test = require('node:test');

const helper = path.resolve(__dirname, '../../skills/agent-ready/scripts/check-test-inventory.py');

function compare(t, before, after, moves) {
  const cwd = mkdtempSync(path.join(tmpdir(), 'agent-ready-'));
  t.after(() => rmSync(cwd, { recursive: true, force: true }));
  const args = [helper, 'before', 'after'];
  writeFileSync(path.join(cwd, 'before'), before);
  writeFileSync(path.join(cwd, 'after'), after);
  if (moves !== undefined) {
    args.push('--moves', 'moves');
    writeFileSync(path.join(cwd, 'moves'), moves);
  }
  const result = spawnSync('python3', args, { cwd, encoding: 'utf8' });
  if (result.error) throw result.error;
  return result;
}

test('a move preserves package-qualified IDs even when cases share a name', (t) => {
  const result = compare(t, 'cli login\napi login', 'api login\ncli auth::login',
    'cli login\tcli auth::login');
  assert.equal(result.status, 0, result.stderr);
});

test('a focused run with a valid case and a stale selector fails', (t) => {
  const result = compare(t, 'login\nlogout', 'login');
  assert.equal(result.status, 1);
  assert.match(result.stderr, /logout/);
});

test('an unrelated addition cannot hide a lost case behind an unchanged count', (t) => {
  const result = compare(t, 'login\nlogout', 'login\nsettings');
  assert.equal(result.status, 1);
  assert.match(result.stderr, /logout/);
  assert.match(result.stderr, /settings/);
});

test('empty baselines, duplicate IDs and ambiguous renames are invalid', (t) => {
  assert.equal(compare(t, '', '').status, 2);
  assert.equal(compare(t, 'a', 'a\na').status, 2);
  assert.equal(compare(t, 'a\nb', 'b', 'a\tb').status, 2);
  assert.equal(compare(t, 'a', 'a', 'unknown\ta').status, 2);
});
