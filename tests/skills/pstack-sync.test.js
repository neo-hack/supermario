const assert = require('node:assert/strict');
const { execFileSync } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const test = require('node:test');
const { pathToFileURL } = require('node:url');
const yaml = require('js-yaml');

const repoRoot = path.resolve(__dirname, '../..');
const syncScriptPath = path.join(repoRoot, 'scripts/sync-pstack.mjs');

let syncMod;

test.before(async () => {
  syncMod = await import(pathToFileURL(syncScriptPath).href);
});

function writeFixtureFile(filePath, content, mode = 0o644) {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  fs.writeFileSync(filePath, content);
  fs.chmodSync(filePath, mode);
}

function createTempFixture(t) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'pstack-sync-test-'));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));

  const vendorDir = path.join(root, 'vendor/pstack');
  const skillsDir = path.join(root, 'skills');
  const baselinePath = path.join(root, 'docs/pstack/baseline.json');

  writeFixtureFile(
    path.join(vendorDir, 'plugin.json'),
    JSON.stringify({ name: 'pstack', version: '1.0.0' }, null, 2) + '\n',
  );

  writeFixtureFile(
    path.join(vendorDir, 'skills/alpha/SKILL.md'),
    '---\nname: alpha\ndescription: Run alpha checks reliably. Extra details here.\n---\n# Alpha\nInitial body.\n',
  );
  writeFixtureFile(
    path.join(vendorDir, 'skills/alpha/agents/openai.yaml'),
    'policy:\n  allow_implicit_invocation: false\n',
  );
  writeFixtureFile(
    path.join(vendorDir, 'skills/alpha/scripts/run.sh'),
    '#!/usr/bin/env bash\necho alpha\n',
    0o755,
  );
  writeFixtureFile(
    path.join(vendorDir, 'skills/alpha/references/extra.md'),
    'Extra reference v1.\n',
  );

  writeFixtureFile(
    path.join(vendorDir, 'skills/setup-pstack/SKILL.md'),
    '---\nname: setup-pstack\ndescription: Configure pstack models per role.\n---\n# Setup\n',
  );

  writeFixtureFile(
    path.join(vendorDir, 'skills/in-your-own-words/SKILL.md'),
    '---\nname: in-your-own-words\ndescription: Upstream version.\n---\n# Upstream\n',
  );

  writeFixtureFile(
    path.join(skillsDir, 'in-your-own-words/SKILL.md'),
    '---\nname: in-your-own-words\ndescription: Supermario local version.\n---\n# Supermario\n',
  );

  return { root, vendorDir, skillsDir, baselinePath };
}

test('classifyFile covers all 13 three-way states and rejects empty input', () => {
  const { classifyFile } = syncMod;
  const H1 = 'aaaa';
  const H2 = 'bbbb';
  const H3 = 'cccc';

  const cases = [
    [{ expectedHash: H1, baseHash: H1, targetHash: H1 }, 'unchanged'],
    [{ expectedHash: H1, baseHash: null, targetHash: null }, 'added'],
    [{ expectedHash: H1, baseHash: null, targetHash: H1 }, 'converged-add'],
    [{ expectedHash: H1, baseHash: null, targetHash: H2 }, 'conflict-add'],
    [{ expectedHash: H1, baseHash: H1, targetHash: H2 }, 'local-modified'],
    [{ expectedHash: H1, baseHash: H1, targetHash: null }, 'local-deleted'],
    [{ expectedHash: H2, baseHash: H1, targetHash: H1 }, 'upstream-updated'],
    [{ expectedHash: H2, baseHash: H1, targetHash: H2 }, 'converged-update'],
    [{ expectedHash: H2, baseHash: H1, targetHash: H3 }, 'conflict-modify'],
    [{ expectedHash: H2, baseHash: H1, targetHash: null }, 'conflict-delete-local'],
    [{ expectedHash: null, baseHash: H1, targetHash: H1 }, 'upstream-deleted'],
    [{ expectedHash: null, baseHash: H1, targetHash: null }, 'already-deleted'],
    [{ expectedHash: null, baseHash: H1, targetHash: H2 }, 'conflict-delete-upstream'],
  ];

  for (const [input, expected] of cases) {
    assert.equal(classifyFile(input), expected, JSON.stringify(input));
  }

  assert.throws(() => classifyFile({ expectedHash: null, baseHash: null, targetHash: null }));
});

test('end-to-end sync handles initial sync, idempotency, local edits, upstream updates, deletions, conflicts, and resolve', (t) => {
  const { syncPstack, formatReport } = syncMod;
  const { root, vendorDir, skillsDir, baselinePath } = createTempFixture(t);

  const commit1 = '1111111111111111111111111111111111111111';
  const commit2 = '2222222222222222222222222222222222222222';
  const commit3 = '3333333333333333333333333333333333333333';

  const baseOpts = { repoRoot: root, vendorDir, skillsDir, baselinePath };

  // 1. Dry-run writes nothing
  const dry = syncPstack({ ...baseOpts, dryRun: true, vendorCommit: commit1 });
  assert.equal(dry.exitCode, 0);
  assert.equal(dry.summary.added, 6);
  assert.equal(fs.existsSync(baselinePath), false);
  assert.equal(fs.existsSync(path.join(skillsDir, 'alpha/SKILL.md')), false);

  // 2. Initial sync
  const init = syncPstack({ ...baseOpts, vendorCommit: commit1 });
  assert.equal(init.exitCode, 0);
  assert.equal(init.summary.added, 6);
  assert.equal(init.conflicts.length, 0);
  assert.equal(fs.existsSync(baselinePath), true);

  // Executable bit preserved
  const runShMode = fs.statSync(path.join(skillsDir, 'alpha/scripts/run.sh')).mode & 0o111;
  assert.ok(runShMode !== 0, 'executable bit should be preserved on synced scripts');

  // OpenAI YAML synthesized with policy preserved and setup-pstack synthesized without vendor file
  const alphaOpenAi = yaml.load(fs.readFileSync(path.join(skillsDir, 'alpha/agents/openai.yaml'), 'utf8'));
  assert.equal(alphaOpenAi.interface.display_name, 'Alpha');
  assert.equal(alphaOpenAi.interface.short_description, 'Run alpha checks reliably.');
  assert.equal(alphaOpenAi.interface.default_prompt, 'Use $alpha for this task.');
  assert.deepEqual(alphaOpenAi.policy, { allow_implicit_invocation: false });

  const setupOpenAi = yaml.load(fs.readFileSync(path.join(skillsDir, 'setup-pstack/agents/openai.yaml'), 'utf8'));
  assert.equal(setupOpenAi.interface.display_name, 'Setup pstack');
  assert.equal(setupOpenAi.interface.default_prompt, 'Use $setup-pstack for this task.');
  assert.equal(setupOpenAi.policy, undefined);

  // Local-override skill preserved and tracked with vendorSha256 + null baseSha256
  assert.match(fs.readFileSync(path.join(skillsDir, 'in-your-own-words/SKILL.md'), 'utf8'), /Supermario local version/);
  const baseline1Raw = fs.readFileSync(baselinePath, 'utf8');
  const baseline1 = JSON.parse(baseline1Raw);
  assert.equal(baseline1.source.commit, commit1);
  assert.equal(baseline1.skills['in-your-own-words'].mode, 'local-override');
  assert.equal(baseline1.skills['in-your-own-words'].files['SKILL.md'].baseSha256, null);
  assert.equal(typeof baseline1.skills['in-your-own-words'].files['SKILL.md'].vendorSha256, 'string');
  assert.equal(baseline1.skills['setup-pstack'].files['agents/openai.yaml'].vendorSha256, null);
  assert.equal(typeof baseline1.skills['setup-pstack'].files['agents/openai.yaml'].baseSha256, 'string');

  // 3. Idempotent rerun produces 0 writes and identical baseline.json
  const rerun = syncPstack({ ...baseOpts, vendorCommit: commit1 });
  assert.equal(rerun.exitCode, 0);
  assert.equal(rerun.baselineChanged, false);
  assert.equal(rerun.summary.unchanged, 6);
  assert.equal(fs.readFileSync(baselinePath, 'utf8'), baseline1Raw);

  // Check mode exits 0 when clean
  const checkClean = syncPstack({ ...baseOpts, check: true, vendorCommit: commit1 });
  assert.equal(checkClean.exitCode, 0);

  // 4. Local edit preserved on rerun and allowed by --check
  const localAlphaSkill = path.join(skillsDir, 'alpha/SKILL.md');
  const localEditedContent =
    '---\nname: alpha\ndescription: Run alpha checks reliably. Extra details here.\n---\n# Alpha\nSupermario local edit.\n';
  fs.writeFileSync(localAlphaSkill, localEditedContent);

  const afterLocalEdit = syncPstack({ ...baseOpts, vendorCommit: commit1 });
  assert.equal(afterLocalEdit.exitCode, 0);
  assert.equal(afterLocalEdit.summary['local-modified'], 1);
  assert.equal(fs.readFileSync(localAlphaSkill, 'utf8'), localEditedContent);

  const checkLocalEdit = syncPstack({ ...baseOpts, check: true, vendorCommit: commit1 });
  assert.equal(checkLocalEdit.exitCode, 0);
  assert.equal(checkLocalEdit.summary['local-modified'], 1);

  // 5. Upstream fast-forward update + upstream deletion on unmodified files
  writeFixtureFile(
    path.join(vendorDir, 'plugin.json'),
    JSON.stringify({ name: 'pstack', version: '1.1.0' }, null, 2) + '\n',
  );
  writeFixtureFile(
    path.join(vendorDir, 'skills/alpha/scripts/run.sh'),
    '#!/usr/bin/env bash\necho alpha-v2\n',
    0o755,
  );
  fs.rmSync(path.join(vendorDir, 'skills/alpha/references/extra.md'));

  // --check detects pending upstream sync before applying
  const checkBeforePull = syncPstack({ ...baseOpts, check: true, vendorCommit: commit2 });
  assert.equal(checkBeforePull.exitCode, 1);

  const pull2 = syncPstack({ ...baseOpts, vendorCommit: commit2 });
  assert.equal(pull2.exitCode, 0);
  assert.equal(pull2.summary['upstream-updated'], 1);
  assert.equal(pull2.summary['upstream-deleted'], 1);
  assert.equal(pull2.summary['local-modified'], 1);
  assert.match(fs.readFileSync(path.join(skillsDir, 'alpha/scripts/run.sh'), 'utf8'), /alpha-v2/);
  assert.equal(fs.existsSync(path.join(skillsDir, 'alpha/references/extra.md')), false);
  assert.equal(fs.existsSync(path.join(skillsDir, 'alpha/references')), false, 'empty dir should be pruned');
  assert.equal(fs.readFileSync(localAlphaSkill, 'utf8'), localEditedContent);
  assert.equal(JSON.parse(fs.readFileSync(baselinePath, 'utf8')).source.commit, commit2);

  // 6. Simultaneous local + upstream edit triggers conflict without overwriting target
  writeFixtureFile(
    path.join(vendorDir, 'plugin.json'),
    JSON.stringify({ name: 'pstack', version: '1.2.0' }, null, 2) + '\n',
  );
  writeFixtureFile(
    path.join(vendorDir, 'skills/alpha/SKILL.md'),
    '---\nname: alpha\ndescription: Run alpha checks reliably. Extra details here.\n---\n# Alpha\nUpstream v3 change.\n',
  );

  const conflictRun = syncPstack({ ...baseOpts, vendorCommit: commit3 });
  assert.equal(conflictRun.exitCode, 2);
  assert.equal(conflictRun.conflicts.length, 1);
  assert.equal(conflictRun.conflicts[0].path, 'alpha/SKILL.md');
  assert.equal(conflictRun.conflicts[0].status, 'conflict-modify');
  assert.equal(fs.readFileSync(localAlphaSkill, 'utf8'), localEditedContent, 'conflict must not overwrite target');
  assert.equal(
    JSON.parse(fs.readFileSync(baselinePath, 'utf8')).source.commit,
    commit2,
    'source.commit must not advance while conflicts remain',
  );

  const report = formatReport(conflictRun);
  assert.match(
    report,
    new RegExp(`git -C vendor/pstack diff ${commit2}\\.\\.${commit3} -- skills/alpha/SKILL\\.md`),
  );

  // --check also exits 2 on conflicts
  const checkConflict = syncPstack({ ...baseOpts, check: true, vendorCommit: commit3 });
  assert.equal(checkConflict.exitCode, 2);

  // 7. Manual merge + --resolve clears conflict and advances commit
  const mergedContent =
    '---\nname: alpha\ndescription: Run alpha checks reliably. Extra details here.\n---\n# Alpha\nMerged local + upstream v3.\n';
  fs.writeFileSync(localAlphaSkill, mergedContent);

  const resolveRun = syncPstack({
    ...baseOpts,
    vendorCommit: commit3,
    resolve: ['alpha/SKILL.md'],
  });
  assert.equal(resolveRun.exitCode, 0);
  assert.equal(resolveRun.conflicts.length, 0);
  assert.equal(resolveRun.resolved.length, 1);
  assert.equal(fs.readFileSync(localAlphaSkill, 'utf8'), mergedContent);

  const baseline3 = JSON.parse(fs.readFileSync(baselinePath, 'utf8'));
  assert.equal(baseline3.source.commit, commit3);
  assert.equal(baseline3.source.upstreamVersion, '1.2.0');

  const checkResolved = syncPstack({ ...baseOpts, check: true, vendorCommit: commit3 });
  assert.equal(checkResolved.exitCode, 0);
  assert.equal(checkResolved.summary['local-modified'], 1);
});

test('repository baseline.json matches vendor/pstack HEAD and passes check mode', () => {
  const baselinePath = path.join(repoRoot, 'docs/pstack/baseline.json');
  assert.ok(fs.existsSync(baselinePath), 'docs/pstack/baseline.json must exist');

  const baseline = JSON.parse(fs.readFileSync(baselinePath, 'utf8'));
  const vendorHead = execFileSync('git', ['-C', path.join(repoRoot, 'vendor/pstack'), 'rev-parse', 'HEAD'], {
    encoding: 'utf8',
  }).trim();

  assert.equal(baseline.schemaVersion, 1);
  assert.equal(baseline.source.commit, vendorHead);
  assert.equal(baseline.skills['in-your-own-words'].mode, 'local-override');
  assert.equal(Object.keys(baseline.skills).length, 60);

  const result = syncMod.syncPstack({ repoRoot, check: true });
  assert.equal(result.exitCode, 0);
  assert.equal(result.conflicts.length, 0);
  assert.equal(result.pendingUpstreamCount, 0);
});
