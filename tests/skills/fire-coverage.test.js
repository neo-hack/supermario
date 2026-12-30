const assert = require('node:assert/strict');
const { spawnSync } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');

const root = path.resolve(__dirname, '../../skills/fire');
const checker = path.join(root, 'scripts/check-coverage.py');
const snapshot = 'a'.repeat(40) + '+worktree-1';
const surface = { id: 'surface', method: 'trace plugin registration' };
const imports = { id: 'imports', method: 'inspect static imports' };
const plan = { snapshot, slices: [surface, imports] };
const pass = { ...imports, snapshot, status: 'PASS', evidence: 'No imports in the package graph.' };
const issue = { ...surface, snapshot, status: 'ISSUES', evidence: 'registry.ts:18 loads this plugin by name.' };

function check(data, code) {
  const result = spawnSync('python3', [checker], {
    encoding: 'utf8', input: JSON.stringify(data),
  });
  if (result.error) throw result.error;
  assert.equal(result.status, code, result.stderr || result.stdout);
  if (code === 2) assert.match(result.stderr, /Invalid coverage input/);
  else return JSON.parse(result.stdout);
}

test('the linked swarm example preserves the live caller even when static analysis passes', () => {
  const entry = fs.readFileSync(path.join(root, 'SKILL.md'), 'utf8');
  assert.ok(entry.includes('references/parallel-analysis.md#aggregate'));
  const guide = fs.readFileSync(path.join(root, 'references/parallel-analysis.md'), 'utf8');
  assert.ok(guide.includes('(pstack-adapter.md)'));
  assert.ok(guide.includes('`swarm`'));
  assert.ok(guide.includes('scripts/check-coverage.py'));
  const example = guide.split('```json\n')[1].split('\n```')[0];
  const result = check(JSON.parse(example), 0);
  assert.deepEqual(result.pass, ['imports']);
  assert.deepEqual(result.issues, ['surface']);
  assert.deepEqual(result.gaps, {});
  assert.deepEqual(result.retry, {});
});

test('retry only absent or invalid slices once and keep valid evidence', () => {
  for (const bad of [
    null, { snapshot: 'b'.repeat(40) }, { snapshot: 'a'.repeat(40) + '+other-edits' },
    { method: 'grep' }, { evidence: '  ' }, { status: 'SAFE_TO_DELETE' },
  ]) {
    const input = { ...plan, reports: bad ? [pass, { ...issue, ...bad }] : [pass] };
    const first = check(input, 1);
    assert.deepEqual(Object.keys(first.retry), ['surface']);
    assert.deepEqual(first.pass, ['imports']);
    const recovered = check({ ...input, retries: [issue] }, 0);
    assert.deepEqual(recovered.issues, ['surface']);
    const final = check({ ...input, retries: input.reports.slice(1) }, 1);
    assert.deepEqual(final.retry, {});
    assert.deepEqual(Object.keys(final.gaps), ['surface']);
  }
});

test('a blocked consumer check leaves a gap and cannot be replaced with a passing vote', () => {
  const blocked = { ...issue, status: 'BLOCKED', evidence: 'Missing consumer fixture' };
  const input = { ...plan, reports: [pass, blocked] };
  const result = check(input, 1);
  assert.match(result.gaps.surface, /Missing consumer fixture/);
  assert.deepEqual(result.retry, {});
  check({ ...input, retries: [{ ...issue, status: 'PASS' }] }, 2);
});

test('a lost retry leaves a gap even when another worker recovers', () => {
  const result = check({ ...plan, reports: [], retries: [pass] }, 1);
  assert.deepEqual(result.pass, ['imports']);
  assert.deepEqual(result.gaps, { surface: 'missing report' });
  assert.deepEqual(result.retry, {});
});

test('reject empty, duplicate or unassigned slices and attempts to replace valid findings', () => {
  const complete = { ...plan, reports: [issue, pass] };
  for (const patch of [
    { slices: [] }, { slices: [surface, surface] }, { snapshot: '' },
    { reports: [pass, pass] }, { reports: [{ ...pass, id: 'unknown' }] },
    { retries: [{ ...issue, status: 'PASS' }] },
  ]) check({ ...complete, ...patch }, 2);
});
