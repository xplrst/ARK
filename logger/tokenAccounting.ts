/**
 * [ARK MODULE: agentic-research-kit/logger/tokenAccounting.ts]
 * Ground-truth post-execution token and USD cost accounting from model `usageMetadata`.
 * Separates uncached input, cached input, visible output, and reasoning (`thoughts`)
 * tokens & USD costs while enforcing the `[PENDING_RUN]` invariant (`null` when unmeasured).
 */

import {
  computeTokenCostBreakdown,
  DEFAULT_PRICING_MODEL_ID,
  type CostBreakdownUsd,
  type ModelPricingProfile,
} from './pricing.ts';

export interface GeminiUsageMetadataLike {
  promptTokenCount?: number | null;
  candidatesTokenCount?: number | null;
  thoughtsTokenCount?: number | null;
  cachedContentTokenCount?: number | null;
  totalTokenCount?: number | null;
}

export interface PhaseTokenBreakdown {
  model_id: string;
  input: number;
  output: number;
  thoughts: number;
  cached: number;
  total: number;
  thinking_budget_tokens?: number | null;
  cost_usd: CostBreakdownUsd | null;
  estimated_cost_usd?: number;
}

export interface TwoPhaseTokenAccounting {
  model_id: string;
  routing_model_id: string;
  routing_phase_tokens: PhaseTokenBreakdown | null;
  execution_phase_tokens: PhaseTokenBreakdown | null;
  grand_total_tokens: number | null;
  routing_overhead_pct: number | null;
  tokens_saved_vs_max_route: number | null;
  cost_usd: CostBreakdownUsd | null;
  cost_saved_vs_max_route_usd: number | null;
  telemetry_status: 'observed' | 'pending';
}

/**
 * Normalizes raw `usageMetadata` into deterministic numeric counters and itemized USD cost.
 * Returns `null` when telemetry was not observed so unmeasured runs stay explicitly flagged.
 */
export function normalizeUsageMetadata(
  usage: GeminiUsageMetadataLike | null | undefined,
  options?: {
    modelId?: string;
    thinkingBudgetTokens?: number | null;
    pricingOverride?: Partial<ModelPricingProfile>;
  },
): PhaseTokenBreakdown | null {
  if (!usage) return null;

  const hasAnyNumericField =
    typeof usage.promptTokenCount === 'number' ||
    typeof usage.candidatesTokenCount === 'number' ||
    typeof usage.totalTokenCount === 'number';

  if (!hasAnyNumericField) return null;

  const modelId = options?.modelId ?? DEFAULT_PRICING_MODEL_ID;
  const input = Math.max(0, usage.promptTokenCount ?? 0);
  const output = Math.max(0, usage.candidatesTokenCount ?? 0);
  const thoughts = Math.max(0, usage.thoughtsTokenCount ?? 0);
  const cached = Math.max(0, usage.cachedContentTokenCount ?? 0);
  const derivedTotal = input + output + thoughts;
  const total = Math.max(derivedTotal, usage.totalTokenCount ?? derivedTotal);

  const costUsd = computeTokenCostBreakdown(
    { input, output, thoughts, cached },
    modelId,
    options?.pricingOverride,
  );

  return {
    model_id: modelId,
    input,
    output,
    thoughts,
    cached,
    total,
    ...(options?.thinkingBudgetTokens !== undefined
      ? { thinking_budget_tokens: options.thinkingBudgetTokens }
      : {}),
    cost_usd: costUsd,
    ...(costUsd ? { estimated_cost_usd: costUsd.total_usd } : {}),
  };
}

function sumCostBreakdowns(
  a: CostBreakdownUsd | null,
  b: CostBreakdownUsd | null,
  primaryModelId: string,
): CostBreakdownUsd | null {
  if (!a && !b) return null;
  const inputUsd = (a?.input_usd ?? 0) + (b?.input_usd ?? 0);
  const cachedInputUsd = (a?.cached_input_usd ?? 0) + (b?.cached_input_usd ?? 0);
  const outputUsd = (a?.output_usd ?? 0) + (b?.output_usd ?? 0);
  const reasoningUsd = (a?.reasoning_usd ?? 0) + (b?.reasoning_usd ?? 0);
  const cachedSavingsUsd = (a?.cached_savings_usd ?? 0) + (b?.cached_savings_usd ?? 0);
  const totalUsd = inputUsd + cachedInputUsd + outputUsd + reasoningUsd;
  const reasoningSharePct =
    totalUsd > 0 ? Number(((reasoningUsd / totalUsd) * 100).toFixed(2)) : 0;

  return {
    model_id: primaryModelId,
    input_usd: Number(inputUsd.toFixed(6)),
    cached_input_usd: Number(cachedInputUsd.toFixed(6)),
    output_usd: Number(outputUsd.toFixed(6)),
    reasoning_usd: Number(reasoningUsd.toFixed(6)),
    cached_savings_usd: Number(cachedSavingsUsd.toFixed(6)),
    total_usd: Number(totalUsd.toFixed(6)),
    reasoning_share_pct: reasoningSharePct,
  };
}

/**
 * Computes deterministic two-phase token + USD reasoning-cost accounting and counterfactual savings.
 * Never fabricates `0` when execution usage was not observed.
 */
export function computeTwoPhaseAccounting(params: {
  modelId?: string;
  routingModelId?: string;
  routingUsage?: GeminiUsageMetadataLike | PhaseTokenBreakdown | null;
  executionUsage?: GeminiUsageMetadataLike | PhaseTokenBreakdown | null;
  thinkingBudgetTokens?: number | null;
  maxRouteBaselineTokens?: number | null;
  maxRouteBaselineCostUsd?: number | null;
  pricingOverride?: Partial<ModelPricingProfile>;
}): TwoPhaseTokenAccounting {
  const execModelId = params.modelId ?? DEFAULT_PRICING_MODEL_ID;
  const routingModelId = params.routingModelId ?? execModelId;

  const normalizePhase = (
    phase: GeminiUsageMetadataLike | PhaseTokenBreakdown | null | undefined,
    phaseModelId: string,
  ): PhaseTokenBreakdown | null => {
    if (!phase) return null;
    if ('input' in phase && 'output' in phase && 'total' in phase) {
      const mId = phase.model_id ?? phaseModelId;
      const costUsd =
        phase.cost_usd ??
        computeTokenCostBreakdown(
          {
            input: phase.input,
            output: phase.output,
            thoughts: phase.thoughts ?? 0,
            cached: phase.cached ?? 0,
          },
          mId,
          params.pricingOverride,
        );
      return {
        model_id: mId,
        input: phase.input,
        output: phase.output,
        thoughts: phase.thoughts ?? 0,
        cached: phase.cached ?? 0,
        total: phase.total,
        thinking_budget_tokens: phase.thinking_budget_tokens ?? params.thinkingBudgetTokens ?? null,
        cost_usd: costUsd,
        ...(costUsd ? { estimated_cost_usd: costUsd.total_usd } : {}),
      };
    }
    return normalizeUsageMetadata(phase, {
      modelId: phaseModelId,
      thinkingBudgetTokens: params.thinkingBudgetTokens,
      pricingOverride: params.pricingOverride,
    });
  };

  const routingPhase = normalizePhase(params.routingUsage, routingModelId);
  const executionPhase = normalizePhase(params.executionUsage, execModelId);

  if (!routingPhase && !executionPhase) {
    return {
      model_id: execModelId,
      routing_model_id: routingModelId,
      routing_phase_tokens: null,
      execution_phase_tokens: null,
      grand_total_tokens: null,
      routing_overhead_pct: null,
      tokens_saved_vs_max_route: null,
      cost_usd: null,
      cost_saved_vs_max_route_usd: null,
      telemetry_status: 'pending',
    };
  }

  const grandTotal = (routingPhase?.total ?? 0) + (executionPhase?.total ?? 0);
  const routingOverheadPct =
    grandTotal > 0 && routingPhase ? Number(((routingPhase.total / grandTotal) * 100).toFixed(2)) : null;

  const combinedCost = sumCostBreakdowns(
    routingPhase?.cost_usd ?? null,
    executionPhase?.cost_usd ?? null,
    execModelId,
  );

  const tokensSaved =
    typeof params.maxRouteBaselineTokens === 'number' && grandTotal > 0
      ? params.maxRouteBaselineTokens - grandTotal
      : null;

  const costSaved =
    typeof params.maxRouteBaselineCostUsd === 'number' && combinedCost
      ? Number((params.maxRouteBaselineCostUsd - combinedCost.total_usd).toFixed(6))
      : null;

  return {
    model_id: execModelId,
    routing_model_id: routingModelId,
    routing_phase_tokens: routingPhase,
    execution_phase_tokens: executionPhase,
    grand_total_tokens: grandTotal,
    routing_overhead_pct: routingOverheadPct,
    tokens_saved_vs_max_route: tokensSaved,
    cost_usd: combinedCost,
    cost_saved_vs_max_route_usd: costSaved,
    telemetry_status: 'observed',
  };
}
