#!/usr/bin/env node
/**
 * [ARK CLI: agentic-research-kit/scripts/sync-telemetry.mjs]
 * Portable Skill Catalog scanner + `runs.jsonl` / `runs.json` validator, hydrator,
 * multi-project merger, and atomic publisher for Agentic Research Kit (ARK).
 *
 * Key Capabilities:
 * 1. Scans configured `skillsDirs` (`skills/** /*.md` by default) -> `skills-manifest.json`
 *    with exact byte counts, calibrated `token_weight`, frontmatter metadata, and SHA-256 hash.
 * 2. Hydrates `runs.jsonl` (or JSON array `runs.json`), resolves aliases, stamps missing
 *    `project_tag`, and backfills Gemini USD/reasoning cost ONLY for observed traces.
 * 3. Multi-project aggregation:
 *      - `--import <file.json|jsonl>` `[--project <tag>]` merges external project exports
 *        (such as `xplrst-design-md`) directly into canonical telemetry, deduplicating by `run_id`.
 *      - `--merge-imports` automatically ingests all `.json`/`.jsonl`/`.ndjson` files dropped in
 *        `agentic-research-kit/data/imports/` (inferring `project_tag` from `<tag>.runs.json` if unset).
 *      - `--merge-mirrors` recovers any trace written to mirror directories missing from canonical.
 * 4. Emits byte-identical `runs.jsonl`, `runs.json`, and `skills-manifest.json` across canonical
 *    `agentic-research-kit/data/`, `dist/data/`, dashboard `public/data/`, `hostPublishDirs`,
 *    and `extraDataMirrors`, verifying post-write SHA-256 parity on every file.
 * 5. `--publish` (or automatic when `dist/index.html` exists) copies `agentic-research-kit/dist/`
 *    into configured `hostPublishDirs` (e.g. `public/research/`) so the dashboard stays standalone.
 */

import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { loadArkConfig } from './ark-config.mjs';

const PRICING_PROFILES = {
  'gemini-2.5-flash': { input: 0.3, cached: 0.03, output: 2.5, reasoning: 2.5 },
  'gemini-2.5-flash-lite': { input: 0.1, cached: 0.01, output: 0.4, reasoning: 0.4 },
  'gemini-2.5-pro': { input: 1.25, cached: 0.125, output: 10.0, reasoning: 10.0 },
};

const CHARS_PER_MARKDOWN_TOKEN = 3.8;

function parseCliArgs(argv) {
  const flags = {
    mergeMirrors: argv.includes('--merge-mirrors'),
    mergeImports: argv.includes('--merge-imports'),
    publish: argv.includes('--publish'),
    importFile: null,
    projectOverride: null,
  };
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === '--import' && argv[i + 1] && !argv[i + 1].startsWith('--')) {
      flags.importFile = argv[i + 1];
      i += 1;
    } else if (argv[i] === '--project' && argv[i + 1] && !argv[i + 1].startsWith('--')) {
      flags.projectOverride = argv[i + 1];
      i += 1;
    }
  }
  return flags;
}

function resolvePricing(modelId) {
  const m = (modelId ?? 'gemini-2.5-flash').toLowerCase();
  if (PRICING_PROFILES[m]) return { id: m, ...PRICING_PROFILES[m] };
  if (m.includes('pro')) return { id: 'gemini-2.5-pro', ...PRICING_PROFILES['gemini-2.5-pro'] };
  if (m.includes('flash-lite')) {
    return { id: 'gemini-2.5-flash-lite', ...PRICING_PROFILES['gemini-2.5-flash-lite'] };
  }
  return { id: 'gemini-2.5-flash', ...PRICING_PROFILES['gemini-2.5-flash'] };
}

function computeObservedCost(tokens, modelId) {
  if (!tokens || tokens.telemetry_status !== 'observed' || typeof tokens.total !== 'number') {
    return null;
  }
  const rate = resolvePricing(modelId);
  const input = Math.max(0, tokens.input ?? 0);
  const cached = Math.min(input, Math.max(0, tokens.cached ?? 0));
  const uncached = Math.max(0, input - cached);
  const output = Math.max(0, tokens.output ?? 0);
  const thoughts = Math.max(0, tokens.thoughts ?? 0);

  const inputUsd = (uncached / 1_000_000) * rate.input;
  const cachedUsd = (cached / 1_000_000) * rate.cached;
  const outputUsd = (output / 1_000_000) * rate.output;
  const reasoningUsd = (thoughts / 1_000_000) * rate.reasoning;
  const cachedSavingsUsd = (cached / 1_000_000) * (rate.input - rate.cached);
  const totalUsd = inputUsd + cachedUsd + outputUsd + reasoningUsd;

  return {
    model_id: modelId ?? rate.id,
    input_usd: Number(inputUsd.toFixed(6)),
    cached_input_usd: Number(cachedUsd.toFixed(6)),
    output_usd: Number(outputUsd.toFixed(6)),
    reasoning_usd: Number(reasoningUsd.toFixed(6)),
    cached_savings_usd: Number(cachedSavingsUsd.toFixed(6)),
    total_usd: Number(totalUsd.toFixed(6)),
    reasoning_share_pct:
      totalUsd > 0 ? Number(((reasoningUsd / totalUsd) * 100).toFixed(2)) : 0,
  };
}

function walkMarkdownFiles(dir) {
  if (!fs.existsSync(dir)) return [];
  const results = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...walkMarkdownFiles(full));
    } else if (entry.isFile() && entry.name.endsWith('.md')) {
      results.push(full);
    }
  }
  return results.sort();
}

function parseFrontmatter(content) {
  const match = content.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  if (!match) return {};
  const meta = {};
  for (const line of match[1].split(/\r?\n/)) {
    const idx = line.indexOf(':');
    if (idx <= 0) continue;
    const key = line.slice(0, idx).trim();
    const val = line
      .slice(idx + 1)
      .trim()
      .replace(/^["']|["']$/g, '');
    if (key && val) meta[key] = val;
  }
  return meta;
}

function buildSkillsManifest(config) {
  const seenFiles = new Set();
  const skills = [];

  for (const skillsDir of config.skillsDirs) {
    for (const absPath of walkMarkdownFiles(skillsDir)) {
      if (seenFiles.has(absPath)) continue;
      seenFiles.add(absPath);

      const relPath = path.relative(config.hostRoot, absPath).replace(/\\/g, '/');
      const content = fs.readFileSync(absPath, 'utf8');
      const stat = fs.statSync(absPath);
      const frontmatter = parseFrontmatter(content);
      const sha256 = crypto.createHash('sha256').update(content, 'utf8').digest('hex');
      const dirName = path.basename(path.dirname(absPath));
      const category = path.basename(path.dirname(path.dirname(absPath)));

      skills.push({
        skill_path: relPath,
        skill_id: frontmatter.skill_id ?? frontmatter.name ?? dirName,
        category: category === 'skills' ? 'core' : category,
        owner_persona: frontmatter.owner_persona ?? null,
        description: frontmatter.description ?? '',
        bytes: stat.size,
        chars: content.length,
        token_weight: Math.ceil(content.length / CHARS_PER_MARKDOWN_TOKEN),
        sha256,
        updated_at: stat.mtime.toISOString(),
      });
    }
  }

  return {
    schema_version: '1.0',
    generated_at: new Date().toISOString(),
    project_tag: config.projectTag,
    skill_count: skills.length,
    aliases: config.skillPathAliases,
    skills,
  };
}

function resolveCanonicalSkillPath(rawPath, manifestMap, aliases) {
  if (!rawPath) return rawPath;
  const aliased = aliases[rawPath] ?? rawPath;
  if (manifestMap.has(aliased)) return aliased;

  for (const knownPath of manifestMap.keys()) {
    if (knownPath.endsWith(`/${path.basename(path.dirname(rawPath))}/SKILL.md`)) {
      return knownPath;
    }
  }
  return aliased;
}

/**
 * Parses either a `.jsonl`/`.ndjson` file or a `.json` array file into raw trace objects.
 */
function readTelemetryFileRecords(filePath) {
  if (!fs.existsSync(filePath)) return [];
  const raw = fs.readFileSync(filePath, 'utf8').trim();
  if (!raw) return [];

  if (raw.startsWith('[')) {
    try {
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  const out = [];
  for (const line of raw.split(/\r?\n/)) {
    const t = line.trim();
    if (!t) continue;
    try {
      out.push(JSON.parse(t));
    } catch {
      // Malformed lines are reported during canonical validation
    }
  }
  return out;
}

function inferProjectTagFromFilename(filePath) {
  const base = path.basename(filePath);
  const cleaned = base
    .replace(/\.runs\.(json|jsonl|ndjson)$/i, '')
    .replace(/\.(json|jsonl|ndjson)$/i, '')
    .trim();
  if (!cleaned || cleaned === 'runs') return null;
  return cleaned;
}

function inspectMirrorDrift(config, canonicalIds, mergeMirrors) {
  const driftWarnings = [];
  const recoveredObjects = [];
  const seenMirrorIds = new Set(canonicalIds);

  const mirrorDirs = [
    ...config.extraDataMirrors,
    ...config.hostPublishDirs.map((d) => path.join(d, 'data')),
  ];
  const outResearchDataDir = path.join(config.hostRoot, 'out', 'research', 'data');
  if (fs.existsSync(outResearchDataDir)) {
    mirrorDirs.push(outResearchDataDir);
  }

  for (const dir of mirrorDirs) {
    const mirrorPath = path.join(dir, 'runs.jsonl');
    if (!fs.existsSync(mirrorPath)) continue;
    const records = readTelemetryFileRecords(mirrorPath);
    const unseenIds = [];
    for (const parsed of records) {
      const id = parsed?.run_id ?? parsed?.trace_id;
      if (typeof id === 'string' && !seenMirrorIds.has(id)) {
        unseenIds.push(id);
        if (mergeMirrors) {
          seenMirrorIds.add(id);
          recoveredObjects.push(parsed);
        }
      }
    }
    if (unseenIds.length > 0 && !mergeMirrors) {
      driftWarnings.push(
        `Mirror ${path.relative(config.hostRoot, mirrorPath)} contained ${unseenIds.length} trace(s) missing from canonical (${unseenIds.join(', ')}); pass --merge-mirrors to pull into canonical before sync.`,
      );
    }
  }
  return { driftWarnings, recoveredObjects };
}

function loadImports(config, flags, seenIds) {
  const imported = [];
  const notes = [];

  const queue = [];
  if (flags.importFile) {
    const absImport = path.isAbsolute(flags.importFile)
      ? flags.importFile
      : path.resolve(process.cwd(), flags.importFile);
    if (!fs.existsSync(absImport)) {
      throw new Error(`Import file not found: ${absImport}`);
    }
    queue.push({
      filePath: absImport,
      defaultTag: flags.projectOverride ?? inferProjectTagFromFilename(absImport) ?? config.projectTag,
    });
  }

  if (flags.mergeImports && fs.existsSync(config.importsDir)) {
    for (const entry of fs.readdirSync(config.importsDir, { withFileTypes: true })) {
      if (!entry.isFile()) continue;
      if (!/\.(json|jsonl|ndjson)$/i.test(entry.name)) continue;
      const absFile = path.join(config.importsDir, entry.name);
      queue.push({
        filePath: absFile,
        defaultTag:
          flags.projectOverride ?? inferProjectTagFromFilename(absFile) ?? config.projectTag,
      });
    }
  }

  for (const job of queue) {
    const records = readTelemetryFileRecords(job.filePath);
    let added = 0;
    for (const rec of records) {
      if (!rec || typeof rec !== 'object') continue;
      const id = rec.run_id ?? rec.trace_id;
      if (typeof id !== 'string' || seenIds.has(id)) continue;
      seenIds.add(id);
      if (!rec.project_tag && job.defaultTag) {
        rec.project_tag = job.defaultTag;
      }
      imported.push(rec);
      added += 1;
    }
    notes.push(
      `Imported ${added} new trace(s) from ${path.relative(config.hostRoot, job.filePath)} (default project_tag=${job.defaultTag}).`,
    );
  }

  return { imported, notes };
}

function resolveCanonicalSeedSource(config) {
  if (fs.existsSync(config.canonicalRunsJsonl)) return config.canonicalRunsJsonl;
  if (fs.existsSync(config.canonicalRunsJson)) return config.canonicalRunsJson;

  for (const dir of [...config.extraDataMirrors, ...config.hostPublishDirs.map((d) => path.join(d, 'data'))]) {
    const jsonlCandidate = path.join(dir, 'runs.jsonl');
    if (fs.existsSync(jsonlCandidate)) return jsonlCandidate;
  }
  return null;
}

function hydrateAndValidateRuns(config, manifest, flags) {
  const seedPath = resolveCanonicalSeedSource(config);
  const warnings = [];
  let baseRecords = [];

  if (seedPath) {
    baseRecords = readTelemetryFileRecords(seedPath);
    if (seedPath !== config.canonicalRunsJsonl) {
      warnings.push(
        `Seeded canonical runs.jsonl from ${path.relative(config.hostRoot, seedPath)}.`,
      );
    }
  } else {
    warnings.push('No existing runs.jsonl found; initialized empty canonical log.');
  }

  const manifestMap = new Map(manifest.skills.map((s) => [s.skill_path, s]));
  const canonicalIds = new Set();
  for (const rec of baseRecords) {
    const id = rec?.run_id ?? rec?.trace_id;
    if (typeof id === 'string') canonicalIds.add(id);
  }

  const { driftWarnings, recoveredObjects } = inspectMirrorDrift(
    config,
    canonicalIds,
    flags.mergeMirrors,
  );
  warnings.push(...driftWarnings);
  if (recoveredObjects.length > 0) {
    baseRecords.push(...recoveredObjects);
    warnings.push(`Merged ${recoveredObjects.length} mirror-only trace(s) into canonical runs.jsonl.`);
  }

  const importSeen = new Set(canonicalIds);
  const { imported, notes } = loadImports(config, flags, importSeen);
  warnings.push(...notes);
  if (imported.length > 0) {
    baseRecords.push(...imported);
  }

  const hydratedRecords = [];
  const seenIds = new Set();

  for (let i = 0; i < baseRecords.length; i++) {
    const parsed = baseRecords[i];
    if (!parsed || typeof parsed !== 'object') {
      warnings.push(`Skipped non-object record #${i + 1}`);
      continue;
    }

    const id = parsed.run_id ?? parsed.trace_id;
    if (!id || typeof id !== 'string') {
      warnings.push(`Skipped record #${i + 1}: missing run_id / trace_id`);
      continue;
    }
    if (seenIds.has(id)) {
      warnings.push(`Deduplicated repeated id "${id}"`);
      continue;
    }
    seenIds.add(id);

    if (!parsed.project_tag && config.projectTag) {
      parsed.project_tag = config.projectTag;
    }

    if (typeof parsed.run_id === 'string') {
      if (typeof parsed.selected_skill_path === 'string') {
        parsed.selected_skill_path = resolveCanonicalSkillPath(
          parsed.selected_skill_path,
          manifestMap,
          config.skillPathAliases,
        );
      }
      if (Array.isArray(parsed.candidates_evaluated)) {
        parsed.candidates_evaluated = parsed.candidates_evaluated.map((c) => {
          if (c && c.kind === 'skill') {
            const rawSkill = c.skill_path ?? c.name;
            const canonical = resolveCanonicalSkillPath(
              rawSkill,
              manifestMap,
              config.skillPathAliases,
            );
            const entry = manifestMap.get(canonical);
            return {
              ...c,
              name: canonical,
              skill_path: canonical,
              ...(entry
                ? { token_weight: entry.token_weight, skill_sha256: entry.sha256.slice(0, 12) }
                : {}),
            };
          }
          return c;
        });
      }
      if (parsed.tokens?.telemetry_status === 'observed' && !parsed.tokens.cost_usd) {
        const computed = computeObservedCost(parsed.tokens, parsed.model_id);
        if (computed) {
          parsed.tokens.cost_usd = computed;
          parsed.tokens.estimated_cost_usd = computed.total_usd;
        }
      }
    }

    if (typeof parsed.trace_id === 'string' && parsed.evaluated_candidates?.skills) {
      parsed.evaluated_candidates.skills = parsed.evaluated_candidates.skills.map((s) => {
        const canonical = resolveCanonicalSkillPath(
          s.skill_path ?? s.skill_id,
          manifestMap,
          config.skillPathAliases,
        );
        const entry = manifestMap.get(canonical);
        return {
          ...s,
          skill_path: canonical,
          ...(entry
            ? { token_weight: entry.token_weight, skill_sha256: entry.sha256.slice(0, 12) }
            : {}),
        };
      });
    }

    hydratedRecords.push(parsed);
  }

  return { records: hydratedRecords, warnings };
}

function copyDirRecursive(srcDir, destDir) {
  if (!fs.existsSync(srcDir)) return 0;
  fs.mkdirSync(destDir, { recursive: true });
  let count = 0;
  for (const entry of fs.readdirSync(srcDir, { withFileTypes: true })) {
    const src = path.join(srcDir, entry.name);
    const dest = path.join(destDir, entry.name);
    if (entry.isDirectory()) {
      count += copyDirRecursive(src, dest);
    } else if (entry.isFile()) {
      fs.copyFileSync(src, dest);
      count += 1;
    }
  }
  return count;
}

function main() {
  const config = loadArkConfig();
  const flags = parseCliArgs(process.argv.slice(2));
  const manifest = buildSkillsManifest(config);
  const { records, warnings } = hydrateAndValidateRuns(config, manifest, flags);

  const lines = records.map((rec) => JSON.stringify(rec));
  const runsPayload = lines.length > 0 ? `${lines.join('\n')}\n` : '';
  const runsJsonPayload = `${JSON.stringify(records, null, 2)}\n`;
  const manifestPayload = `${JSON.stringify(manifest, null, 2)}\n`;

  // Publish standalone `dist/` -> host static folders when `--publish` is set (or `dist/index.html` exists)
  const distIndex = path.join(config.distDir, 'index.html');
  if ((flags.publish || fs.existsSync(distIndex)) && fs.existsSync(config.distDir)) {
    for (const publishDir of config.hostPublishDirs) {
      if (path.resolve(config.distDir) === path.resolve(publishDir)) continue;
      const targetAssetsDir = path.join(publishDir, 'assets');
      if (fs.existsSync(path.join(config.distDir, 'assets')) && fs.existsSync(targetAssetsDir)) {
        fs.rmSync(targetAssetsDir, { recursive: true, force: true });
      }
      copyDirRecursive(config.distDir, publishDir);
    }
  }

  const targetDataDirs = new Set([
    config.canonicalDataDir,
    ...config.extraDataMirrors,
    ...config.hostPublishDirs.map((d) => path.join(d, 'data')),
  ]);

  if (fs.existsSync(config.distDir)) {
    targetDataDirs.add(path.join(config.distDir, 'data'));
  }

  const outResearchDir = path.join(config.hostRoot, 'out', 'research');
  if (fs.existsSync(outResearchDir)) {
    targetDataDirs.add(path.join(outResearchDir, 'data'));
  }

  const rootDistResearchDir = path.join(config.hostRoot, 'dist', 'research');
  if (fs.existsSync(rootDistResearchDir)) {
    targetDataDirs.add(path.join(rootDistResearchDir, 'data'));
  }

  const expectedRunsSha = crypto.createHash('sha256').update(runsPayload, 'utf8').digest('hex');
  const expectedJsonSha = crypto.createHash('sha256').update(runsJsonPayload, 'utf8').digest('hex');

  for (const dir of targetDataDirs) {
    fs.mkdirSync(dir, { recursive: true });
    const runsOut = path.join(dir, 'runs.jsonl');
    const runsJsonOut = path.join(dir, 'runs.json');
    const manifestOut = path.join(dir, 'skills-manifest.json');
    fs.writeFileSync(runsOut, runsPayload, 'utf8');
    fs.writeFileSync(runsJsonOut, runsJsonPayload, 'utf8');
    fs.writeFileSync(manifestOut, manifestPayload, 'utf8');

    const writtenRunsSha = crypto
      .createHash('sha256')
      .update(fs.readFileSync(runsOut, 'utf8'), 'utf8')
      .digest('hex');
    const writtenJsonSha = crypto
      .createHash('sha256')
      .update(fs.readFileSync(runsJsonOut, 'utf8'), 'utf8')
      .digest('hex');

    if (writtenRunsSha !== expectedRunsSha || writtenJsonSha !== expectedJsonSha) {
      throw new Error(`Post-sync SHA-256 parity check failed on ${dir}`);
    }
  }

  const snapshotTs = `/**\n * AUTO-GENERATED by agentic-research-kit/scripts/sync-telemetry.mjs — DO NOT EDIT MANUALLY.\n * Provides a deterministic build-time snapshot of canonical \`runs.jsonl\` & \`skills-manifest.json\`\n * when runtime HTTP \`fetch()\` is intercepted by an upstream proxy or offline environment.\n */\n\nimport type { SkillsManifest } from '../lib/schema';\n\nexport const SYNCED_RUNS_SHA256 = ${JSON.stringify(expectedRunsSha.slice(0, 12))};\n\nexport const SYNCED_RUNS_JSONL = ${JSON.stringify(runsPayload)};\n\nexport const SYNCED_SKILLS_MANIFEST: SkillsManifest = ${JSON.stringify(manifest, null, 2)};\n`;
  fs.mkdirSync(path.dirname(config.snapshotTsPath), { recursive: true });
  fs.writeFileSync(config.snapshotTsPath, snapshotTs, 'utf8');

  console.log(
    `[ark-sync] Synced ${manifest.skill_count} skill(s) and ${lines.length} trace(s) across ${targetDataDirs.size} target(s) (jsonl:${expectedRunsSha.slice(0, 12)}, json:${expectedJsonSha.slice(0, 12)}).`,
  );
  for (const w of warnings) {
    console.warn(`[ark-sync] Notice: ${w}`);
  }
}

main();
