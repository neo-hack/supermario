const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const test = require('node:test');

const skills = path.resolve(__dirname, '../../skills');
const adapter = path.join(skills, '_shared/pstack-adapter.md');
const consumers = ['fire', 'agent-ready'];

test('both skills link to the same Markdown guide in the checkout and plugin', () => {
  for (const dir of [skills, path.resolve(skills, '../plugins/supermario/skills')]) {
    for (const name of consumers) {
      const link = path.join(dir, name, 'references/pstack-adapter.md');
      assert.equal(fs.realpathSync(link), fs.realpathSync(adapter));
      assert.ok(!path.isAbsolute(fs.readlinkSync(link)));
    }
  }
});

test('standalone skills retain the adapter and the section each entry links to', async t => {
  const scratch = fs.mkdtempSync(path.join(os.tmpdir(), 'pstack guide '));
  t.after(() => fs.rmSync(scratch, { recursive: true, force: true }));
  for (const name of consumers) {
    const dir = path.join(scratch, name);
    await fs.promises.cp(path.join(skills, name), dir, { recursive: true, dereference: true });
    const entry = fs.readFileSync(path.join(dir, 'SKILL.md'), 'utf8');
    const link = entry.match(/\((references\/pstack-adapter\.md)(?:#([\w-]+))?\)/);
    assert.ok(link, name);
    const file = path.join(dir, link[1]);
    assert.ok(fs.lstatSync(file).isFile());
    const guide = fs.readFileSync(file, 'utf8');
    assert.equal(guide, fs.readFileSync(adapter, 'utf8'));
    const headings = [...guide.matchAll(/^## (.+)$/gm)].map(m => m[1].toLowerCase().replaceAll(' ', '-'));
    if (link[2]) assert.ok(headings.includes(link[2]), link[2]);
  }
});
