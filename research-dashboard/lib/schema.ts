/**
 * [ARK SCHEMA: agentic-research-kit/research-dashboard/lib/schema.ts]
 * Canonical `RoutingRunRecord` v1.0 contract + backward-compatible normalizer
 * supporting both v1.0 NDJSON/JSON records, legacy `trace_id` case-study traces,
 * multi-project `project_tag` attribution, itemized Gemini USD costs, and `skills-manifest.json`.
 */

import {
  computeTokenCostBreakdown,
  DEFAULT_PRICING_MODEL_ID,
  type CostBreakdownUsd,
} from '../../logger/pricing';

export type { CostBreakdownUsd };

export interface SkillManifestEntry {
  skill_path: string;
  skill_id: string;
  category: string;
  owner_persona: string | null;
  description: string;
  bytes: number;
  chars: number;
  token_weight: number;
  sha256: string;
  updated_at: string;
}

export interface SkillsManifest {
  schema_version: string;
  generated_at: string;
  project_tag?: string;
  skill_count: number;
  aliases: Record<string, string>;
  skills: SkillManifestEntry[];
}

export interface EvaluatedCandidate {
  kind: 'persona' | 'skill';
  name: string;
  skill_path?: string;
  token_weight?: number;
  skill_sha256?: string;
  match_score: number; // Normalized 0.0 - 1.0
  selected: boolean;
  rejection_reason?: string;
}

export interface RoutingTokens {
  input: number | null;
  output: number | null;
  thoughts: number | null;
  cached: number | null;
  total: number | null;
  routing_phase_total?: number | null;
  execution_phase_total?: number | null;
  routing_overhead_pct?: number | null;
  tokens_saved_vs_max_route?: number | null;
  cost_usd?: CostBreakdownUsd | null;
  estimated_cost_usd?: number | null;
  pre_flight_estimate?: number | null;
  telemetry_status: 'observed' | 'pending';
}

export interface KillSwitchState {
  enabled: boolean;
  triggered: boolean;
  reason?: string;
}

export interface RoutingRunRecord {
  schema_version: string;
  run_id: string;
  timestamp: string;
  mode: string;
  architecture: string;
  route_tier: string;
  model_id?: string;
  routing_model_id?: string;
  thinking_budget_tokens?: number | null;
  selected_persona: string;
  selected_skill_path: string;
  experiment_cohort?: string;
  project_tag?: string;
  prompt_hash?: string;
  candidates_evaluated: EvaluatedCandidate[];
  tokens: RoutingTokens;
  kill_switch: KillSwitchState;
  latency_ms?: number | null;
  meta?: Record<string, string | number | boolean>;
}

interface LegacyPhaseTokens {
  prompt_tokens?: number | null;
  input?: number | null;
  thoughts_tokens?: number | null;
  thoughts?: number | null;
  output_tokens?: number | null;
  output?: number | null;
  cached_tokens?: number | null;
  cached?: number | null;
  total?: number | null;
  total_tokens?: number | null;
}

interface LegacyCandidateEntry {
  persona_id?: string;
  skill_id?: string;
  name?: string;
  skill_path?: string;
  token_weight?: number;
  skill_sha256?: string;
  selected?: boolean;
  match_score?: number;
  rejection_reason?: string | null;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export function normalizeScore(raw: unknown): number {
  if (typeof raw !== 'number' || !Number.isFinite(raw) || raw < 0) return 0;
  if (raw > 1) return Number(Math.min(1, raw / 100).toFixed(4));
  return Number(raw.toFixed(4));
}

function numOrNull(value: unknown): number | null {
  return typeof value === 'number' && Number.isFinite(value) ? value : null;
}

export function resolveSkillAlias(
  rawPath: string,
  aliases: Record<string, string> = {},
): string {
  return aliases[rawPath] ?? rawPath;
}

function parseCostBreakdown(
  rawCost: unknown,
  tokens: {
    input: number | null;
    output: number | null;
    thoughts: number | null;
    cached: number | null;
  },
  modelId: string,
  status: 'observed' | 'pending',
): CostBreakdownUsd | null {
  if (isRecord(rawCost) && typeof rawCost.total_usd === 'number') {
    const totalUsd = rawCost.total_usd;
    const reasoningUsd = typeof rawCost.reasoning_usd === 'number' ? rawCost.reasoning_usd : 0;
    return {
      model_id: typeof rawCost.model_id === 'string' ? rawCost.model_id : modelId,
      input_usd: typeof rawCost.input_usd === 'number' ? rawCost.input_usd : 0,
      cached_input_usd:
        typeof rawCost.cached_input_usd === 'number' ? rawCost.cached_input_usd : 0,
      output_usd: typeof rawCost.output_usd === 'number' ? rawCost.output_usd : 0,
      reasoning_usd: reasoningUsd,
      cached_savings_usd:
        typeof rawCost.cached_savings_usd === 'number' ? rawCost.cached_savings_usd : 0,
      total_usd: totalUsd,
      reasoning_share_pct:
        typeof rawCost.reasoning_share_pct === 'number'
          ? rawCost.reasoning_share_pct
          : totalUsd > 0
            ? Number(((reasoningUsd / totalUsd) * 100).toFixed(2))
            : 0,
    };
  }
  if (status === 'observed') {
    return computeTokenCostBreakdown(tokens, modelId);
  }
  return null;
}

function extractPhaseTotal(phase: unknown): {
  input: number | null;
  output: number | null;
  thoughts: number | null;
  cached: number | null;
  total: number | null;
} {
  if (!isRecord(phase)) {
    return { input: null, output: null, thoughts: null, cached: null, total: null };
  }
  const p = phase as LegacyPhaseTokens;
  const input = numOrNull(p.input ?? p.prompt_tokens);
  const output = numOrNull(p.output ?? p.output_tokens);
  const thoughts = numOrNull(p.thoughts ?? p.thoughts_tokens);
  const cached = numOrNull(p.cached ?? p.cached_tokens);
  const explicitTotal = numOrNull(p.total ?? p.total_tokens);
  const derivedTotal =
    input !== null || output !== null
      ? (input ?? 0) + (output ?? 0) + (thoughts ?? 0)
      : null;

  return {
    input,
    output,
    thoughts,
    cached,
    total: explicitTotal ?? derivedTotal,
  };
}

/**
 * Validates and coerces either canonical `RoutingRunRecord` v1.0 or legacy `trace_id` JSON
 * into a unified `RoutingRunRecord`, normalizing renamed skill paths and reasoning costs.
 */
export function coerceRoutingRunRecord(
  raw: unknown,
  aliases: Record<string, string> = {},
): RoutingRunRecord {
  if (!isRecord(raw)) {
    throw new Error('Line is not a JSON object');
  }

  // Case A: Canonical v1.0 shape
  if (typeof raw.run_id === 'string' && isRecord(raw.tokens)) {
    const rawCandidates = Array.isArray(raw.candidates_evaluated) ? raw.candidates_evaluated : [];
    const candidates_evaluated: EvaluatedCandidate[] = rawCandidates
      .filter(isRecord)
      .map((c) => {
        const kind = c.kind === 'persona' ? 'persona' : 'skill';
        const rawName = typeof c.name === 'string' ? c.name : 'unknown';
        const rawSkillPath =
          typeof c.skill_path === 'string'
            ? c.skill_path
            : kind === 'skill'
              ? rawName
              : undefined;
        const resolvedPath = rawSkillPath ? resolveSkillAlias(rawSkillPath, aliases) : undefined;

        return {
          kind,
          name: kind === 'skill' && resolvedPath ? resolvedPath : rawName,
          ...(resolvedPath ? { skill_path: resolvedPath } : {}),
          ...(typeof c.token_weight === 'number' ? { token_weight: c.token_weight } : {}),
          ...(typeof c.skill_sha256 === 'string' ? { skill_sha256: c.skill_sha256 } : {}),
          match_score: normalizeScore(c.match_score),
          selected: Boolean(c.selected),
          ...(typeof c.rejection_reason === 'string' && c.rejection_reason.length > 0
            ? { rejection_reason: c.rejection_reason }
            : {}),
        };
      });

    const t = raw.tokens;
    const total = numOrNull(t.total);
    const input = numOrNull(t.input);
    const output = numOrNull(t.output);
    const thoughts = numOrNull(t.thoughts);
    const cached = numOrNull(t.cached);
    const status =
      t.telemetry_status === 'observed' || t.telemetry_status === 'pending'
        ? t.telemetry_status
        : total !== null
          ? 'observed'
          : 'pending';

    const modelId =
      typeof raw.model_id === 'string' && raw.model_id.length > 0
        ? raw.model_id
        : DEFAULT_PRICING_MODEL_ID;
    const costBreakdown = parseCostBreakdown(
      t.cost_usd,
      { input, output, thoughts, cached },
      modelId,
      status,
    );

    const ks = isRecord(raw.kill_switch) ? raw.kill_switch : {};

    return {
      schema_version: typeof raw.schema_version === 'string' ? raw.schema_version : '1.0',
      run_id: raw.run_id,
      timestamp: typeof raw.timestamp === 'string' ? raw.timestamp : new Date(0).toISOString(),
      mode: typeof raw.mode === 'string' ? raw.mode : 'DEFAULT_MODE',
      architecture: typeof raw.architecture === 'string' ? raw.architecture : 'markdown',
      route_tier: typeof raw.route_tier === 'string' ? raw.route_tier : 'route_2',
      model_id: modelId,
      ...(typeof raw.routing_model_id === 'string'
        ? { routing_model_id: raw.routing_model_id }
        : {}),
      ...(typeof raw.thinking_budget_tokens === 'number' || raw.thinking_budget_tokens === null
        ? { thinking_budget_tokens: raw.thinking_budget_tokens }
        : {}),
      selected_persona:
        typeof raw.selected_persona === 'string' ? raw.selected_persona : 'unassigned',
      selected_skill_path:
        typeof raw.selected_skill_path === 'string'
          ? resolveSkillAlias(raw.selected_skill_path, aliases)
          : 'none',
      ...(typeof raw.experiment_cohort === 'string'
        ? { experiment_cohort: raw.experiment_cohort }
        : {}),
      ...(typeof raw.project_tag === 'string' && raw.project_tag.length > 0
        ? { project_tag: raw.project_tag }
        : {}),
      ...(typeof raw.prompt_hash === 'string' ? { prompt_hash: raw.prompt_hash } : {}),
      candidates_evaluated,
      tokens: {
        input,
        output,
        thoughts,
        cached,
        total,
        routing_phase_total: numOrNull(t.routing_phase_total),
        execution_phase_total: numOrNull(t.execution_phase_total),
        routing_overhead_pct: numOrNull(t.routing_overhead_pct),
        tokens_saved_vs_max_route: numOrNull(t.tokens_saved_vs_max_route),
        cost_usd: costBreakdown,
        estimated_cost_usd: costBreakdown ? costBreakdown.total_usd : numOrNull(t.estimated_cost_usd),
        pre_flight_estimate: numOrNull(t.pre_flight_estimate),
        telemetry_status: status,
      },
      kill_switch: {
        enabled: typeof ks.enabled === 'boolean' ? ks.enabled : true,
        triggered: typeof ks.triggered === 'boolean' ? ks.triggered : false,
        ...(typeof ks.reason === 'string' && ks.reason.length > 0 ? { reason: ks.reason } : {}),
      },
      latency_ms: numOrNull(raw.latency_ms),
      ...(isRecord(raw.meta)
        ? { meta: raw.meta as Record<string, string | number | boolean> }
        : {}),
    };
  }

  // Case B: Legacy `trace_id` + `routing_evaluation` shape
  if (typeof raw.trace_id === 'string' && isRecord(raw.routing_evaluation)) {
    const evalBlock = raw.routing_evaluation;
    const rawEvalCandidates = isRecord(raw.evaluated_candidates) ? raw.evaluated_candidates : {};
    const personasRaw = Array.isArray(rawEvalCandidates.personas)
      ? (rawEvalCandidates.personas as LegacyCandidateEntry[])
      : [];
    const skillsRaw = Array.isArray(rawEvalCandidates.skills)
      ? (rawEvalCandidates.skills as LegacyCandidateEntry[])
      : [];

    const candidates_evaluated: EvaluatedCandidate[] = [
      ...personasRaw.map((p) => ({
        kind: 'persona' as const,
        name: p.persona_id ?? p.name ?? 'unknown_persona',
        match_score: normalizeScore(p.match_score),
        selected: Boolean(p.selected),
        ...(typeof p.rejection_reason === 'string' && p.rejection_reason.length > 0
          ? { rejection_reason: p.rejection_reason }
          : {}),
      })),
      ...skillsRaw.map((s) => {
        const rawSkill = s.skill_path ?? s.skill_id ?? s.name ?? 'unknown_skill';
        const resolved = resolveSkillAlias(rawSkill, aliases);
        return {
          kind: 'skill' as const,
          name: resolved,
          skill_path: resolved,
          ...(typeof s.token_weight === 'number' ? { token_weight: s.token_weight } : {}),
          ...(typeof s.skill_sha256 === 'string' ? { skill_sha256: s.skill_sha256 } : {}),
          match_score: normalizeScore(s.match_score),
          selected: Boolean(s.selected),
          ...(typeof s.rejection_reason === 'string' && s.rejection_reason.length > 0
            ? { rejection_reason: s.rejection_reason }
            : {}),
        };
      }),
    ];

    const selectedPersona =
      candidates_evaluated.find((c) => c.kind === 'persona' && c.selected)?.name ??
      'persona_1_systems_architect';
    const selectedSkill =
      candidates_evaluated.find((c) => c.kind === 'skill' && c.selected)?.name ?? 'none';

    const rPhase = extractPhaseTotal(raw.routing_phase_tokens);
    const ePhase = extractPhaseTotal(raw.execution_phase_tokens);
    const grandTotal =
      numOrNull(raw.grand_total_tokens) ??
      (rPhase.total !== null || ePhase.total !== null
        ? (rPhase.total ?? 0) + (ePhase.total ?? 0)
        : null);

    const inputSum =
      rPhase.input !== null || ePhase.input !== null
        ? (rPhase.input ?? 0) + (ePhase.input ?? 0)
        : null;
    const outputSum =
      rPhase.output !== null || ePhase.output !== null
        ? (rPhase.output ?? 0) + (ePhase.output ?? 0)
        : null;
    const thoughtsSum =
      rPhase.thoughts !== null || ePhase.thoughts !== null
        ? (rPhase.thoughts ?? 0) + (ePhase.thoughts ?? 0)
        : null;
    const cachedSum =
      rPhase.cached !== null || ePhase.cached !== null
        ? (rPhase.cached ?? 0) + (ePhase.cached ?? 0)
        : null;

    const status = grandTotal !== null ? 'observed' : 'pending';
    const modelId =
      typeof raw.model_id === 'string' && raw.model_id.length > 0
        ? raw.model_id
        : DEFAULT_PRICING_MODEL_ID;
    const costBreakdown = parseCostBreakdown(
      raw.cost_usd,
      { input: inputSum, output: outputSum, thoughts: thoughtsSum, cached: cachedSum },
      modelId,
      status,
    );

    const telemetryEnabled = evalBlock.telemetry_enabled !== false;

    return {
      schema_version: '1.0-legacy-mapped',
      run_id: raw.trace_id,
      timestamp: typeof raw.timestamp === 'string' ? raw.timestamp : new Date(0).toISOString(),
      mode: typeof raw.mode === 'string' ? raw.mode : 'CODE_AND_ARCHITECTURE_MODE',
      architecture:
        typeof evalBlock.markup_format === 'string' ? evalBlock.markup_format : 'markdown',
      route_tier:
        typeof evalBlock.selected_route_tier === 'string'
          ? evalBlock.selected_route_tier
          : 'route_2',
      model_id: modelId,
      selected_persona: selectedPersona,
      selected_skill_path: selectedSkill,
      ...(typeof raw.experiment_cohort === 'string'
        ? { experiment_cohort: raw.experiment_cohort }
        : {}),
      ...(typeof raw.project_tag === 'string' && raw.project_tag.length > 0
        ? { project_tag: raw.project_tag }
        : {}),
      ...(typeof raw.prompt_hash === 'string' ? { prompt_hash: raw.prompt_hash } : {}),
      candidates_evaluated,
      tokens: {
        input: inputSum,
        output: outputSum,
        thoughts: thoughtsSum,
        cached: cachedSum,
        total: grandTotal,
        routing_phase_total: rPhase.total,
        execution_phase_total: ePhase.total,
        routing_overhead_pct: numOrNull(raw.routing_overhead_pct),
        tokens_saved_vs_max_route: numOrNull(raw.tokens_saved_vs_max_route),
        cost_usd: costBreakdown,
        estimated_cost_usd: costBreakdown ? costBreakdown.total_usd : null,
        pre_flight_estimate: numOrNull(raw.pre_flight_estimate),
        telemetry_status: status,
      },
      kill_switch: {
        enabled: true,
        triggered: !telemetryEnabled,
        ...(!telemetryEnabled ? { reason: 'telemetry_enabled=false on trace' } : {}),
      },
      latency_ms: numOrNull(raw.latency_ms),
    };
  }

  throw new Error('Unrecognized telemetry schema (expected `run_id` + `tokens` or `trace_id`)');
}
