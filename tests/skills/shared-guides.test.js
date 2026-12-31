const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const test = require('node:test');

const skills = path.resolve(__dirname, '../../skills');
const plugin = path.resolve(skills, '../plugins/supermario/skills');
const sources = {
  'pstack-adapter.md': '_shared/pstack-adapter.md',
  't3-adapter.md': '_shared/t3-adapter.md',
  'prove-code-is-unused.md': 'principle-prove-code-is-unused/SKILL.md',
  'less-is-more.md': 'principle-less-is-more/SKILL.md',
};

function guideLinks(dir) {
  const pages = ['SKILL.md'];
  for (const folder of ['references', 'playbooks']) {
    if (!fs.existsSync(path.join(dir, folder))) continue;
    for (const file of fs.readdirSync(path.join(dir, folder), { recursive: true })) {
      if (file.endsWith('.md') && !Object.hasOwn(sources, path.basename(file))) pages.push(path.join(folder, file));
    }
  }
  const links = [];
  for (const page of pages) {
    const text = fs.readFileSync(path.join(dir, page), 'utf8');
    for (const [, label, file, anchor] of text.matchAll(/\[([^\]\n]+)\]\(([^)#\n]+)(?:#([\w-]+))?\)/g)) {
      const name = path.basename(file);
      if (Object.hasOwn(sources, name)) links.push({ page, label, file, name, anchor });
    }
  }
  return links;
}

const consumers = fs.readdirSync(skills)
  .filter(name => fs.existsSync(path.join(skills, name, 'SKILL.md')))
  .map(name => ({ name, links: guideLinks(path.join(skills, name)) }));

test('shared references resolve to one source in the checkout and plugin', () => {
  for (const { name, links } of consumers) {
    const refs = path.join(skills, name, 'references');
    const installed = Object.keys(sources).filter(file => fs.existsSync(path.join(refs, file)));
    assert.deepEqual([...new Set(links.map(link => link.name))].sort(), installed.sort(), name);
    for (const link of links) {
      const relative = path.join(path.dirname(link.page), link.file);
      assert.equal(relative, path.join('references', link.name), name);
      for (const root of [skills, plugin]) {
        const file = path.join(root, name, relative);
        assert.ok(!path.isAbsolute(fs.readlinkSync(file)));
        assert.equal(fs.realpathSync(file), fs.realpathSync(path.join(skills, sources[link.name])));
      }
      if (link.anchor) {
        const guide = fs.readFileSync(path.join(refs, link.name), 'utf8');
        const headings = [...guide.matchAll(/^## (.+)$/gm)].map(m => m[1].toLowerCase().replaceAll(' ', '-'));
        assert.ok(headings.includes(link.anchor), name + '#' + link.anchor);
      }
    }
  }
});

test('standalone copies retain the guides without sibling skills or pstack', async t => {
  const scratch = fs.mkdtempSync(path.join(os.tmpdir(), 'shared guides '));
  t.after(() => fs.rmSync(scratch, { recursive: true, force: true }));
  for (const { name, links } of consumers) {
    if (!links.length) continue;
    const dir = path.join(scratch, name);
    await fs.promises.cp(path.join(skills, name), dir, { recursive: true, dereference: true });
    for (const link of links) {
      const file = path.resolve(dir, path.dirname(link.page), link.file);
      assert.ok(fs.lstatSync(file).isFile());
      assert.deepEqual(fs.readFileSync(file), fs.readFileSync(path.join(skills, sources[link.name])));
    }
  }
  const t3Consumers = consumers
    .filter(({ links }) => links.some(link => link.name === 't3-adapter.md'))
    .map(({ name }) => name)
    .sort();
  assert.deepEqual(t3Consumers, ['poteto-mode', 'setup-pstack']);
  for (const name of ['poteto-mode', 'setup-pstack']) {
    const file = path.join(scratch, name, 'references', 't3-adapter.md');
    assert.ok(fs.lstatSync(file).isFile(), name);
    assert.deepEqual(fs.readFileSync(file), fs.readFileSync(path.join(skills, '_shared/t3-adapter.md')));
  }
});

test('Mario Mode exposes every playbook and its local references in Cursor and standalone', async t => {
  const standalone = fs.mkdtempSync(path.join(os.tmpdir(), 'mario-mode-'));
  t.after(() => fs.rmSync(standalone, { recursive: true, force: true }));
  const source = path.join(skills, 'mario-mode');
  await fs.promises.cp(source, standalone, { recursive: true, dereference: true });
  const playbooks = fs.readdirSync(path.join(source, 'playbooks')).map(file => 'playbooks/' + file);
  for (const dir of [standalone, path.resolve(skills, '../.cursor/skills/mario-mode')]) {
    const linked = new Set();
    for (const page of ['SKILL.md', ...playbooks]) {
      const file = path.join(dir, page);
      const text = fs.readFileSync(file, 'utf8');
      for (const [, target] of text.matchAll(/\]\((?!https?:)([^)#\n]+\.md)(?:#[^)]+)?\)/g)) {
        const dest = path.resolve(path.dirname(file), target);
        assert.ok(fs.existsSync(dest), page + ' → ' + target);
        if (page === 'SKILL.md') linked.add(path.relative(dir, dest));
      }
    }
    for (const page of playbooks) assert.ok(linked.has(page), page);
  }
});

test('named adapter links identify pstack skills or Markdown files', () => {
  const methods = new Set();
  for (const { links } of consumers) {
    for (const { name, label } of links) {
      if (name !== 'pstack-adapter.md') continue;
      if (label === 'pstack adapter' || label === 'Host compatibility') continue;
      assert.match(label, /^`[a-z0-9-]+(?:\/[a-z0-9-]+(?:\/[a-z0-9-]+)*\.md)?`$/);
      methods.add(label.slice(1, -1));
    }
  }
  assert.ok(methods.has('technical-writing'));
  assert.ok(methods.has('poteto-mode/playbooks/opening-a-pr.md'));
  if (!process.env.PSTACK_TEST_ROOT) return;
  const root = path.join(process.env.PSTACK_TEST_ROOT, 'skills');
  for (const method of methods) {
    const guide = method.endsWith('.md') ? method : path.join(method, 'SKILL.md');
    assert.ok(fs.readFileSync(path.join(root, guide), 'utf8').trim(), guide);
  }
});
