/**
 * [ARK MODULE: agentic-research-kit/logger/telemetryEmitter.ts]
 * Canonical `RoutingRunRecord` v1.0 emitter with kill-switch gating, PII/secret redaction,
 * `project_tag` multi-repo provenance, `model_id` tracking, and itemized USD cost attribution.
 *
 * Works cleanly in any host runtime:
 * - Next.js / React / Vite (pass records to an endpoint or download as `runs.json` / `runs.jsonl`)
 * - Vanilla JS (call `formatRoutingRunLine(...)` in the browser or edge worker)
 * - Node.js >= 22 scripts (`record-run.mjs` or custom agent orchestrators)
 */

import { computeTokenCostBreakdown, type CostBreakdownUsd } from './pricing.ts';
import { hashPromptSha256, redactText, sanitizeMeta } from './redactor.ts';

export interface EvaluatedCandidateRecord {
  kind: 'persona' | 'skill';
  name: string;
  skill_path?: string;
  token_weight?: number;
  skill_sha256?: string;
  match_score: number;
  selected: boolean;
  rejection_reason?: string;
}

export interface RoutingRunRecordV1 {
  schema_version: '1.0';
  run_id: string;
  timestamp: string;
  mode: string;
  architecture: 'markdown' | 'xml' | 'persona_selection' | 'skill_md' | string;
  route_tier: 'route_1' | 'route_2' | 'route_3' | string;
  model_id?: string;
  routing_model_id?: string;
  thinking_budget_tokens?: number | null;
  selected_persona: string;
  selected_skill_path: string;
  prompt_hash?: string;
  experiment_cohort?: string;
  /** Identifies which repository / app emitted this trace (e.g., "xplrst-design-md", "personal-site") */
  project_tag?: string;
  candidates_evaluated: EvaluatedCandidateRecord[];
  tokens: {
    input: number | null;
    output: number | null;
    thoughts?: number | null;
    cached?: number | null;
    total: number | null;
    routing_phase_total?: number | null;
    execution_phase_total?: number | null;
    routing_overhead_pct?: number | null;
    tokens_saved_vs_max_route?: number | null;
    cost_usd?: CostBreakdownUsd | null;
    estimated_cost_usd?: number | null;
    pre_flight_estimate?: number | null;
    telemetry_status: 'observed' | 'pending';
  };
  kill_switch: {
    enabled: boolean;
    triggered: boolean;
    reason?: string;
  };
  latency_ms?: number | null;
  meta?: Record<string, string | number | boolean>;
}

export interface EmitRoutingRunInput extends Omit<RoutingRunRecordV1, 'schema_version' | 'timestamp'> {
  timestamp?: string;
  raw_prompt_for_hash?: string;
}

/**
 * Resolves kill-switch state from environment variables (Node/bundler) or an explicit overrides map.
 * Supports `TELEMETRY_KILL_SWITCH=true|1` and `CASE_STUDY_LOGGING=false|0`.
 */
export function resolveKillSwitchState(
  env: Record<string, string | undefined> =
    (globalThis as { process?: { env?: Record<string, string | undefined> } }).process?.env ?? {},
): { enabled: boolean; triggered: boolean; reason?: string } {
  const killTriggered = env.TELEMETRY_KILL_SWITCH === 'true' || env.TELEMETRY_KILL_SWITCH === '1';
  const loggingDisabled = env.CASE_STUDY_LOGGING === 'false' || env.CASE_STUDY_LOGGING === '0';

  if (killTriggered) {
    return {
      enabled: true,
      triggered: true,
      reason: env.TELEMETRY_KILL_SWITCH_REASON ?? 'Halted by TELEMETRY_KILL_SWITCH',
    };
  }

  if (loggingDisabled) {
    return {
      enabled: true,
      triggered: true,
      reason: 'Logging disabled via CASE_STUDY_LOGGING=false',
    };
  }

  return { enabled: true, triggered: false };
}

/**
 * Normalizes candidate match scores to a deterministic `[0.0, 1.0]` interval.
 */
export function normalizeMatchScore(score: number): number {
  if (!Number.isFinite(score) || score < 0) return 0;
  if (score > 1) return Number(Math.min(1, score / 100).toFixed(4));
  return Number(score.toFixed(4));
}

/**
 * Builds and sanitizes a `RoutingRunRecordV1` object plus its serialized NDJSON line.
 * When the kill-switch is active, zeroes candidate/token payloads and flags `telemetry_status: 'pending'`.
 */
export async function formatRoutingRunLine(
  input: EmitRoutingRunInput,
  options?: { suppressOnKillSwitch?: boolean; defaultProjectTag?: string },
): Promise<{ line: string | null; record: RoutingRunRecordV1 }> {
  const envKillSwitch = resolveKillSwitchState();
  const effectiveKillSwitch =
    input.kill_switch.triggered || !envKillSwitch.triggered
      ? input.kill_switch
      : envKillSwitch;

  const promptHash =
    input.prompt_hash ??
    (input.raw_prompt_for_hash ? await hashPromptSha256(input.raw_prompt_for_hash) : undefined);

  const cleanCandidates: EvaluatedCandidateRecord[] = input.candidates_evaluated.map((candidate) => ({
    kind: candidate.kind,
    name: redactText(candidate.name),
    ...(candidate.skill_path ? { skill_path: candidate.skill_path } : {}),
    ...(typeof candidate.token_weight === 'number' ? { token_weight: candidate.token_weight } : {}),
    ...(candidate.skill_sha256 ? { skill_sha256: candidate.skill_sha256 } : {}),
    match_score: normalizeMatchScore(candidate.match_score),
    selected: Boolean(candidate.selected),
    ...(candidate.rejection_reason
      ? { rejection_reason: redactText(candidate.rejection_reason) }
      : {}),
  }));

  const resolvedCostUsd =
    !effectiveKillSwitch.triggered && input.tokens.telemetry_status === 'observed'
      ? input.tokens.cost_usd ??
        computeTokenCostBreakdown(
          {
            input: input.tokens.input,
            output: input.tokens.output,
            thoughts: input.tokens.thoughts,
            cached: input.tokens.cached,
          },
          input.model_id,
        )
      : null;

  const projectTag = input.project_tag ?? options?.defaultProjectTag;

  const record: RoutingRunRecordV1 = {
    schema_version: '1.0',
    run_id: redactText(input.run_id),
    timestamp: input.timestamp ?? new Date().toISOString(),
    mode: input.mode || 'DEFAULT_MODE',
    architecture: input.architecture,
    route_tier: input.route_tier,
    ...(input.model_id ? { model_id: redactText(input.model_id) } : {}),
    ...(input.routing_model_id ? { routing_model_id: redactText(input.routing_model_id) } : {}),
    ...(input.thinking_budget_tokens !== undefined
      ? { thinking_budget_tokens: input.thinking_budget_tokens }
      : {}),
    selected_persona: redactText(input.selected_persona),
    selected_skill_path: redactText(input.selected_skill_path),
    ...(promptHash ? { prompt_hash: promptHash } : {}),
    ...(input.experiment_cohort ? { experiment_cohort: redactText(input.experiment_cohort) } : {}),
    ...(projectTag ? { project_tag: redactText(projectTag) } : {}),
    candidates_evaluated: effectiveKillSwitch.triggered ? [] : cleanCandidates,
    tokens: effectiveKillSwitch.triggered
      ? { input: null, output: null, total: null, cost_usd: null, telemetry_status: 'pending' }
      : {
          ...input.tokens,
          ...(resolvedCostUsd
            ? {
                cost_usd: resolvedCostUsd,
                estimated_cost_usd: resolvedCostUsd.total_usd,
              }
            : {}),
        },
    kill_switch: effectiveKillSwitch.reason
      ? {
          enabled: effectiveKillSwitch.enabled,
          triggered: effectiveKillSwitch.triggered,
          reason: redactText(effectiveKillSwitch.reason),
        }
      : effectiveKillSwitch,
    ...(typeof input.latency_ms === 'number' || input.latency_ms === null
      ? { latency_ms: input.latency_ms }
      : {}),
    ...(sanitizeMeta(input.meta) ? { meta: sanitizeMeta(input.meta) } : {}),
  };

  if (effectiveKillSwitch.triggered && options?.suppressOnKillSwitch) {
    return { line: null, record };
  }

  return {
    line: JSON.stringify(record),
    record,
  };
}
