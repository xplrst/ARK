#!/usr/bin/env node
/**
 * [ARK CLI: agentic-research-kit/scripts/record-run.mjs]
 * Appends a sanitized, schema-validated `RoutingRunRecord` v1.0 trace to canonical
 * `agentic-research-kit/data/runs.jsonl` and invokes `sync-telemetry.mjs` so
 * `runs.json`, `runs.jsonl`, and mounted `/research` & `/research/dashboard` views
 * stay byte-identical across repositories.
 *
 * Usage examples:
 *   node agentic-research-kit/scripts/record-run.mjs \
 *     --project xplrst-design-md \
 *     --tier route_2 --arch skill_md --persona Design_System_Lead \
 *     --skills skills/design-tokens/SKILL.md \
 *     --prompt "Token extraction & contrast audit"
 *
 *   # Optional live Gemini usageMetadata capture:
 *   GEMINI_API_KEY=... node agentic-research-kit/scripts/record-run.mjs --live-gemini --thinking-budget 1024 ...
 */

import { execFileSync } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { loadArkConfig } from './ark-config.mjs';

const config = loadArkConfig();
const SYNC_SCRIPT = path.join(config.arkRoot, 'scripts', 'sync-telemetry.mjs');

const PRICING_PROFILES = {
  'gemini-2.5-flash': { input: 0.3, cached: 0.03, output: 2.5, reasoning: 2.5 },
  'gemini-2.5-flash-lite': { input: 0.1, cached: 0.01, output: 0.4, reasoning: 0.4 },
  'gemini-2.5-pro': { input: 1.25, cached: 0.125, output: 10.0, reasoning: 10.0 },
};

function resolvePricing(modelId) {
  const m = (modelId ?? 'gemini-2.5-flash').toLowerCase();
  if (PRICING_PROFILES[m]) return { id: m, ...PRICING_PROFILES[m] };
  if (m.includes('pro')) return { id: 'gemini-2.5-pro', ...PRICING_PROFILES['gemini-2.5-pro'] };
  if (m.includes('flash-lite')) {
    return { id: 'gemini-2.5-flash-lite', ...PRICING_PROFILES['gemini-2.5-flash-lite'] };
  }
  return { id: 'gemini-2.5-flash', ...PRICING_PROFILES['gemini-2.5-flash'] };
}

function computeCostUsd(counts, modelId) {
  if (typeof counts.input !== 'number' && typeof counts.output !== 'number') return null;
  const rate = resolvePricing(modelId);
  const input = Math.max(0, counts.input ?? 0);
  const cached = Math.min(input, Math.max(0, counts.cached ?? 0));
  const uncached = Math.max(0, input - cached);
  const output = Math.max(0, counts.output ?? 0);
  const thoughts = Math.max(0, counts.thoughts ?? 0);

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

function parseArgs(argv) {
  const args = {};
  for (let i = 0; i < argv.length; i++) {
    const token = argv[i];
    if (!token.startsWith('--')) continue;
    const key = token.slice(2);
    const next = argv[i + 1];
    if (!next || next.startsWith('--')) {
      args[key] = 'true';
    } else {
      args[key] = next;
      i += 1;
    }
  }
  return args;
}

function isKillSwitchTriggered() {
  if (process.env.TELEMETRY_KILL_SWITCH === 'true' || process.env.TELEMETRY_KILL_SWITCH === '1') {
    return {
      enabled: true,
      triggered: true,
      reason: process.env.TELEMETRY_KILL_SWITCH_REASON ?? 'Halted by TELEMETRY_KILL_SWITCH',
    };
  }
  if (process.env.CASE_STUDY_LOGGING === 'false' || process.env.CASE_STUDY_LOGGING === '0') {
    return {
      enabled: true,
      triggered: true,
      reason: 'Logging disabled via CASE_STUDY_LOGGING=false',
    };
  }
  return { enabled: true, triggered: false };
}

const SECRET_PATTERNS = [
  { pattern: /\bAIza[0-9A-Za-z_-]{20,}\b/g, replacement: '[REDACTED_API_KEY]' },
  { pattern: /\bsk-[0-9A-Za-z_-]{16,}\b/g, replacement: '[REDACTED_SECRET_KEY]' },
  { pattern: /\bBearer\s+[A-Za-z0-9._~+/-]+=*\b/gi, replacement: 'Bearer [REDACTED_TOKEN]' },
  {
    pattern: /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/g,
    replacement: '[REDACTED_EMAIL]',
  },
];

function redactText(value) {
  if (typeof value !== 'string') return '';
  let clean = value;
  for (const { pattern, replacement } of SECRET_PATTERNS) {
    clean = clean.replace(pattern, replacement);
  }
  return clean;
}

function sha256Hex(value) {
  return crypto.createHash('sha256').update(value, 'utf8').digest('hex');
}

function loadManifestMap() {
  if (!fs.existsSync(config.canonicalManifestJson)) {
    execFileSync('node', [SYNC_SCRIPT], { stdio: 'inherit' });
  }
  const manifest = JSON.parse(fs.readFileSync(config.canonicalManifestJson, 'utf8'));
  return new Map(manifest.skills.map((s) => [s.skill_path, s]));
}

async function runLiveGeminiEval({ model, promptText, selectedSkillContent, thinkingBudget }) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not set; omit --live-gemini to log non-API routing runs.');
  }

  const combinedContents = `${selectedSkillContent}\n\nTask Context:\n${promptText}`;
  const baseUrl = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}`;

  let preFlightTokens = null;
  const countRes = await fetch(`${baseUrl}:countTokens?key=${encodeURIComponent(apiKey)}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ contents: [{ parts: [{ text: combinedContents }] }] }),
  });
  if (countRes.ok) {
    const countJson = await countRes.json();
    if (typeof countJson.totalTokens === 'number') {
      preFlightTokens = countJson.totalTokens;
    }
  }

  const generationConfig = { maxOutputTokens: 1024, temperature: 0.2 };
  if (typeof thinkingBudget === 'number' && Number.isFinite(thinkingBudget)) {
    generationConfig.thinkingConfig = { thinkingBudget };
  }

  const startedAt = Date.now();
  const genRes = await fetch(`${baseUrl}:generateContent?key=${encodeURIComponent(apiKey)}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{ parts: [{ text: combinedContents }] }],
      generationConfig,
    }),
  });
  const latencyMs = Date.now() - startedAt;

  if (!genRes.ok) {
    const errText = await genRes.text();
    throw new Error(`Gemini API HTTP ${genRes.status}: ${errText.slice(0, 160)}`);
  }

  const genJson = await genRes.json();
  const u = genJson.usageMetadata ?? {};
  const input = typeof u.promptTokenCount === 'number' ? u.promptTokenCount : null;
  const output = typeof u.candidatesTokenCount === 'number' ? u.candidatesTokenCount : null;
  const thoughts = typeof u.thoughtsTokenCount === 'number' ? u.thoughtsTokenCount : 0;
  const cached = typeof u.cachedContentTokenCount === 'number' ? u.cachedContentTokenCount : 0;
  const total =
    typeof u.totalTokenCount === 'number'
      ? u.totalTokenCount
      : input !== null && output !== null
        ? input + output + thoughts
        : null;

  const costUsd =
    total !== null ? computeCostUsd({ input, output, thoughts, cached }, model) : null;

  return {
    tokens: {
      input,
      output,
      thoughts,
      cached,
      total,
      cost_usd: costUsd,
      estimated_cost_usd: costUsd?.total_usd ?? null,
      pre_flight_estimate: preFlightTokens,
      telemetry_status: total !== null ? 'observed' : 'pending',
    },
    latency_ms: latencyMs,
  };
}

function splitCandidateSpecs(raw) {
  if (!raw || typeof raw !== 'string') return [];
  const trimmed = raw.trim();
  if (!trimmed) return [];
  if (trimmed.includes(';;')) {
    return trimmed
      .split(';;')
      .map((s) => s.trim())
      .filter(Boolean);
  }
  return trimmed
    .split(/;(?=\s*[^;|]+\|)/)
    .map((s) => s.trim())
    .filter(Boolean);
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  const killSwitch = isKillSwitchTriggered();
  const manifestMap = loadManifestMap();

  const modelId = args.model ?? 'gemini-2.5-flash';
  const thinkingBudget =
    args['thinking-budget'] !== undefined ? Number(args['thinking-budget']) : null;

  const defaultSkill = manifestMap.keys().next().value ?? 'skills/default/SKILL.md';
  const skillsArg = (args.skills ?? args.skill ?? defaultSkill)
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);

  const primarySkillPath = skillsArg[0];
  const primaryEntry = manifestMap.get(primarySkillPath);
  const personasArg = (
    args.personas ??
    args.persona ??
    primaryEntry?.owner_persona ??
    'Research_Assistant'
  )
    .split(',')
    .map((p) => p.trim())
    .filter(Boolean);

  const promptText = args.prompt ?? `routing-eval:${primarySkillPath}:${new Date().toISOString()}`;
  const promptHash = args['prompt-hash'] ?? sha256Hex(promptText);
  const runId =
    args.id ??
    `trace_${new Date().toISOString().replace(/[-:T.Z]/g, '').slice(0, 14)}_${crypto.randomBytes(2).toString('hex')}`;

  const candidates = [];

  for (const personaName of personasArg) {
    candidates.push({
      kind: 'persona',
      name: redactText(personaName),
      match_score: Number(args.score ?? 0.95),
      selected: true,
    });
  }

  if (args['rejected-personas-json']) {
    const parsed = JSON.parse(args['rejected-personas-json']);
    if (Array.isArray(parsed)) {
      for (const item of parsed) {
        if (!item?.name) continue;
        candidates.push({
          kind: 'persona',
          name: redactText(String(item.name)),
          match_score: Number(item.match_score ?? 0.25),
          selected: false,
          rejection_reason: redactText(
            String(item.rejection_reason ?? 'Excluded by deterministic intent classification'),
          ),
        });
      }
    }
  } else if (args['rejected-personas']) {
    for (const item of splitCandidateSpecs(args['rejected-personas'])) {
      const parts = item.split('|');
      const name = parts[0]?.trim();
      const scoreStr = parts[1]?.trim();
      const reason = parts.slice(2).join('|').trim();
      if (!name) continue;
      candidates.push({
        kind: 'persona',
        name: redactText(name),
        match_score: Number(scoreStr || 0.25),
        selected: false,
        rejection_reason: redactText(reason || 'Excluded by deterministic intent classification'),
      });
    }
  }

  for (const sPath of skillsArg) {
    const entry = manifestMap.get(sPath);
    candidates.push({
      kind: 'skill',
      name: entry?.skill_path ?? sPath,
      skill_path: entry?.skill_path ?? sPath,
      ...(entry ? { token_weight: entry.token_weight, skill_sha256: entry.sha256.slice(0, 12) } : {}),
      match_score: Number(args.score ?? 0.96),
      selected: true,
    });
  }

  if (args['rejected-skills-json']) {
    const parsed = JSON.parse(args['rejected-skills-json']);
    if (Array.isArray(parsed)) {
      for (const item of parsed) {
        const sPath = redactText(String(item?.skill_path ?? item?.name ?? '').trim());
        if (!sPath) continue;
        const entry = manifestMap.get(sPath);
        candidates.push({
          kind: 'skill',
          name: entry?.skill_path ?? sPath,
          skill_path: entry?.skill_path ?? sPath,
          ...(entry
            ? { token_weight: entry.token_weight, skill_sha256: entry.sha256.slice(0, 12) }
            : {}),
          match_score: Number(item.match_score ?? 0.21),
          selected: false,
          rejection_reason: redactText(
            String(item.rejection_reason ?? 'Not triggered by prompt intent gate'),
          ),
        });
      }
    }
  } else if (args['rejected-skills']) {
    for (const item of splitCandidateSpecs(args['rejected-skills'])) {
      const parts = item.split('|');
      const sPath = redactText(parts[0]?.trim() ?? '');
      const reason = parts.slice(1).join('|').trim();
      if (!sPath) continue;
      const entry = manifestMap.get(sPath);
      candidates.push({
        kind: 'skill',
        name: entry?.skill_path ?? sPath,
        skill_path: entry?.skill_path ?? sPath,
        ...(entry
          ? { token_weight: entry.token_weight, skill_sha256: entry.sha256.slice(0, 12) }
          : {}),
        match_score: 0.21,
        selected: false,
        rejection_reason: redactText(reason || 'Not triggered by prompt intent gate'),
      });
    }
  }

  const preFlightEstimate =
    args['pre-flight'] !== undefined
      ? Number(args['pre-flight'])
      : skillsArg.reduce((sum, p) => sum + (manifestMap.get(p)?.token_weight ?? 350), 0) + 1400;

  let tokens = {
    input: null,
    output: null,
    thoughts: null,
    cached: null,
    total: null,
    cost_usd: null,
    estimated_cost_usd: null,
    pre_flight_estimate: preFlightEstimate,
    telemetry_status: 'pending',
  };
  let latencyMs = null;

  if (!killSwitch.triggered && args['live-gemini'] === 'true') {
    const skillText = skillsArg
      .map((sPath) => {
        const absSkill = path.resolve(config.hostRoot, sPath);
        return fs.existsSync(absSkill) ? fs.readFileSync(absSkill, 'utf8') : '';
      })
      .join('\n\n');

    const liveResult = await runLiveGeminiEval({
      model: modelId,
      promptText,
      selectedSkillContent: skillText,
      thinkingBudget,
    });
    tokens = liveResult.tokens;
    latencyMs = liveResult.latency_ms;
  }

  const record = {
    schema_version: '1.0',
    run_id: redactText(runId),
    timestamp: args.timestamp ?? new Date().toISOString(),
    mode: args.mode ?? 'CODE_AND_ARCHITECTURE_MODE',
    architecture: args.arch ?? 'skill_md',
    route_tier: args.tier ?? 'route_2',
    model_id: redactText(modelId),
    ...(thinkingBudget !== null ? { thinking_budget_tokens: thinkingBudget } : {}),
    selected_persona: redactText(personasArg[0] ?? 'Research_Assistant'),
    selected_skill_path: redactText(primarySkillPath),
    experiment_cohort: redactText(args.cohort ?? 'routing_ablation_v1'),
    project_tag: redactText(args.project ?? config.projectTag),
    prompt_hash: promptHash,
    candidates_evaluated: killSwitch.triggered ? [] : candidates,
    tokens: killSwitch.triggered
      ? { input: null, output: null, total: null, cost_usd: null, telemetry_status: 'pending' }
      : tokens,
    kill_switch: killSwitch.reason
      ? { ...killSwitch, reason: redactText(killSwitch.reason) }
      : killSwitch,
    latency_ms: latencyMs,
  };

  fs.mkdirSync(path.dirname(config.canonicalRunsJsonl), { recursive: true });
  fs.appendFileSync(config.canonicalRunsJsonl, `${JSON.stringify(record)}\n`, 'utf8');
  execFileSync('node', [SYNC_SCRIPT], { stdio: 'inherit' });
  console.log(
    `[ark-record] Recorded ${record.run_id} (project=${record.project_tag}, status=${record.tokens.telemetry_status}).`,
  );
}

main().catch((err) => {
  console.error('[ark-record] Failed:', err instanceof Error ? err.message : err);
  process.exit(1);
});
