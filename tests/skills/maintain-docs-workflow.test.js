const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');

const skillDir = path.resolve(__dirname, '../../skills/maintain-docs');

function read(relativePath) {
  return fs.readFileSync(path.join(skillDir, relativePath), 'utf8');
}

function sectionBetween(source, startMarker, endMarker) {
  const start = source.indexOf(startMarker);
  assert.notEqual(start, -1, `missing start marker: ${startMarker}`);

  const end = source.indexOf(endMarker, start + startMarker.length);
  assert.notEqual(end, -1, `missing end marker after ${startMarker}: ${endMarker}`);

  return source.slice(start, end);
}

function assertIncludesAll(source, expected, label) {
  for (const text of expected) {
    assert.ok(source.includes(text), `expected ${label} to include: ${text}`);
  }
}

function slugify(heading) {
  return heading.toLowerCase().replace(/[^a-z0-9 -]/g, '').trim().replace(/ +/g, '-');
}

test('maintain-docs declared reference files exist', () => {
  const skill = read('SKILL.md');
  const references = new Set(skill.match(/\breferences\/[a-z0-9-]+\.md\b/g) || []);

  assert.ok(references.size > 0, 'expected local references in the skill entrypoint');
  for (const reference of references) {
    assert.ok(fs.statSync(path.join(skillDir, reference)).isFile(), `${reference} must be a file`);
  }
});

test('maintenance runs define a coverage unit for every supported document', () => {
  const units = sectionBetween(read('SKILL.md'), '### Coverage Units', '### Verify Behavior, Not Just Code');

  for (const doc of ['README.md', 'PRODUCT.md', 'FEATURES.md', 'ARCHITECTURE.md', 'CONTRIBUTING.md', 'TUTORIAL.md']) {
    assert.match(units, new RegExp(`\\| \`${doc.replace('.', '\\.')}\` \\|`), `coverage unit missing for ${doc}`);
  }
  assertIncludesAll(units, ['**Live-verified**', '**Source-checked**', '**Unverified**'], 'Coverage Units');
});

test('reading code is never reported as live verification', () => {
  const verify = sectionBetween(read('SKILL.md'), '### Verify Behavior, Not Just Code', '### Triage');

  assertIncludesAll(verify, [
    'reading the code is source-checking, not live verification',
    'Do not run commands that deploy, publish, send messages, change real user data',
    'do not describe it in the document as verified',
    'scratch directory outside the repository',
    'Do not commit them.',
  ], 'Verify Behavior');
});

test('triage separates doc drift, product gaps, and goal conflicts without editing product code', () => {
  const triage = sectionBetween(read('SKILL.md'), '### Triage', '### Outcomes');

  assertIncludesAll(triage, [
    '**Doc drift**',
    '**Product gap**',
    '**Goal conflict**',
    'Do not rewrite the document to match the failure.',
    'List both sides with evidence and ask the user.',
    'Never edit product code, tests, or configuration during a maintenance run.',
  ], 'Triage');
});

test('runs end with an outcome and the report states coverage and unverified items', () => {
  const skill = read('SKILL.md');
  const outcomes = sectionBetween(skill, '### Outcomes', '## Workflow');
  assertIncludesAll(outcomes, ['**clean**', '**changed**', '**blocked**'], 'Outcomes');

  const report = sectionBetween(skill, '### Phase 6: Report', '## Common Mistakes');
  assertIncludesAll(report, [
    'The outcome: `clean`, `changed`, or `blocked`',
    'Coverage: how many units were live-verified, source-checked, or unverified',
    'Each unverified unit and why it could not be checked.',
    'Each actual edit, by coverage unit.',
    'Product gaps and goal conflicts found',
  ], 'Phase 6 report');
});

test('PRODUCT.md maintenance asks on conflicts, gates pending claims, and falls back on baseline', () => {
  const product = read('references/product.md');
  const steps = sectionBetween(product, '### Maintaining the Structure', '## Document Relationships');
  assertIncludesAll(steps, [
    '**Git commit.**',
    '**File modification time.**',
    '**No baseline.**',
    'State which baseline you used in the report.',
    '**Stop on conflicts.**',
    'every repository path cited anywhere in the document still exists',
    'Report them as live-verified only when observed in the running product',
  ], 'Maintaining the Structure');

  const codeAndDocs = sectionBetween(product, '### Code and Docs', '### Pending Claims');
  assertIncludesAll(codeAndDocs, [
    '**Hard rule:**',
    'do not pick a side',
    '**Documented, not built.**',
    '**Built, not documented.**',
    'In audit mode, report the conflict and do not ask.',
  ], 'Code and Docs');

  const pending = sectionBetween(product, '### Pending Claims', 'Write assumptions explicitly:');
  assertIncludesAll(pending, [
    'keep it as an Open Question or Unknown',
    'In audit mode, list each pending claim',
  ], 'Pending Claims');
});

test('in-file anchors point at existing headings', () => {
  for (const file of ['SKILL.md', 'references/product.md']) {
    const source = read(file);
    const slugs = new Set(
      [...source.matchAll(/^#{1,6} (.+)$/gm)].map((match) => slugify(match[1])),
    );
    for (const [, anchor] of source.matchAll(/\]\(#([a-z0-9-]+)\)/g)) {
      assert.ok(slugs.has(anchor), `${file} links to missing anchor #${anchor}`);
    }
  }
});
