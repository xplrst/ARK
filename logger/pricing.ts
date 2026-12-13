/**
 * [ARK MODULE: agentic-research-kit/logger/pricing.ts]
 * Canonical USD pricing table and reasoning-cost math anchored on Gemini 2.5 Flash
 * (standard + reasoning output rates) with Gemini 2.5 Pro and Flash-Lite overrides
 * selectable per `model_id`.
 *
 * Design rationale:
 * - Isolates uncached input, cached input savings, visible output, and reasoning (`thoughts`)
 *   costs so extended thinking tokens never hide inside aggregate output totals.
 * - Pure TypeScript with zero host-framework imports (runs in Node, Vite, React, or Vanilla JS).
 */

export interface ModelPricingProfile {
  model_id: string;
  label: string;
  /** USD per 1M uncached input tokens */
  inputUsdPer1M: number;
  /** USD per 1M cached input tokens */
  cachedInputUsdPer1M: number;
  /** USD per 1M visible output tokens */
  outputUsdPer1M: number;
  /** USD per 1M reasoning (`thoughts`) tokens (billed at model output rate) */
  reasoningUsdPer1M: number;
}

export interface CostBreakdownUsd {
  model_id: string;
  input_usd: number;
  cached_input_usd: number;
  output_usd: number;
  reasoning_usd: number;
  cached_savings_usd: number;
  total_usd: number;
  reasoning_share_pct: number;
}

export const DEFAULT_PRICING_MODEL_ID = 'gemini-2.5-flash';

export const MODEL_PRICING_TABLE: Record<string, ModelPricingProfile> = {
  'gemini-2.5-flash': {
    model_id: 'gemini-2.5-flash',
    label: 'Gemini 2.5 Flash (Default Anchor)',
    inputUsdPer1M: 0.3,
    cachedInputUsdPer1M: 0.03,
    outputUsdPer1M: 2.5,
    reasoningUsdPer1M: 2.5,
  },
  'gemini-2.5-flash-lite': {
    model_id: 'gemini-2.5-flash-lite',
    label: 'Gemini 2.5 Flash-Lite',
    inputUsdPer1M: 0.1,
    cachedInputUsdPer1M: 0.01,
    outputUsdPer1M: 0.4,
    reasoningUsdPer1M: 0.4,
  },
  'gemini-2.5-pro': {
    model_id: 'gemini-2.5-pro',
    label: 'Gemini 2.5 Pro (<=200k context)',
    inputUsdPer1M: 1.25,
    cachedInputUsdPer1M: 0.125,
    outputUsdPer1M: 10.0,
    reasoningUsdPer1M: 10.0,
  },
  'gemini-2.5-pro-long': {
    model_id: 'gemini-2.5-pro-long',
    label: 'Gemini 2.5 Pro (>200k context)',
    inputUsdPer1M: 2.5,
    cachedInputUsdPer1M: 0.25,
    outputUsdPer1M: 15.0,
    reasoningUsdPer1M: 15.0,
  },
};

/**
 * Resolves a `model_id` string (including versioned suffixes like `gemini-2.5-pro-001`)
 * to its pricing profile, falling back cleanly to Gemini 2.5 Flash.
 */
export function resolveModelPricing(modelId?: string | null): ModelPricingProfile {
  if (!modelId) return MODEL_PRICING_TABLE[DEFAULT_PRICING_MODEL_ID];
  const normalized = modelId.toLowerCase().trim();
  if (MODEL_PRICING_TABLE[normalized]) return MODEL_PRICING_TABLE[normalized];
  if (normalized.includes('pro')) return MODEL_PRICING_TABLE['gemini-2.5-pro'];
  if (normalized.includes('flash-lite')) return MODEL_PRICING_TABLE['gemini-2.5-flash-lite'];
  return MODEL_PRICING_TABLE[DEFAULT_PRICING_MODEL_ID];
}

function roundUsd(value: number): number {
  return Number(value.toFixed(6));
}

/**
 * Computes itemized USD spend isolating reasoning (`thoughts`) and cache savings.
 * Returns `null` if observed token counters are missing (`null`).
 */
export function computeTokenCostBreakdown(
  counts: {
    input: number | null | undefined;
    output: number | null | undefined;
    thoughts?: number | null | undefined;
    cached?: number | null | undefined;
  },
  modelId?: string | null,
  customOverride?: Partial<ModelPricingProfile>,
): CostBreakdownUsd | null {
  if (typeof counts.input !== 'number' && typeof counts.output !== 'number') {
    return null;
  }

  const baseProfile = resolveModelPricing(modelId);
  const profile: ModelPricingProfile = { ...baseProfile, ...customOverride };

  const totalInput = Math.max(0, counts.input ?? 0);
  const cachedInput = Math.min(totalInput, Math.max(0, counts.cached ?? 0));
  const uncachedInput = Math.max(0, totalInput - cachedInput);
  const visibleOutput = Math.max(0, counts.output ?? 0);
  const thoughtsTokens = Math.max(0, counts.thoughts ?? 0);

  const inputUsd = (uncachedInput / 1_000_000) * profile.inputUsdPer1M;
  const cachedInputUsd = (cachedInput / 1_000_000) * profile.cachedInputUsdPer1M;
  const outputUsd = (visibleOutput / 1_000_000) * profile.outputUsdPer1M;
  const reasoningUsd = (thoughtsTokens / 1_000_000) * profile.reasoningUsdPer1M;
  const cachedSavingsUsd =
    (cachedInput / 1_000_000) * (profile.inputUsdPer1M - profile.cachedInputUsdPer1M);

  const totalUsd = inputUsd + cachedInputUsd + outputUsd + reasoningUsd;
  const reasoningSharePct =
    totalUsd > 0 ? Number(((reasoningUsd / totalUsd) * 100).toFixed(2)) : 0;

  return {
    model_id: modelId ?? profile.model_id,
    input_usd: roundUsd(inputUsd),
    cached_input_usd: roundUsd(cachedInputUsd),
    output_usd: roundUsd(outputUsd),
    reasoning_usd: roundUsd(reasoningUsd),
    cached_savings_usd: roundUsd(cachedSavingsUsd),
    total_usd: roundUsd(totalUsd),
    reasoning_share_pct: reasoningSharePct,
  };
}
