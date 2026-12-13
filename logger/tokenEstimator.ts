/**
 * [ARK MODULE: agentic-research-kit/logger/tokenEstimator.ts]
 * Two-layer pre-flight token approximation & multi-option decision engine.
 *
 * Layer 1 (Exact Input): Wraps `ai.models.countTokens` when an API client is supplied
 *   for zero-generation-cost exact prompt token counting.
 * Layer 2 (Offline Heuristic): Uses content-calibrated divisors (code vs. markdown vs. json/xml)
 *   plus expected output bands and rework probability (`P_rework * retry_tokens`) so competing
 *   implementation plans (e.g. Option A, Option B, Option C) can be compared deterministically
 *   before spending execution tokens.
 */

export type ContentProfile = 'markdown' | 'code' | 'json_xml';
export type OutputComplexityBand = 'low' | 'medium' | 'high';

export interface TokenEstimateEnvelope {
  min: number;
  expected: number;
  max: number;
  methodology: 'countTokens' | 'heuristic';
  breakdown: {
    context_input: number;
    skill_weights: number;
    framing_overhead: number;
    expected_output: number;
    rework_risk_buffer: number;
  };
}

export interface PlanOptionInput {
  id: string;
  label: string;
  /** Serialized file/context segments included in this option */
  contextSegments?: Array<{ content: string; profile: ContentProfile }>;
  /** Explicit pre-measured character counts by content profile when raw strings aren't loaded */
  charCountsByProfile?: Partial<Record<ContentProfile, number>>;
  /** Token weights of selected SKILL.md files (e.g., chars / 3.8) */
  selectedSkillWeights?: number[];
  /** Complexity tier for expected generated code/response */
  outputComplexity: OutputComplexityBand;
  /** Whether extended reasoning (`thoughts_tokens`) is likely active */
  reasoningEnabled?: boolean;
  /** Probability [0..1] that the option triggers an extra compile/lint/fix verification turn */
  reworkProbability?: number;
}

export interface PlanOptionComparison extends PlanOptionInput {
  estimate: TokenEstimateEnvelope;
  tokens_saved_vs_max_option: number;
  recommended: boolean;
  decision_rationale: string;
}

export interface CountTokensClientLike {
  models: {
    countTokens: (params: {
      model: string;
      contents: string;
    }) => Promise<{ totalTokens?: number | null }>;
  };
}

const CHARS_PER_TOKEN: Record<ContentProfile, number> = {
  markdown: 3.8,
  code: 3.2,
  json_xml: 3.1,
};

const OUTPUT_BANDS: Record<OutputComplexityBand, { min: number; expected: number; max: number }> = {
  low: { min: 500, expected: 900, max: 1400 },
  medium: { min: 1400, expected: 2400, max: 3600 },
  high: { min: 3200, expected: 5200, max: 8000 },
};

const FRAMING_OVERHEAD_RATE = 0.12;
const RETRY_TURN_AVERAGE_TOKENS = 2200;

/**
 * Estimates tokens from character counts using content-aware divisors.
 */
export function estimateTextTokens(chars: number, profile: ContentProfile): number {
  if (chars <= 0) return 0;
  return Math.ceil(chars / CHARS_PER_TOKEN[profile]);
}

/**
 * Layer 1 exact input tokenizer using an injected `@google/genai`-compatible client.
 * Falls back cleanly to `estimateTextTokens` when offline or when no client is passed.
 */
export async function countInputTokensWithFallback(params: {
  text: string;
  profile: ContentProfile;
  model?: string;
  client?: CountTokensClientLike | null;
}): Promise<{ tokens: number; methodology: 'countTokens' | 'heuristic' }> {
  if (params.client) {
    try {
      const res = await params.client.models.countTokens({
        model: params.model ?? 'gemini-2.5-flash',
        contents: params.text,
      });
      if (typeof res.totalTokens === 'number' && res.totalTokens >= 0) {
        return { tokens: res.totalTokens, methodology: 'countTokens' };
      }
    } catch {
      // Non-blocking fallback to deterministic heuristic
    }
  }
  return {
    tokens: estimateTextTokens(params.text.length, params.profile),
    methodology: 'heuristic',
  };
}

/**
 * Layer 2 offline calibrated estimator for a single implementation plan option.
 */
export function estimatePlanOptionTokens(option: PlanOptionInput): TokenEstimateEnvelope {
  let contextInput = 0;

  if (option.contextSegments) {
    for (const seg of option.contextSegments) {
      contextInput += estimateTextTokens(seg.content.length, seg.profile);
    }
  }

  if (option.charCountsByProfile) {
    for (const [profile, chars] of Object.entries(option.charCountsByProfile)) {
      if (typeof chars === 'number' && chars > 0) {
        contextInput += estimateTextTokens(chars, profile as ContentProfile);
      }
    }
  }

  const skillWeights = Math.round(
    (option.selectedSkillWeights ?? []).reduce((sum, w) => sum + Math.max(0, w), 0),
  );
  const baseInput = contextInput + skillWeights;
  const framingOverhead = Math.round(baseInput * FRAMING_OVERHEAD_RATE);
  const totalInput = baseInput + framingOverhead;

  const band = OUTPUT_BANDS[option.outputComplexity];
  const reasoningMultiplier = option.reasoningEnabled ? 1.45 : 1.0;

  const outMin = Math.round(band.min * reasoningMultiplier);
  const outExpected = Math.round(band.expected * reasoningMultiplier);
  const outMax = Math.round(band.max * reasoningMultiplier);

  const pRework = Math.min(1, Math.max(0, option.reworkProbability ?? 0.1));
  const reworkBuffer = Math.round(pRework * (RETRY_TURN_AVERAGE_TOKENS + totalInput * 0.35));

  return {
    min: totalInput + outMin,
    expected: totalInput + outExpected + reworkBuffer,
    max: totalInput + outMax + Math.round(reworkBuffer * 1.5),
    methodology: 'heuristic',
    breakdown: {
      context_input: contextInput,
      skill_weights: skillWeights,
      framing_overhead: framingOverhead,
      expected_output: outExpected,
      rework_risk_buffer: reworkBuffer,
    },
  };
}

/**
 * Compares candidate plan options (e.g., Option A, Option B, Option C) and ranks
 * the lowest risk-adjusted expected token footprint with counterfactual deltas.
 */
export function comparePlanOptions(options: PlanOptionInput[]): PlanOptionComparison[] {
  if (options.length === 0) return [];

  const evaluated = options.map((opt) => ({
    ...opt,
    estimate: estimatePlanOptionTokens(opt),
  }));

  const maxExpected = Math.max(...evaluated.map((o) => o.estimate.expected));
  const minExpected = Math.min(...evaluated.map((o) => o.estimate.expected));

  return evaluated.map((item) => {
    const saved = maxExpected - item.estimate.expected;
    const isRecommended = item.estimate.expected === minExpected;
    const reworkPct = Math.round((item.reworkProbability ?? 0.1) * 100);
    const rationale = isRecommended
      ? `Lowest risk-adjusted budget (~${item.estimate.expected.toLocaleString()} tokens; saves ${saved.toLocaleString()} vs. highest option, ${reworkPct}% rework buffer).`
      : `Adds +${(item.estimate.expected - minExpected).toLocaleString()} expected tokens (${reworkPct}% rework risk buffer).`;

    return {
      ...item,
      tokens_saved_vs_max_option: saved,
      recommended: isRecommended,
      decision_rationale: rationale,
    };
  });
}

/**
 * Computes empirical calibration drift between pre-flight estimate and observed usageMetadata.
 * Positive % means under-estimated; negative % means over-estimated.
 */
export function computeCalibrationErrorPct(
  estimatedTotal: number | null | undefined,
  observedTotal: number | null | undefined,
): number | null {
  if (
    typeof estimatedTotal !== 'number' ||
    typeof observedTotal !== 'number' ||
    estimatedTotal <= 0
  ) {
    return null;
  }
  return Number((((observedTotal - estimatedTotal) / estimatedTotal) * 100).toFixed(2));
}
