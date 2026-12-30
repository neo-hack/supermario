const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const test = require('node:test');

const skills = path.resolve(__dirname, '../../skills');
const plugin = path.resolve(skills, '../plugins/supermario/skills');
const adapter = '_shared/pstack-adapter.md';
const principle = 'principle-prove-code-is-unused/SKILL.md';
const consumers = [
  ['fire', 'SKILL.md', adapter],
  ['agent-ready', 'SKILL.md', adapter],
  ['fire', 'SKILL.md', principle],
  ['agent-ready', 'references/principles.md', principle],
  ['clean-code', 'SKILL.md', principle],
];

function linkedGuide(dir, entry, source) {
  const caller = path.join(dir, entry);
  const filename = source === adapter ? 'pstack-adapter.md' : 'prove-code-is-unused.md';
  const links = fs.readFileSync(caller, 'utf8').matchAll(/\]\(([^)#]+)(?:#([\w-]+))?\)/g);
  const link = [...links].find(([, file]) => path.basename(file) === filename);
  assert.ok(link, caller + ' must link to ' + filename);
  const file = path.resolve(path.dirname(caller), link[1]);
  assert.equal(file, path.join(dir, 'references', filename));
  if (link[2]) {
    const headings = fs.readFileSync(file, 'utf8').matchAll(/^## (.+)$/gm);
    assert.ok([...headings].some(m => m[1].toLowerCase().replaceAll(' ', '-') === link[2]), link[2]);
  }
  return file;
}

test('skill references resolve to one source in the checkout and plugin', () => {
  for (const root of [skills, plugin]) {
    for (const [name, entry, source] of consumers) {
      const file = linkedGuide(path.join(root, name), entry, source);
      assert.ok(!path.isAbsolute(fs.readlinkSync(file)));
      assert.equal(fs.realpathSync(file), fs.realpathSync(path.join(skills, source)));
    }
  }
});

test('standalone copies retain each guide without sibling skills or pstack', async t => {
  const scratch = fs.mkdtempSync(path.join(os.tmpdir(), 'shared guides '));
  t.after(() => fs.rmSync(scratch, { recursive: true, force: true }));
  for (const [name, entry, source] of consumers) {
    const dir = path.join(scratch, name);
    if (!fs.existsSync(dir)) {
      await fs.promises.cp(path.join(skills, name), dir, { recursive: true, dereference: true });
    }
    const file = linkedGuide(dir, entry, source);
    assert.ok(fs.lstatSync(file).isFile());
    assert.equal(fs.readFileSync(file, 'utf8'), fs.readFileSync(path.join(skills, source), 'utf8'));
  }
});
