#!/usr/bin/env node
/**
 * [ARK CLI: scripts/export-to-firestore.mjs]
 * Converts `data/runs.jsonl` (both canonical v1.0 and legacy `trace_id` traces) +
 * `data/skills-manifest.json` into validated, Spark-Plan-safe Firestore documents matching
 * `firebase-blueprint.json` for BOTH:
 *   - Topology 1 (`--topology direct`): `ark_meta/*`, `ark_runs/{runId}`
 *   - Topology 3 (`--topology hub`):    `projects/{projectTag}/ark_meta/*`, `projects/{projectTag}/ark_runs/{runId}`
 *
 * Defaults to DRY-RUN JSON export (`data/firestore-export.json`) with zero network calls.
 * Optional `--upload` writes via Firestore REST API v1 using an OAuth access token from
 * `FIRESTORE_ACCESS_TOKEN` (no `firebase-admin` IAM or hardcoded keys required).
 *
 * Examples:
 *   node scripts/export-to-firestore.mjs --topology direct
 *   node scripts/export-to-firestore.mjs --topology hub --project personal-site
 *   FIRESTORE_ACCESS_TOKEN="$(gcloud auth print-access-token)" \
 *     node scripts/export-to-firestore.mjs --topology direct --project-id agentic-research-kit --database-id default --upload
 */

import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { loadArkConfig } from './ark-config.mjs';

const SECRET_PATTERNS = [
  { pattern: /\bAIza[0-9A-Za-z_-]{20,}\b/g, replacement: '[REDACTED_API_KEY]' },
  { pattern: /\bsk-[0-9A-Za-z_-]{16,}\b/g, replacement: '[REDACTED_SECRET_KEY]' },
  { pattern: /\bBearer\s+[A-Za-z0-9._~+/-]+=*\b/gi, replacement: 'Bearer [REDACTED_TOKEN]' },
  {
    pattern: /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/g,
    replacement: '[REDACTED_EMAIL]',
  },
];

const MAX_CANDIDATES = 50;

function redactString(value) {
  if (typeof value !== 'string') return '';
  let out = value;
  for (const { pattern, replacement } of SECRET_PATTERNS) {
    out = out.replace(pattern, replacement);
  }
  return out;
}

function sanitizeId(raw, fallback = 'unknown') {
  const cleaned = String(raw || fallback)
    .trim()
    .replace(/[^a-zA-Z0-9_-]/g, '_')
    .slice(0, 128);
  return cleaned || fallback;
}

function sha256Hex(value) {
  return crypto.createHash('sha256').update(value, 'utf8').digest('hex');
}

function parseArgs(argv) {
  const args = {
    topology: 'direct',
    upload: argv.includes('--upload'),
    input: null,
    manifest: null,
    out: null,
    project: null,
    projectId: null,
    databaseId: '(default)',
    displayName: null,
  };
  for (let i = 0; i < argv.length; i++) {
    const token = argv[i];
    const next = argv[i + 1];
    if (!next || next.startsWith('--')) continue;
    if (token === '--topology') {
      args.topology = next === 'hub' ? 'hub' : 'direct';
      i += 1;
    } else if (token === '--input') {
      args.input = next;
      i += 1;
    } else if (token === '--manifest') {
      args.manifest = next;
      i += 1;
    } else if (token === '--out') {
      args.out = next;
      i += 1;
    } else if (token === '--project') {
      args.project = next;
      i += 1;
    } else if (token === '--project-id') {
      args.projectId = next;
      i += 1;
    } else if (token === '--database-id') {
      args.databaseId = next;
      i += 1;
    } else if (token === '--display-name') {
      args.displayName = next;
      i += 1;
    }
  }
  return args;
}

function normalizeScore(raw) {
  if (typeof raw !== 'number' || !Number.isFinite(raw) || raw < 0) return 0;
  if (raw > 1) return Number(Math.min(1, raw / 100).toFixed(4));
  return Number(raw.toFixed(4));
}

function numOrNull(v) {
  return typeof v === 'number' && Number.isFinite(v) ? v : null;
}

function toIsoTimestamp(raw, fallback) {
  if (typeof raw === 'string' && raw.trim()) {
    const d = new Date(raw);
    if (!Number.isNaN(d.getTime())) return d.toISOString();
  }
  return fallback;
}

function normalizeRecord(raw, defaultProjectTag, aliases, nowIso) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    throw new Error('Record is not a JSON object');
  }

  // Case A: Canonical v1.0 shape
  if (typeof raw.run_id === 'string' && raw.tokens && typeof raw.tokens === 'object') {
    const rawCandidates = Array.isArray(raw.candidates_evaluated) ? raw.candidates_evaluated : [];
    const candidates = rawCandidates.slice(0, MAX_CANDIDATES).map((c) => {
      const kind = c?.kind === 'persona' ? 'persona' : 'skill';
      const rawPath = c?.skill_path ?? (kind === 'skill' ? c?.name : undefined);
      const resolvedPath = rawPath ? (aliases[rawPath] ?? rawPath) : undefined;
      return {
        kind,
        name: redactString(kind === 'skill' && resolvedPath ? resolvedPath : (c?.name ?? 'unknown')),
        ...(resolvedPath ? { skill_path: redactString(resolvedPath) } : {}),
        ...(typeof c?.token_weight === 'number' ? { token_weight: c.token_weight } : {}),
        ...(typeof c?.skill_sha256 === 'string' ? { skill_sha256: c.skill_sha256 } : {}),
        match_score: normalizeScore(c?.match_score),
        selected: Boolean(c?.selected),
        ...(typeof c?.rejection_reason === 'string' && c.rejection_reason
          ? { rejection_reason: redactString(c.rejection_reason).slice(0, 400) }
          : {}),
      };
    });

    const t = raw.tokens;
    const total = numOrNull(t.total);
    const tsIso = toIsoTimestamp(raw.timestamp, nowIso);
    const promptHash =
      typeof raw.prompt_hash === 'string' && /^[a-f0-9]{64}$/i.test(raw.prompt_hash)
        ? raw.prompt_hash.toLowerCase()
        : sha256Hex(raw.run_id);

    const selectedSkillRaw = typeof raw.selected_skill_path === 'string' ? raw.selected_skill_path : 'none';
    const selectedSkill = aliases[selectedSkillRaw] ?? selectedSkillRaw;

    return {
      schema_version: '1.0',
      run_id: sanitizeId(raw.run_id),
      project_tag: sanitizeId(raw.project_tag ?? defaultProjectTag, defaultProjectTag),
      timestamp: tsIso,
      timestamp_iso: typeof raw.timestamp === 'string' ? raw.timestamp : tsIso,
      updated_at: tsIso,
      mode: redactString(raw.mode ?? 'DEFAULT_MODE').slice(0, 64),
      architecture: redactString(raw.architecture ?? 'skill_md').slice(0, 64),
      route_tier: redactString(raw.route_tier ?? 'route_2').slice(0, 32),
      model_id: redactString(raw.model_id ?? 'gemini-2.5-flash').slice(0, 80),
      ...(typeof raw.thinking_budget_tokens === 'number' || raw.thinking_budget_tokens === null
        ? { thinking_budget_tokens: raw.thinking_budget_tokens }
        : {}),
      selected_persona: redactString(raw.selected_persona ?? 'unassigned').slice(0, 128),
      selected_skill_path: redactString(selectedSkill).slice(0, 256),
      ...(typeof raw.experiment_cohort === 'string'
        ? { experiment_cohort: redactString(raw.experiment_cohort).slice(0, 80) }
        : {}),
      prompt_hash: promptHash,
      candidates_evaluated: candidates,
      tokens: {
        input: numOrNull(t.input),
        output: numOrNull(t.output),
        thoughts: numOrNull(t.thoughts),
        cached: numOrNull(t.cached),
        total,
        routing_phase_total: numOrNull(t.routing_phase_total),
        execution_phase_total: numOrNull(t.execution_phase_total),
        routing_overhead_pct: numOrNull(t.routing_overhead_pct),
        tokens_saved_vs_max_route: numOrNull(t.tokens_saved_vs_max_route),
        cost_usd: t.cost_usd ?? null,
        estimated_cost_usd: numOrNull(t.estimated_cost_usd),
        pre_flight_estimate: numOrNull(t.pre_flight_estimate),
        telemetry_status:
          t.telemetry_status === 'observed' || t.telemetry_status === 'pending'
            ? t.telemetry_status
            : total !== null
              ? 'observed'
              : 'pending',
      },
      kill_switch: {
        enabled: typeof raw.kill_switch?.enabled === 'boolean' ? raw.kill_switch.enabled : true,
        triggered:
          typeof raw.kill_switch?.triggered === 'boolean' ? raw.kill_switch.triggered : false,
        ...(typeof raw.kill_switch?.reason === 'string' && raw.kill_switch.reason
          ? { reason: redactString(raw.kill_switch.reason).slice(0, 240) }
          : {}),
      },
      latency_ms: numOrNull(raw.latency_ms),
    };
  }

  // Case B: Legacy `trace_id` + `routing_evaluation` shape
  if (typeof raw.trace_id === 'string' && raw.routing_evaluation) {
    const evalBlock = raw.routing_evaluation;
    const evalCands = raw.evaluated_candidates ?? {};
    const personas = Array.isArray(evalCands.personas) ? evalCands.personas : [];
    const skills = Array.isArray(evalCands.skills) ? evalCands.skills : [];

    const candidates = [
      ...personas.map((p) => ({
        kind: 'persona',
        name: redactString(p?.persona_id ?? p?.name ?? 'unknown_persona'),
        match_score: normalizeScore(p?.match_score),
        selected: Boolean(p?.selected),
        ...(typeof p?.rejection_reason === 'string' && p.rejection_reason
          ? { rejection_reason: redactString(p.rejection_reason).slice(0, 400) }
          : {}),
      })),
      ...skills.map((s) => {
        const rawSkill = s?.skill_path ?? s?.skill_id ?? s?.name ?? 'unknown_skill';
        const resolved = aliases[rawSkill] ?? rawSkill;
        return {
          kind: 'skill',
          name: redactString(resolved),
          skill_path: redactString(resolved),
          ...(typeof s?.token_weight === 'number' ? { token_weight: s.token_weight } : {}),
          ...(typeof s?.skill_sha256 === 'string' ? { skill_sha256: s.skill_sha256 } : {}),
          match_score: normalizeScore(s?.match_score),
          selected: Boolean(s?.selected),
          ...(typeof s?.rejection_reason === 'string' && s.rejection_reason
            ? { rejection_reason: redactString(s.rejection_reason).slice(0, 400) }
            : {}),
        };
      }),
    ].slice(0, MAX_CANDIDATES);

    const selectedPersona =
      candidates.find((c) => c.kind === 'persona' && c.selected)?.name ?? 'unassigned';
    const selectedSkill =
      candidates.find((c) => c.kind === 'skill' && c.selected)?.name ?? 'none';

    const rP = raw.routing_phase_tokens ?? {};
    const eP = raw.execution_phase_tokens ?? {};
    const sumOrNull = (a, b) =>
      numOrNull(a) !== null || numOrNull(b) !== null ? (numOrNull(a) ?? 0) + (numOrNull(b) ?? 0) : null;

    const total = numOrNull(raw.grand_total_tokens) ?? sumOrNull(rP.total, eP.total);
    const tsIso = toIsoTimestamp(raw.timestamp, nowIso);
    const promptHash =
      typeof raw.prompt_hash === 'string' && /^[a-f0-9]{64}$/i.test(raw.prompt_hash)
        ? raw.prompt_hash.toLowerCase()
        : sha256Hex(raw.trace_id);

    return {
      schema_version: '1.0',
      run_id: sanitizeId(raw.trace_id),
      project_tag: sanitizeId(raw.project_tag ?? defaultProjectTag, defaultProjectTag),
      timestamp: tsIso,
      timestamp_iso: typeof raw.timestamp === 'string' ? raw.timestamp : tsIso,
      updated_at: tsIso,
      mode: redactString(raw.mode ?? 'CODE_AND_ARCHITECTURE_MODE').slice(0, 64),
      architecture: redactString(evalBlock.markup_format ?? 'markdown').slice(0, 64),
      route_tier: redactString(evalBlock.selected_route_tier ?? 'route_2').slice(0, 32),
      model_id: redactString(raw.model_id ?? 'gemini-2.5-flash').slice(0, 80),
      selected_persona: selectedPersona,
      selected_skill_path: selectedSkill,
      ...(typeof raw.experiment_cohort === 'string'
        ? { experiment_cohort: redactString(raw.experiment_cohort).slice(0, 80) }
        : {}),
      prompt_hash: promptHash,
      candidates_evaluated: candidates,
      tokens: {
        input: sumOrNull(rP.input ?? rP.prompt_tokens, eP.input ?? eP.prompt_tokens),
        output: sumOrNull(rP.output ?? rP.output_tokens, eP.output ?? eP.output_tokens),
        thoughts: sumOrNull(rP.thoughts ?? rP.thoughts_tokens, eP.thoughts ?? eP.thoughts_tokens),
        cached: sumOrNull(rP.cached ?? rP.cached_tokens, eP.cached ?? eP.cached_tokens),
        total,
        routing_phase_total: numOrNull(rP.total),
        execution_phase_total: numOrNull(eP.total),
        routing_overhead_pct: numOrNull(raw.routing_overhead_pct),
        tokens_saved_vs_max_route: numOrNull(raw.tokens_saved_vs_max_route),
        cost_usd: raw.cost_usd ?? null,
        estimated_cost_usd: null,
        pre_flight_estimate: numOrNull(raw.pre_flight_estimate),
        telemetry_status: total !== null ? 'observed' : 'pending',
      },
      kill_switch: {
        enabled: true,
        triggered: evalBlock.telemetry_enabled === false,
        ...(evalBlock.telemetry_enabled === false ? { reason: 'telemetry_enabled=false on trace' } : {}),
      },
      latency_ms: numOrNull(raw.latency_ms),
    };
  }

  throw new Error('Unrecognized record schema (expected `run_id` + `tokens` or `trace_id`)');
}

function encodeFirestoreValue(value, keyName = '') {
  if (value === null || value === undefined) return { nullValue: null };
  if (typeof value === 'boolean') return { booleanValue: value };
  if (typeof value === 'number') {
    if (!Number.isFinite(value)) return { nullValue: null };
    return Number.isInteger(value) ? { integerValue: String(value) } : { doubleValue: value };
  }
  if (typeof value === 'string') {
    if (
      (keyName === 'timestamp' || keyName === 'updated_at' || keyName === 'latest_run_timestamp') &&
      /^\d{4}-\d{2}-\d{2}T/.test(value)
    ) {
      return { timestampValue: value };
    }
    return { stringValue: value };
  }
  if (Array.isArray(value)) {
    return {
      arrayValue: {
        values: value.map((item) => encodeFirestoreValue(item)),
      },
    };
  }
  if (typeof value === 'object') {
    const fields = {};
    for (const [k, v] of Object.entries(value)) {
      if (v !== undefined) {
        fields[k] = encodeFirestoreValue(v, k);
      }
    }
    return { mapValue: { fields } };
  }
  return { nullValue: null };
}

function encodeDocument(obj) {
  const fields = {};
  for (const [k, v] of Object.entries(obj)) {
    if (v !== undefined) {
      fields[k] = encodeFirestoreValue(v, k);
    }
  }
  return { fields };
}

async function uploadDocumentRest({ projectId, databaseId, docPath, payload, token }) {
  const encodedPath = docPath
    .split('/')
    .filter(Boolean)
    .map(encodeURIComponent)
    .join('/');
  const url = `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(projectId)}/databases/${encodeURIComponent(databaseId)}/documents/${encodedPath}`;
  const res = await fetch(url, {
    method: 'PATCH',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(encodeDocument(payload)),
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`PATCH ${docPath} failed (HTTP ${res.status}): ${text.slice(0, 240)}`);
  }
}

async function main() {
  const config = loadArkConfig();
  const args = parseArgs(process.argv.slice(2));
  const inputPath = path.resolve(args.input ?? config.canonicalRunsJsonl);
  const manifestPath = path.resolve(args.manifest ?? config.canonicalManifestJson);
  const projectTag = sanitizeId(args.project ?? config.projectTag, 'default-project');
  const outPath = path.resolve(
    args.out ?? path.join(config.canonicalDataDir, 'firestore-export.json'),
  );

  if (!fs.existsSync(inputPath)) {
    throw new Error(`Input file not found: ${inputPath}`);
  }

  let manifest = null;
  if (fs.existsSync(manifestPath)) {
    manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
  }
  const aliases = {
    ...(config.skillPathAliases ?? {}),
    ...(manifest?.aliases ?? {}),
  };

  const rawText = fs.readFileSync(inputPath, 'utf8');
  const nowIso = new Date().toISOString();
  const lines = rawText.split(/\r?\n/).filter((l) => l.trim().length > 0);

  const byRunId = new Map();
  let legacyConverted = 0;

  for (let i = 0; i < lines.length; i++) {
    const raw = JSON.parse(lines[i]);
    if (typeof raw.trace_id === 'string' && !raw.run_id) legacyConverted += 1;
    const normalized = normalizeRecord(raw, projectTag, aliases, nowIso);
    byRunId.set(normalized.run_id, normalized);
  }

  const normalizedRuns = Array.from(byRunId.values()).sort((a, b) =>
    a.timestamp.localeCompare(b.timestamp),
  );
  const latestTimestamp =
    normalizedRuns.length > 0 ? normalizedRuns[normalizedRuns.length - 1].timestamp : nowIso;
  const runsSha = sha256Hex(rawText);

  const prefix = args.topology === 'hub' ? `projects/${projectTag}/` : '';

  const syncState = {
    schema_version: '1.0',
    project_tag: projectTag,
    run_count: normalizedRuns.length,
    latest_run_timestamp: latestTimestamp,
    updated_at: latestTimestamp,
    runs_sha256: runsSha,
  };

  const documents = [];
  if (args.topology === 'hub') {
    documents.push({
      path: `projects/${projectTag}`,
      data: {
        project_tag: projectTag,
        display_name: args.displayName ?? projectTag,
        topology: 'hub',
        updated_at: latestTimestamp,
      },
    });
  }
  documents.push({ path: `${prefix}ark_meta/sync_state`, data: syncState });
  if (manifest) {
    documents.push({
      path: `${prefix}ark_meta/skills_manifest`,
      data: {
        schema_version: manifest.schema_version ?? '1.0',
        generated_at: manifest.generated_at ?? nowIso,
        project_tag: projectTag,
        skill_count: manifest.skill_count ?? (manifest.skills?.length ?? 0),
        aliases: manifest.aliases ?? {},
        skills: Array.isArray(manifest.skills) ? manifest.skills.slice(0, 500) : [],
      },
    });
  }
  for (const run of normalizedRuns) {
    documents.push({ path: `${prefix}ark_runs/${run.run_id}`, data: run });
  }

  const runSizes = normalizedRuns.map((r) => Buffer.byteLength(JSON.stringify(r), 'utf8'));
  const totalRunBytes = runSizes.reduce((a, b) => a + b, 0);
  const avgRunBytes = runSizes.length ? Math.round(totalRunBytes / runSizes.length) : 0;
  const maxRunBytes = runSizes.length ? Math.max(...runSizes) : 0;
  const estEnterpriseWriteUnits = runSizes.reduce((sum, b) => sum + Math.max(1, Math.ceil(b / 1024)), 0);

  const exportBundle = {
    generated_at: nowIso,
    topology: args.topology,
    project_tag: projectTag,
    collection_prefix: prefix || '(root)',
    stats: {
      run_count: normalizedRuns.length,
      legacy_converted: legacyConverted,
      total_doc_count: documents.length,
      total_run_bytes: totalRunBytes,
      avg_run_bytes: avgRunBytes,
      max_run_bytes: maxRunBytes,
      est_enterprise_write_units: estEnterpriseWriteUnits,
    },
    documents,
  };

  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, `${JSON.stringify(exportBundle, null, 2)}\n`, 'utf8');

  console.log(
    `[ark-firestore-export] Wrote ${documents.length} docs (${normalizedRuns.length} runs, ${legacyConverted} legacy normalized) -> ${path.relative(config.hostRoot, outPath)}`,
  );
  console.log(
    `[ark-firestore-export] Topology=${args.topology} prefix="${prefix || '(root)'}" avg=${avgRunBytes}B max=${maxRunBytes}B total=${totalRunBytes}B (~${estEnterpriseWriteUnits} 1KiB write units).`,
  );

  if (args.upload) {
    const token = process.env.FIRESTORE_ACCESS_TOKEN;
    const targetProjectId = args.projectId;
    if (!token || !targetProjectId) {
      throw new Error(
        '--upload requires FIRESTORE_ACCESS_TOKEN env var and --project-id <firebase-project-id>.',
      );
    }
    console.log(
      `[ark-firestore-export] Uploading ${documents.length} docs to ${targetProjectId}/${args.databaseId}...`,
    );
    for (const docItem of documents) {
      await uploadDocumentRest({
        projectId: targetProjectId,
        databaseId: args.databaseId,
        docPath: docItem.path,
        payload: docItem.data,
        token,
      });
    }
    console.log(`[ark-firestore-export] Upload complete (${documents.length} docs written).`);
  }
}

main().catch((err) => {
  console.error('[ark-firestore-export] Failed:', err instanceof Error ? err.message : err);
  process.exit(1);
});
