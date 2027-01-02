const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const test = require('node:test');

const skills = path.resolve(__dirname, '../../skills');
const plugin = path.resolve(skills, '../plugins/supermario/skills');
const skillNames = fs.readdirSync(skills)
  .filter(name => fs.existsSync(path.join(skills, name, 'SKILL.md')));
const baseline = JSON.parse(fs.readFileSync(path.resolve(skills, '../docs/pstack/baseline.json'), 'utf8'));
const vendored = name => baseline.skills[name]?.mode === 'synced';
const principles = skillNames.filter(name => name.startsWith('principle-') && !vendored(name));
const sources = {
  'pstack-adapter.md': '_shared/pstack-adapter.md',
  't3-adapter.md': '_shared/t3-adapter.md',
};
for (const name of principles) {
  sources[name.slice('principle-'.length) + '.md'] = name + '/SKILL.md';
}

function guideLinks(dir) {
  const pages = ['SKILL.md'];
  for (const folder of ['references', 'playbooks', 'platforms', 'presets']) {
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

const consumers = skillNames.map(name => ({ name, links: guideLinks(path.join(skills, name)) }));

function assertGuideAnchor(file, anchor) {
  const guide = fs.readFileSync(file, 'utf8');
  const headings = [...guide.matchAll(/^#{1,6} (.+)$/gm)].map(m => m[1].toLowerCase().replaceAll(' ', '-'));
  assert.ok(headings.includes(anchor), file + '#' + anchor);
}

test('the principle index lists the workflows that use each rule', () => {
  const readme = fs.readFileSync(path.resolve(skills, '../README.md'), 'utf8').split('\n');
  for (const principle of principles) {
    const source = principle + '/SKILL.md';
    const row = readme.find(line => line.includes('](skills/' + source + ')'));
    assert.ok(row, principle);
    const users = consumers
      .filter(({ links }) => links.some(link => sources[link.name] === source))
      .map(({ name }) => name);
    assert.ok(users.length, principle);
    const usedBy = row.split('|').at(-2);
    const listed = [...usedBy.matchAll(/`([a-z0-9-]+)`/g)].map(match => match[1]);
    assert.deepEqual(listed.sort(), users.sort(), principle);
  }
});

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
      if (link.anchor) assertGuideAnchor(path.join(refs, link.name), link.anchor);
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

test('Mario Mode selects tasks independently of platform and preset links', () => {
  const dir = path.join(skills, 'mario-mode');
  const entry = fs.readFileSync(path.join(dir, 'SKILL.md'), 'utf8');
  const sections = entry.split(/^## /m);
  const routes = sections.filter(section => section.includes('](./playbooks/'));
  assert.equal(routes.length, 1);
  const links = [...routes[0].matchAll(/\]\(\.\/([^)]+)\)/g)].map(match => match[1]);
  assert.deepEqual(links.sort(), [
    'playbooks/build.md', 'playbooks/modify.md', 'playbooks/polish.md',
    'playbooks/redesign.md', 'playbooks/refactor.md', 'playbooks/research.md',
    'playbooks/review.md'
  ]);
});

test('Mario Mode links playbooks, platform guides and presets in the plugin, Cursor and standalone copies', async t => {
  const standalone = fs.mkdtempSync(path.join(os.tmpdir(), 'mario-mode-'));
  t.after(() => fs.rmSync(standalone, { recursive: true, force: true }));
  const source = path.join(skills, 'mario-mode');
  await fs.promises.cp(source, standalone, { recursive: true, dereference: true });
  const guides = ['playbooks', 'platforms', 'presets'].flatMap(folder =>
    fs.readdirSync(path.join(source, folder)).filter(file => file.endsWith('.md')).map(file => path.join(folder, file))
  );
  for (const dir of [standalone, path.join(plugin, 'mario-mode'), path.resolve(skills, '../.cursor/skills/mario-mode')]) {
    const entries = fs.readdirSync(dir, { recursive: true });
    assert.deepEqual(entries.filter(file => path.basename(file) === 'SKILL.md'), ['SKILL.md']);
    assert.deepEqual(fs.readdirSync(path.join(dir, 'references')).sort(), ['fewest-steps.md', 'follow-the-system.md', 'less-is-more.md', 'pstack-adapter.md']);
    const linked = new Set();
    for (const page of ['SKILL.md', ...guides]) {
      const file = path.join(dir, page);
      const text = fs.readFileSync(file, 'utf8');
      for (const [, target, anchor] of text.matchAll(/\]\((?!https?:)([^)#\n]+\.md)(?:#([^)]+))?\)/g)) {
        const dest = path.resolve(path.dirname(file), target);
        assert.ok(fs.existsSync(dest), page + ' → ' + target);
        if (anchor) assertGuideAnchor(dest, anchor);
        if (page === 'SKILL.md' && !anchor) linked.add(path.relative(dir, dest));
      }
    }
    for (const page of guides) assert.ok(linked.has(page), page);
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
