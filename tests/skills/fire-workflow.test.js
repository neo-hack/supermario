const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');

const root = path.resolve(__dirname, '../../skills/fire');
const methods = ['swarm', 'how', 'why', 'blast-radius', 'recall',
  'principle-subtract-before-you-add', 'principle-migrate-callers-then-delete-legacy-apis'];

test('the standalone fire guide links to each investigation step', () => {
  const entry = fs.readFileSync(path.join(root, 'SKILL.md'), 'utf8');
  const guide = fs.readFileSync(path.join(root, 'references/dead-code-risk.md'), 'utf8');
  for (const section of ['Choose an investigation', 'Evidence Checklist', 'Probe a risky removal']) {
    const anchor = section.toLowerCase().replaceAll(' ', '-');
    assert.ok(entry.includes('references/dead-code-risk.md#' + anchor));
    assert.ok(guide.includes('## ' + section));
  }
});

test('every optional fire method maps to a question and a local evidence check', () => {
  const guide = fs.readFileSync(path.join(root, 'references/dead-code-risk.md'), 'utf8');
  const table = guide.split('## Choose an investigation')[1].split('## Probe a risky removal')[0];
  const rows = table.split('\n').filter(line => line.startsWith('| ')).slice(2);
  const names = rows.map(line => {
    const [, question, method, evidence] = line.split('|').map(cell => cell.trim());
    assert.ok(question.endsWith('?') && evidence, line);
    return method.match(/^`([a-z-]+)`$/)[1];
  });
  assert.deepEqual(names.sort(), [...methods].sort());
  assert.ok(table.includes('(pstack-adapter.md)'));
});
