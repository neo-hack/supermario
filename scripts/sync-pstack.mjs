#!/usr/bin/env node
import { execFileSync } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import yaml from 'js-yaml';

const SCRIPT_DIR = path.dirname(fileURLToPath(import.meta.url));
const DEFAULT_REPO_ROOT = path.resolve(SCRIPT_DIR, '..');

export const DEFAULT_SOURCE_REPO = 'https://github.com/backnotprop/pstack.git';
export const DEFAULT_SUBMODULE_PATH = 'vendor/pstack';
export const DEFAULT_PRESERVE_LOCAL_SKILLS = Object.freeze({
  'in-your-own-words':
    'Supermario owns skills/in-your-own-words and delegates via references/pstack-adapter.md',
});

export const STATUS_META = Object.freeze({
  unchanged: Object.freeze({ category: 'noop', action: 'keep', baseline: 'keep' }),
  'local-modified': Object.freeze({ category: 'local', action: 'keep', baseline: 'keep' }),
  'local-deleted': Object.freeze({ category: 'local', action: 'keep', baseline: 'keep' }),
  added: Object.freeze({ category: 'apply', action: 'write', baseline: 'advance' }),
  'upstream-updated': Object.freeze({ category: 'apply', action: 'write', baseline: 'advance' }),
  'upstream-deleted': Object.freeze({ category: 'apply', action: 'delete', baseline: 'remove' }),
  'converged-add': Object.freeze({ category: 'converged', action: 'keep', baseline: 'advance' }),
  'converged-update': Object.freeze({ category: 'converged', action: 'keep', baseline: 'advance' }),
  'already-deleted': Object.freeze({ category: 'converged', action: 'keep', baseline: 'remove' }),
  'conflict-add': Object.freeze({ category: 'conflict', action: 'conflict', baseline: 'keep' }),
  'conflict-modify': Object.freeze({ category: 'conflict', action: 'conflict', baseline: 'keep' }),
  'conflict-delete-local': Object.freeze({ category: 'conflict', action: 'conflict', baseline: 'keep' }),
  'conflict-delete-upstream': Object.freeze({ category: 'conflict', action: 'conflict', baseline: 'keep' }),
});

const WORD_OVERRIDES = new Map([
  ['api', 'API'],
  ['apis', 'APIs'],
  ['ci', 'CI'],
  ['cli', 'CLI'],
  ['css', 'CSS'],
  ['html', 'HTML'],
  ['ide', 'IDE'],
  ['javascript', 'JavaScript'],
  ['json', 'JSON'],
  ['llm', 'LLM'],
  ['mcp', 'MCP'],
  ['openai', 'OpenAI'],
  ['pr', 'PR'],
  ['pstack', 'pstack'],
  ['sql', 'SQL'],
  ['tdd', 'TDD'],
  ['typescript', 'TypeScript'],
  ['ui', 'UI'],
  ['ux', 'UX'],
  ['yaml', 'YAML'],
]);

export function classifyFile({ expectedHash = null, baseHash = null, targetHash = null }) {
  if (expectedHash && baseHash && targetHash) {
    if (expectedHash === baseHash) {
      return targetHash === baseHash ? 'unchanged' : 'local-modified';
    }
    if (targetHash === baseHash) return 'upstream-updated';
    if (targetHash === expectedHash) return 'converged-update';
    return 'conflict-modify';
  }

  if (expectedHash && baseHash && !targetHash) {
    return expectedHash === baseHash ? 'local-deleted' : 'conflict-delete-local';
  }

  if (expectedHash && !baseHash && !targetHash) {
    return 'added';
  }

  if (expectedHash && !baseHash && targetHash) {
    return targetHash === expectedHash ? 'converged-add' : 'conflict-add';
  }

  if (!expectedHash && baseHash && targetHash) {
    return targetHash === baseHash ? 'upstream-deleted' : 'conflict-delete-upstream';
  }

  if (!expectedHash && baseHash && !targetHash) {
    return 'already-deleted';
  }

  throw new Error('classifyFile requires at least one of expectedHash or baseHash');
}

export function sha256(content) {
  return crypto.createHash('sha256').update(content).digest('hex');
}

export function toDisplayName(skillName) {
  return skillName
    .split('-')
    .filter(Boolean)
    .map((word) => {
      const lower = word.toLowerCase();
      if (WORD_OVERRIDES.has(lower)) return WORD_OVERRIDES.get(lower);
      return lower.charAt(0).toUpperCase() + lower.slice(1);
    })
    .join(' ');
}

export function extractShortDescription(description, maxLength = 160) {
  const normalized = String(description ?? '')
    .trim()
    .replace(/\s+/g, ' ');
  if (!normalized) {
    throw new Error('SKILL.md frontmatter description must not be empty');
  }

  const sentenceMatch = normalized.match(/^(.+?[.!?])(?:\s|$)/);
  const candidate = sentenceMatch ? sentenceMatch[1].trim() : normalized;

  if (candidate.length <= maxLength) {
    return candidate;
  }

  const sliced = candidate.slice(0, maxLength - 3);
  const lastSpace = sliced.lastIndexOf(' ');
  const prefix = lastSpace > Math.floor(maxLength / 2) ? sliced.slice(0, lastSpace) : sliced;
  return `${prefix.replace(/[,;:\s-]+$/, '')}...`;
}

export function parseSkillFrontmatter(markdownText, sourcePath) {
  const match = markdownText.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  if (!match) {
    throw new Error(`${sourcePath}: missing YAML frontmatter`);
  }
  const parsed = yaml.load(match[1]);
  if (!parsed || typeof parsed !== 'object') {
    throw new Error(`${sourcePath}: invalid YAML frontmatter`);
  }
  if (typeof parsed.name !== 'string' || !parsed.name.trim()) {
    throw new Error(`${sourcePath}: frontmatter must define a non-empty string name`);
  }
  if (typeof parsed.description !== 'string' || !parsed.description.trim()) {
    throw new Error(`${sourcePath}: frontmatter must define a non-empty string description`);
  }
  return parsed;
}

export function renderOpenAiYaml({ skillName, skillFrontmatter, vendorOpenAiYaml = null }) {
  const doc = {
    interface: {
      display_name: toDisplayName(skillName),
      short_description: extractShortDescription(skillFrontmatter.description),
      default_prompt: `Use $${skillName} for this task.`,
    },
  };

  if (vendorOpenAiYaml !== null) {
    const parsedVendor = yaml.load(vendorOpenAiYaml);
    if (parsedVendor && typeof parsedVendor === 'object') {
      if (parsedVendor.policy !== undefined) {
        doc.policy = parsedVendor.policy;
      }
      for (const key of Object.keys(parsedVendor).sort()) {
        if (key !== 'interface' && key !== 'policy') {
          doc[key] = parsedVendor[key];
        }
      }
    }
  }

  const dumped = yaml.dump(doc, { lineWidth: 120, noRefs: true });
  return Buffer.from(`# Generated by scripts/sync-pstack.mjs from vendor/pstack.\n${dumped}`, 'utf8');
}

function readVendorGitCommit(vendorDir) {
  try {
    return execFileSync('git', ['-C', vendorDir, 'rev-parse', 'HEAD'], {
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'pipe'],
    }).trim();
  } catch (error) {
    throw new Error(`Failed to read git HEAD commit for ${vendorDir}: ${error.message}`);
  }
}

function readUpstreamVersion(vendorDir) {
  const pluginJsonPath = path.join(vendorDir, 'plugin.json');
  if (!fs.existsSync(pluginJsonPath)) {
    throw new Error(`Missing upstream plugin manifest: ${pluginJsonPath}`);
  }
  const parsed = JSON.parse(fs.readFileSync(pluginJsonPath, 'utf8'));
  if (typeof parsed.version !== 'string' || !parsed.version.trim()) {
    throw new Error(`Invalid version in ${pluginJsonPath}`);
  }
  return parsed.version;
}

function compareStrings(a, b) {
  return a < b ? -1 : a > b ? 1 : 0;
}

function walkSkillFiles(skillDir, relPrefix = '') {
  const entries = fs.readdirSync(skillDir, { withFileTypes: true }).sort((a, b) => compareStrings(a.name, b.name));
  const files = [];

  for (const entry of entries) {
    if (entry.name === '.DS_Store') continue;
    const absPath = path.join(skillDir, entry.name);
    const relPath = relPrefix ? `${relPrefix}/${entry.name}` : entry.name;
    if (entry.isDirectory()) {
      files.push(...walkSkillFiles(absPath, relPath));
    } else if (entry.isFile()) {
      const stat = fs.statSync(absPath);
      const bytes = fs.readFileSync(absPath);
      const mode = (stat.mode & 0o111) !== 0 ? 0o755 : 0o644;
      files.push({ relPath, bytes, mode });
    }
  }

  return files;
}

function readVendorSkills(vendorDir, { preserveLocalSkills, synthesizeOpenAiYaml }) {
  const vendorSkillsDir = path.join(vendorDir, 'skills');
  if (!fs.existsSync(vendorSkillsDir)) {
    throw new Error(`Missing vendor skills directory: ${vendorSkillsDir}`);
  }

  const skillEntries = fs
    .readdirSync(vendorSkillsDir, { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && fs.existsSync(path.join(vendorSkillsDir, entry.name, 'SKILL.md')))
    .sort((a, b) => compareStrings(a.name, b.name));

  const skills = new Map();

  for (const entry of skillEntries) {
    const skillName = entry.name;
    const skillDir = path.join(vendorSkillsDir, skillName);
    const rawFiles = walkSkillFiles(skillDir);
    const mode = Object.hasOwn(preserveLocalSkills, skillName) ? 'local-override' : 'synced';
    const fileMap = new Map();

    if (mode === 'local-override') {
      for (const file of rawFiles) {
        fileMap.set(file.relPath, {
          relPath: file.relPath,
          vendorSha256: sha256(file.bytes),
          expectedBytes: null,
          expectedHash: null,
          mode: file.mode,
        });
      }
      skills.set(skillName, { mode, files: fileMap });
      continue;
    }

    let skillFrontmatter = null;
    let vendorOpenAiRaw = null;

    for (const file of rawFiles) {
      if (file.relPath === 'SKILL.md') {
        skillFrontmatter = parseSkillFrontmatter(file.bytes.toString('utf8'), path.join(skillDir, 'SKILL.md'));
      }
      if (file.relPath === 'agents/openai.yaml') {
        vendorOpenAiRaw = file.bytes;
        continue;
      }
      const hash = sha256(file.bytes);
      fileMap.set(file.relPath, {
        relPath: file.relPath,
        vendorSha256: hash,
        expectedBytes: file.bytes,
        expectedHash: hash,
        mode: file.mode,
      });
    }

    if (synthesizeOpenAiYaml) {
      const rendered = renderOpenAiYaml({
        skillName,
        skillFrontmatter,
        vendorOpenAiYaml: vendorOpenAiRaw ? vendorOpenAiRaw.toString('utf8') : null,
      });
      fileMap.set('agents/openai.yaml', {
        relPath: 'agents/openai.yaml',
        vendorSha256: vendorOpenAiRaw ? sha256(vendorOpenAiRaw) : null,
        expectedBytes: rendered,
        expectedHash: sha256(rendered),
        mode: 0o644,
      });
    } else if (vendorOpenAiRaw) {
      const hash = sha256(vendorOpenAiRaw);
      fileMap.set('agents/openai.yaml', {
        relPath: 'agents/openai.yaml',
        vendorSha256: hash,
        expectedBytes: vendorOpenAiRaw,
        expectedHash: hash,
        mode: 0o644,
      });
    }

    skills.set(skillName, { mode, files: fileMap });
  }

  return skills;
}

function readBaseline(baselinePath) {
  if (!fs.existsSync(baselinePath)) {
    return { exists: false, raw: null, data: null };
  }
  const raw = fs.readFileSync(baselinePath, 'utf8');
  const data = JSON.parse(raw);
  if (!data || typeof data !== 'object' || data.schemaVersion !== 1) {
    throw new Error(`${baselinePath}: unsupported or invalid baseline schema`);
  }
  return { exists: true, raw, data };
}

function normalizeResolvePath(rawPath) {
  const posix = String(rawPath).trim().replace(/\\/g, '/').replace(/^\.\//, '');
  return posix.startsWith('skills/') ? posix.slice('skills/'.length) : posix;
}

function writeFileAtomic(destPath, content, mode) {
  fs.mkdirSync(path.dirname(destPath), { recursive: true });
  const tmpPath = `${destPath}.tmp.${process.pid}.${crypto.randomBytes(4).toString('hex')}`;
  try {
    fs.writeFileSync(tmpPath, content);
    if (mode !== undefined) {
      fs.chmodSync(tmpPath, mode);
    }
    fs.renameSync(tmpPath, destPath);
  } catch (error) {
    fs.rmSync(tmpPath, { force: true });
    throw error;
  }
}

function pruneEmptyDirs(dirPath, stopDir) {
  let current = path.resolve(dirPath);
  const boundary = path.resolve(stopDir);
  while (current !== boundary && current.startsWith(`${boundary}${path.sep}`)) {
    if (!fs.existsSync(current)) break;
    const remaining = fs.readdirSync(current);
    if (remaining.length > 0) break;
    fs.rmdirSync(current);
    current = path.dirname(current);
  }
}

function sortObjectKeys(obj) {
  const sorted = {};
  for (const key of Object.keys(obj).sort(compareStrings)) {
    sorted[key] = obj[key];
  }
  return sorted;
}

function buildBaselineJson({
  repo,
  submodulePath,
  commit,
  upstreamVersion,
  skillsDirRel,
  preserveLocalSkills,
  synthesizeOpenAiYaml,
  skillsObj,
}) {
  const sortedSkills = {};
  for (const skillName of Object.keys(skillsObj).sort(compareStrings)) {
    const skill = skillsObj[skillName];
    const sortedFiles = {};
    for (const relPath of Object.keys(skill.files).sort(compareStrings)) {
      const entry = skill.files[relPath];
      sortedFiles[relPath] = {
        vendorSha256: entry.vendorSha256 ?? null,
        baseSha256: entry.baseSha256 ?? null,
      };
    }
    sortedSkills[skillName] = {
      mode: skill.mode,
      files: sortedFiles,
    };
  }

  return (
    JSON.stringify(
      {
        schemaVersion: 1,
        source: {
          repo,
          submodulePath,
          commit,
          upstreamVersion,
        },
        target: {
          skillsDir: skillsDirRel,
        },
        policies: {
          preserveLocalSkills: sortObjectKeys(preserveLocalSkills),
          synthesizeOpenAiYaml,
        },
        skills: sortedSkills,
      },
      null,
      2,
    ) + '\n'
  );
}

export function syncPstack(options = {}) {
  const repoRoot = path.resolve(options.repoRoot ?? DEFAULT_REPO_ROOT);
  const vendorDir = path.resolve(options.vendorDir ?? path.join(repoRoot, DEFAULT_SUBMODULE_PATH));
  const skillsDir = path.resolve(options.skillsDir ?? path.join(repoRoot, 'skills'));
  const baselinePath = path.resolve(options.baselinePath ?? path.join(repoRoot, 'docs/pstack/baseline.json'));
  const dryRun = Boolean(options.dryRun);
  const check = Boolean(options.check);
  const readOnly = dryRun || check;
  const resolveList = (options.resolve ?? []).map(normalizeResolvePath).filter(Boolean);
  const resolveSet = new Set(resolveList);

  if (check && resolveSet.size > 0) {
    throw new Error('--resolve cannot be combined with --check');
  }

  const baselineState = readBaseline(baselinePath);
  const prevBaseline = baselineState.data;

  const preserveLocalSkills = {
    ...DEFAULT_PRESERVE_LOCAL_SKILLS,
    ...(prevBaseline?.policies?.preserveLocalSkills ?? {}),
    ...(options.preserveLocalSkills ?? {}),
  };
  const synthesizeOpenAiYaml =
    options.synthesizeOpenAiYaml ?? prevBaseline?.policies?.synthesizeOpenAiYaml ?? true;

  const sourceRepo = prevBaseline?.source?.repo ?? DEFAULT_SOURCE_REPO;
  const submodulePath = prevBaseline?.source?.submodulePath ?? DEFAULT_SUBMODULE_PATH;
  const skillsDirRel = prevBaseline?.target?.skillsDir ?? 'skills';

  const currentCommit = options.vendorCommit ?? readVendorGitCommit(vendorDir);
  const currentVersion = options.upstreamVersion ?? readUpstreamVersion(vendorDir);
  const previousCommit = prevBaseline?.source?.commit ?? null;
  const previousVersion = prevBaseline?.source?.upstreamVersion ?? null;

  const vendorSkills = readVendorSkills(vendorDir, { preserveLocalSkills, synthesizeOpenAiYaml });
  const prevSkills = prevBaseline?.skills ?? {};
  const allSkillNames = [...new Set([...vendorSkills.keys(), ...Object.keys(prevSkills)])].sort(compareStrings);

  const nextSkills = {};
  const entries = [];
  const conflicts = [];
  const resolved = [];
  const localOverridesChanged = [];
  const matchedResolvePaths = new Set();

  for (const skillName of allSkillNames) {
    const vendorSkill = vendorSkills.get(skillName) ?? null;
    const prevSkill = prevSkills[skillName] ?? null;

    if (Object.hasOwn(preserveLocalSkills, skillName) || vendorSkill?.mode === 'local-override') {
      if (!vendorSkill) {
        continue;
      }
      const nextFiles = {};
      const prevFiles = prevSkill?.files ?? {};
      const vendorRelPaths = [...vendorSkill.files.keys()].sort(compareStrings);
      let changed = !prevSkill || prevSkill.mode !== 'local-override';
      if (Object.keys(prevFiles).length !== vendorRelPaths.length) {
        changed = true;
      }
      for (const relPath of vendorRelPaths) {
        const vf = vendorSkill.files.get(relPath);
        nextFiles[relPath] = { vendorSha256: vf.vendorSha256, baseSha256: null };
        if (prevFiles[relPath]?.vendorSha256 !== vf.vendorSha256) {
          changed = true;
        }
      }
      if (changed) {
        localOverridesChanged.push(skillName);
      }
      nextSkills[skillName] = { mode: 'local-override', files: nextFiles };
      continue;
    }

    const vendorFiles = vendorSkill?.files ?? new Map();
    const prevFiles = prevSkill?.mode === 'synced' ? prevSkill.files ?? {} : {};
    const allRelPaths = [...new Set([...vendorFiles.keys(), ...Object.keys(prevFiles)])].sort(compareStrings);

    const nextFiles = {};

    for (const relPath of allRelPaths) {
      const fullKey = `${skillName}/${relPath}`;
      const vf = vendorFiles.get(relPath) ?? null;
      const pf = prevFiles[relPath] ?? null;
      const targetPath = path.join(skillsDir, skillName, relPath);
      const targetExists = fs.existsSync(targetPath) && fs.statSync(targetPath).isFile();
      const targetHash = targetExists ? sha256(fs.readFileSync(targetPath)) : null;

      const expectedHash = vf?.expectedHash ?? null;
      const baseHash = pf?.baseSha256 ?? null;
      const status = classifyFile({ expectedHash, baseHash, targetHash });
      const meta = STATUS_META[status];

      if (meta.category === 'conflict' && resolveSet.has(fullKey)) {
        matchedResolvePaths.add(fullKey);
        if (vf) {
          nextFiles[relPath] = {
            vendorSha256: vf.vendorSha256,
            baseSha256: vf.expectedHash,
          };
        }
        const entry = {
          path: fullKey,
          skill: skillName,
          relPath,
          status,
          action: 'resolved',
          vendorSha256: vf?.vendorSha256 ?? null,
        };
        resolved.push(entry);
        entries.push(entry);
        continue;
      }

      const entry = {
        path: fullKey,
        skill: skillName,
        relPath,
        status,
        action: meta.action,
        vendorSha256: vf?.vendorSha256 ?? null,
      };
      entries.push(entry);

      if (meta.category === 'conflict') {
        conflicts.push(entry);
        if (pf) {
          nextFiles[relPath] = {
            vendorSha256: pf.vendorSha256 ?? null,
            baseSha256: pf.baseSha256 ?? null,
          };
        }
        continue;
      }

      if (meta.action === 'write') {
        if (!readOnly) {
          writeFileAtomic(targetPath, vf.expectedBytes, vf.mode);
        }
      } else if (meta.action === 'delete') {
        if (!readOnly && targetExists) {
          fs.rmSync(targetPath, { force: true });
          pruneEmptyDirs(path.dirname(targetPath), skillsDir);
        }
      }

      if (meta.baseline === 'advance') {
        nextFiles[relPath] = {
          vendorSha256: vf.vendorSha256,
          baseSha256: vf.expectedHash,
        };
      } else if (meta.baseline === 'keep' && pf) {
        nextFiles[relPath] = {
          vendorSha256: pf.vendorSha256 ?? null,
          baseSha256: pf.baseSha256 ?? null,
        };
      }
    }

    if (Object.keys(nextFiles).length > 0) {
      nextSkills[skillName] = { mode: 'synced', files: nextFiles };
    }
  }

  const unmatchedResolves = resolveList.filter((p) => !matchedResolvePaths.has(p));
  if (unmatchedResolves.length > 0) {
    throw new Error(
      `--resolve target is not currently in conflict: ${unmatchedResolves.join(', ')}`,
    );
  }

  const canAdvanceSource = conflicts.length === 0;
  const nextCommit = canAdvanceSource ? currentCommit : previousCommit;
  const nextVersion = canAdvanceSource ? currentVersion : previousVersion;

  const nextBaselineRaw = buildBaselineJson({
    repo: sourceRepo,
    submodulePath,
    commit: nextCommit,
    upstreamVersion: nextVersion,
    skillsDirRel,
    preserveLocalSkills,
    synthesizeOpenAiYaml,
    skillsObj: nextSkills,
  });

  const baselineChanged = baselineState.raw !== nextBaselineRaw;
  if (!readOnly && baselineChanged) {
    writeFileAtomic(baselinePath, nextBaselineRaw, 0o644);
  }

  const summary = {
    unchanged: 0,
    added: 0,
    'upstream-updated': 0,
    'upstream-deleted': 0,
    'converged-add': 0,
    'converged-update': 0,
    'already-deleted': 0,
    'local-modified': 0,
    'local-deleted': 0,
    'conflict-add': 0,
    'conflict-modify': 0,
    'conflict-delete-local': 0,
    'conflict-delete-upstream': 0,
    resolved: resolved.length,
  };
  for (const entry of entries) {
    if (entry.action !== 'resolved') {
      summary[entry.status] += 1;
    }
  }

  const pendingUpstreamCount =
    summary.added +
    summary['upstream-updated'] +
    summary['upstream-deleted'] +
    summary['converged-add'] +
    summary['converged-update'] +
    summary['already-deleted'];

  const commitMismatch = previousCommit !== currentCommit || previousVersion !== currentVersion;
  const needsSync =
    !baselineState.exists ||
    pendingUpstreamCount > 0 ||
    commitMismatch ||
    localOverridesChanged.length > 0 ||
    baselineChanged;

  let exitCode = 0;
  if (conflicts.length > 0) {
    exitCode = 2;
  } else if (check && needsSync) {
    exitCode = 1;
  }

  return {
    exitCode,
    dryRun,
    check,
    sourceCommit: currentCommit,
    previousCommit,
    upstreamVersion: currentVersion,
    previousVersion,
    submodulePath,
    baselineChanged,
    commitMismatch,
    pendingUpstreamCount,
    localOverridesChanged,
    summary,
    entries,
    conflicts,
    resolved,
  };
}

export function parseCliArgs(argv) {
  const options = {
    dryRun: false,
    check: false,
    resolve: [],
    help: false,
  };

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--dry-run') {
      options.dryRun = true;
    } else if (arg === '--check') {
      options.check = true;
    } else if (arg === '--resolve') {
      const value = argv[i + 1];
      if (!value || value.startsWith('--')) {
        throw new Error('--resolve requires a <skill/relPath> argument');
      }
      options.resolve.push(value);
      i += 1;
    } else if (arg.startsWith('--resolve=')) {
      const value = arg.slice('--resolve='.length);
      if (!value) {
        throw new Error('--resolve requires a <skill/relPath> argument');
      }
      options.resolve.push(value);
    } else if (arg === '-h' || arg === '--help') {
      options.help = true;
    } else {
      throw new Error(`Unknown argument: ${arg}`);
    }
  }

  return options;
}

export function formatReport(result) {
  const lines = [];
  const modeLabel = result.check ? 'check' : result.dryRun ? 'dry-run' : 'sync';
  lines.push(
    `pstack ${modeLabel}: vendor=${result.sourceCommit.slice(0, 12)} (v${result.upstreamVersion})`,
  );

  const interesting = result.entries.filter(
    (entry) => entry.status !== 'unchanged' || entry.action === 'resolved',
  );

  for (const entry of interesting) {
    const tag = entry.action === 'resolved' ? `resolved (${entry.status})` : entry.status;
    lines.push(`  [${tag}] skills/${entry.path}`);
  }

  for (const skillName of result.localOverridesChanged) {
    lines.push(`  [local-override-upstream-changed] skills/${skillName} (preserved locally)`);
  }

  if (result.conflicts.length > 0) {
    lines.push('');
    lines.push(`Conflicts (${result.conflicts.length}) were not overwritten:`);
    for (const conflict of result.conflicts) {
      lines.push(`  - skills/${conflict.path} (${conflict.status})`);
      if (result.previousCommit && result.previousCommit !== result.sourceCommit) {
        lines.push(
          `    Inspect upstream diff: git -C ${result.submodulePath} diff ${result.previousCommit}..${result.sourceCommit} -- skills/${conflict.path}`,
        );
      }
      lines.push(
        `    After merging manually, run: node scripts/sync-pstack.mjs --resolve ${conflict.path}`,
      );
    }
  }

  const s = result.summary;
  lines.push('');
  lines.push(
    `Summary: unchanged=${s.unchanged}, added=${s.added}, updated=${s['upstream-updated']}, deleted=${s['upstream-deleted']}, converged=${s['converged-add'] + s['converged-update'] + s['already-deleted']}, local-modified=${s['local-modified']}, local-deleted=${s['local-deleted']}, resolved=${s.resolved}, conflicts=${result.conflicts.length}`,
  );

  if (result.check && result.exitCode === 1) {
    if (result.commitMismatch) {
      lines.push(
        `Baseline commit mismatch: baseline=${result.previousCommit ?? 'none'}, vendor=${result.sourceCommit}`,
      );
    }
    lines.push('Run `pnpm pstack:sync` to bring skills/ and docs/pstack/baseline.json up to date.');
  }

  return lines.join('\n');
}

function isEntryPoint() {
  if (!process.argv[1]) return false;
  try {
    return fs.realpathSync(process.argv[1]) === fs.realpathSync(fileURLToPath(import.meta.url));
  } catch {
    return path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
  }
}

if (isEntryPoint()) {
  try {
    const cli = parseCliArgs(process.argv.slice(2));
    if (cli.help) {
      console.log(
        [
          'Usage: node scripts/sync-pstack.mjs [options]',
          '',
          'Options:',
          '  --dry-run               Show planned changes without writing files or baseline.json',
          '  --check                 Exit 0 if synced, 1 if upstream sync is needed, 2 on conflicts',
          '  --resolve <skill/path>  Mark a conflicting file resolved in baseline.json (repeatable)',
          '  -h, --help              Show this help message',
        ].join('\n'),
      );
      process.exit(0);
    }

    const result = syncPstack({
      dryRun: cli.dryRun,
      check: cli.check,
      resolve: cli.resolve,
    });
    const output = formatReport(result);
    if (result.exitCode === 0) {
      console.log(output);
    } else {
      console.error(output);
    }
    process.exit(result.exitCode);
  } catch (error) {
    console.error(`pstack sync error: ${error.message}`);
    process.exit(1);
  }
}
