const assert = require('node:assert/strict');
const { spawnSync } = require('node:child_process');
const { mkdtempSync, rmSync, writeFileSync } = require('node:fs');
const { tmpdir } = require('node:os');
const path = require('node:path');
const test = require('node:test');

const checker = path.resolve(__dirname, '../../skills/agent-ready/scripts/check-pr-stack.py');
const target = 'release/v2';
const sha = n => String(n).padStart(40, '0');

function open(number, baseRefName = target) {
  return {
    number, baseRefName, headRefName: 'task/' + number, headRefOid: sha(number),
    state: 'OPEN', isDraft: false, isCrossRepository: false, autoMergeRequest: null,
    mergedAt: null, mergeCommit: null,
  };
}

function merged(number, base) {
  return {
    ...open(number, base), state: 'MERGED', mergedAt: '2025-01-01T00:00:00Z',
    mergeCommit: { oid: sha(100 + number) },
  };
}

function check(t, prs, comparisons = {}) {
  const cwd = mkdtempSync(path.join(tmpdir(), 'agent-ready-stack-'));
  t.after(() => rmSync(cwd, { recursive: true, force: true }));
  const write = (file, data) => writeFileSync(path.join(cwd, file), data, { mode: 0o755 });
  for (const pr of prs) write('pr-' + pr.number, JSON.stringify(pr));
  for (const [pair, ancestor] of Object.entries(comparisons)) {
    write(pair.split('/').map(sha).join('...'), sha(ancestor));
  }
  write('gh', [
    '#!/bin/sh',
    'case "$*" in',
    '  "pr view "*" --repo team/product --json "*) cat "pr-$3" ;;',
    '  "api repos/team/product/git/ref/heads/release/v2 --jq .object.sha") echo ' + sha(999) + ' ;;',
    '  "api repos/team/product/compare/"*"?per_page=1 --jq .merge_base_commit.sha")',
    '    cat "$(basename "$2" "?per_page=1")" ;;',
    '  *) echo "unexpected gh command: $*" >&2; exit 1 ;;',
    'esac',
  ].join('\n'));
  const result = spawnSync('python3', [checker, '--repo', 'team/product', '--target', target,
    ...prs.map(pr => String(pr.number))], {
    cwd, encoding: 'utf8', env: { ...process.env, PATH: cwd + ':' + process.env.PATH },
  });
  if (result.error) throw result.error;
  return { code: result.status, output: result.stdout + result.stderr };
}

test('only the root is a candidate while children target open parents', t => {
  const result = check(t, [open(1), open(2, 'task/1'), open(3, 'task/2')]);
  assert.equal(result.code, 0, result.output);
  assert.match(result.output, /VERIFY #1/);
  assert.doesNotMatch(result.output, /VERIFY #[23]/);
});

test('a merged root leaves a child on the old base blocked until retargeted', t => {
  const result = check(t, [merged(1), open(2, 'task/1')], { '101/999': 101 });
  assert.equal(result.code, 1, result.output);
  assert.match(result.output, /#2.*task\/1.*release\/v2/);
  assert.doesNotMatch(result.output, /VERIFY/);
});

test('three merged PRs can still leave two changes on intermediate branches', t => {
  const result = check(t, [merged(1), merged(2, 'task/1'), merged(3, 'task/2')], { '101/999': 101 });
  assert.equal(result.code, 1, result.output);
  assert.match(result.output, /#2.*task\/1/);
  assert.match(result.output, /#3.*task\/2/);
  assert.doesNotMatch(result.output, /VERIFY|CHECK CONTENT/);
});

test('a retargeted child needs its parent history or a restack after squash', t => {
  for (const [ancestor, code] of [[0, 1], [1, 0], [101, 0]]) {
    const result = check(t, [merged(1), open(2)], { '101/999': 101, '101/2': ancestor });
    assert.equal(result.code, code, result.output);
    assert.match(result.output, code ? /restack.*#2/i : /VERIFY #2/);
  }
});

test('check the merge results on target, not the original heads', t => {
  const prs = [merged(1), merged(2)];
  const result = check(t, prs, { '101/999': 101, '102/999': 102 });
  assert.equal(result.code, 0, result.output);
  assert.match(result.output, /CHECK CONTENT.*release\/v2/);
  const missing = check(t, prs, { '101/999': 101, '102/999': 101 });
  assert.equal(missing.code, 1, missing.output);
  assert.match(missing.output, /#2.*unreachable/);
});

test('a blocked chain never recommends another PR', t => {
  for (const [prs, reason] of [
    [[{ ...open(1), isDraft: true }], /draft/],
    [[{ ...open(1), state: 'CLOSED' }], /CLOSED/],
    [[{ ...open(1), autoMergeRequest: {} }], /auto-merge/],
    [[open(1), open(2)], /expected task\/1/],
    [[open(1), merged(2)], /merged before #1/],
    [[{ ...merged(1), mergeCommit: null }], /missing merge evidence/],
  ]) {
    const result = check(t, prs, { '102/999': 102 });
    assert.equal(result.code, 1, result.output);
    assert.match(result.output, reason);
    assert.doesNotMatch(result.output, /VERIFY|CHECK CONTENT/);
  }
});

test('an unavailable comparison is unverified, even with a merged PR', t => {
  const result = check(t, [merged(1), open(2)]);
  assert.equal(result.code, 2, result.output);
  assert.match(result.output, /UNVERIFIED/);
  assert.doesNotMatch(result.output, /VERIFY|CHECK CONTENT/);
});
