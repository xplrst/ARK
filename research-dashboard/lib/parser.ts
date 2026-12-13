/**
 * [ARK PARSER: agentic-research-kit/research-dashboard/lib/parser.ts]
 * Resilient line-by-line NDJSON + JSON array (`runs.json` / `runs.jsonl`) parser,
 * manifest hydrator, single-pass O(n) aggregator, multi-project (`project_tag`) facet extractor,
 * reasoning-cost & cache-asymmetry confound analyzer, skill-pruning auditor,
 * and CSV / Markdown / LaTeX manuscript exporters.
 */

import { computeTokenCostBreakdown, DEFAULT_PRICING_MODEL_ID } from '../../logger/pricing';
import {
  coerceRoutingRunRecord,
  resolveSkillAlias,
  type RoutingRunRecord,
  type SkillsManifest,
} from './schema';

export interface ParseLineError {
  lineNumber: number;
  reason: string;
}

export interface ParsedRunsResult {
  runs: RoutingRunRecord[];
  errors: ParseLineError[];
  totalLines: number;
}

export interface BucketSummary {
  key: string;
  runCount: number;
  observedRunCount: number;
  pendingRunCount: number;
  totalTokens: number;
  uncachedInputTokens: number;
  cachedTokens: number;
  outputTokens: number;
  thoughtsTokens: number;
  totalCostUsd: number;
  reasoningCostUsd: number;
  cachedSavingsUsd: number;
  reasoningSharePct: number;
  cacheHitRatePct: number;
  meanTokens: number | null;
  totalSavedTokens: number;
  meanLatencyMs: number | null;
}

export type PruningAction = 'PRUNE_OR_GATE' | 'COMPRESS_SPEC' | 'RETAIN';

export interface CandidateAuditSummary {
  kind: 'persona' | 'skill';
  name: string;
  evaluatedCount: number;
  selectedCount: number;
  selectionRatePct: number;
  meanMatchScore: number;
  tokenWeight: number | null;
  wastedEvalTokens: number;
  pruningAction: PruningAction;
  topRejectionReasons: Array<{ reason: string; count: number }>;
}

export interface RejectionFrequency {
  reason: string;
  count: number;
  kind: 'persona' | 'skill' | 'mixed';
}

export interface SkillCoverageRow {
  skillPath: string;
  skillId: string;
  category: string;
  ownerPersona: string | null;
  tokenWeight: number;
  liveShaShort: string;
  evaluatedRuns: number;
  selectedRuns: number;
  status: 'EVALUATED' | 'STALE_HASH' | 'UNCOVERED';
}

export interface DashboardAggregates {
  totalRuns: number;
  observedTokenRuns: number;
  pendingTokenRuns: number;
  totalTokens: number;
  totalUncachedInputTokens: number;
  totalInputTokens: number;
  totalOutputTokens: number;
  totalThoughtsTokens: number;
  totalCachedTokens: number;
  totalCostUsd: number;
  totalReasoningCostUsd: number;
  totalCachedSavingsUsd: number;
  meanCostPerRunUsd: number | null;
  reasoningCostSharePct: number;
  cacheAsymmetryPct: number;
  cacheAsymmetryDetected: boolean;
  meanTokens: number | null;
  meanWinningMatchScore: number | null;
  killSwitchTriggeredCount: number;
  killSwitchRatePct: number;
  meanLatencyMs: number | null;
  meanEstimationErrorPct: number | null;
  byTier: BucketSummary[];
  byArchitecture: BucketSummary[];
  candidateAudit: CandidateAuditSummary[];
  rejectionReasons: RejectionFrequency[];
  facets: {
    projects: string[];
    tiers: string[];
    architectures: string[];
    modes: string[];
    personas: string[];
    models: string[];
  };
}

export function parseRunsJsonl(
  jsonlText: string,
  aliases: Record<string, string> = {},
): ParsedRunsResult {
  const trimmedFull = jsonlText.trim();
  if (!trimmedFull) {
    return { runs: [], errors: [], totalLines: 0 };
  }

  // Reject HTML auth/404 interstitial pages cleanly
  if (/^<!doctype\s+html/i.test(trimmedFull) || /^<html[\s>]/i.test(trimmedFull)) {
    return {
      runs: [],
      errors: [{ lineNumber: 1, reason: 'Received HTML document instead of NDJSON/JSON telemetry' }],
      totalLines: 1,
    };
  }

  // Support standard JSON array (`runs.json`) fallback alongside NDJSON (`runs.jsonl`)
  if (trimmedFull.startsWith('[')) {
    try {
      const arr: unknown = JSON.parse(trimmedFull);
      if (Array.isArray(arr)) {
        const runs: RoutingRunRecord[] = [];
        const errors: ParseLineError[] = [];
        arr.forEach((item, idx) => {
          try {
            runs.push(coerceRoutingRunRecord(item, aliases));
          } catch (err) {
            errors.push({
              lineNumber: idx + 1,
              reason: err instanceof Error ? err.message : 'Invalid run record in JSON array',
            });
          }
        });
        return { runs, errors, totalLines: arr.length };
      }
    } catch {
      // Fall through to NDJSON line-by-line parsing
    }
  }

  const lines = jsonlText.split(/\r?\n/);
  const runs: RoutingRunRecord[] = [];
  const errors: ParseLineError[] = [];
  let nonEmptyLines = 0;

  for (let i = 0; i < lines.length; i++) {
    const trimmed = lines[i].trim();
    if (!trimmed) continue;
    nonEmptyLines += 1;

    try {
      const raw: unknown = JSON.parse(trimmed);
      runs.push(coerceRoutingRunRecord(raw, aliases));
    } catch (err) {
      errors.push({
        lineNumber: i + 1,
        reason: err instanceof Error ? err.message : 'Malformed JSONL line',
      });
    }
  }

  return { runs, errors, totalLines: nonEmptyLines };
}

export function enrichRunsWithManifest(
  runs: RoutingRunRecord[],
  manifest: SkillsManifest | null,
  fallbackAliases: Record<string, string> = {},
): RoutingRunRecord[] {
  if (!manifest) return runs;

  const aliases = { ...fallbackAliases, ...manifest.aliases };
  const skillMap = new Map(manifest.skills.map((s) => [s.skill_path, s]));

  return runs.map((run) => {
    const resolvedSelected = resolveSkillAlias(run.selected_skill_path, aliases);
    const enrichedCandidates = run.candidates_evaluated.map((c) => {
      if (c.kind !== 'skill') return c;
      const canonicalPath = resolveSkillAlias(c.skill_path ?? c.name, aliases);
      const manifestEntry = skillMap.get(canonicalPath);
      return {
        ...c,
        name: canonicalPath,
        skill_path: canonicalPath,
        token_weight: c.token_weight ?? manifestEntry?.token_weight,
        skill_sha256: c.skill_sha256 ?? manifestEntry?.sha256.slice(0, 12),
      };
    });

    const costUsd =
      run.tokens.cost_usd ??
      (run.tokens.telemetry_status === 'observed'
        ? computeTokenCostBreakdown(run.tokens, run.model_id ?? DEFAULT_PRICING_MODEL_ID)
        : null);

    return {
      ...run,
      selected_skill_path: resolvedSelected,
      candidates_evaluated: enrichedCandidates,
      tokens: {
        ...run.tokens,
        cost_usd: costUsd,
        estimated_cost_usd: costUsd?.total_usd ?? run.tokens.estimated_cost_usd ?? null,
      },
    };
  });
}

export function computeSkillCoverage(
  runs: RoutingRunRecord[],
  manifest: SkillsManifest | null,
): SkillCoverageRow[] {
  if (!manifest) return [];

  const stats = new Map<
    string,
    { evaluated: number; selected: number; lastSeenSha: string | null }
  >();

  for (const run of runs) {
    for (const c of run.candidates_evaluated) {
      if (c.kind !== 'skill') continue;
      const key = c.skill_path ?? c.name;
      const prev = stats.get(key) ?? { evaluated: 0, selected: 0, lastSeenSha: null };
      prev.evaluated += 1;
      if (c.selected) prev.selected += 1;
      if (c.skill_sha256) prev.lastSeenSha = c.skill_sha256;
      stats.set(key, prev);
    }
  }

  return manifest.skills.map((skill) => {
    const liveShaShort = skill.sha256.slice(0, 12);
    const hit = stats.get(skill.skill_path);
    const evaluatedRuns = hit?.evaluated ?? 0;
    const selectedRuns = hit?.selected ?? 0;

    let status: SkillCoverageRow['status'] = 'UNCOVERED';
    if (evaluatedRuns > 0) {
      status =
        hit?.lastSeenSha && hit.lastSeenSha !== liveShaShort ? 'STALE_HASH' : 'EVALUATED';
    }

    return {
      skillPath: skill.skill_path,
      skillId: skill.skill_id,
      category: skill.category,
      ownerPersona: skill.owner_persona,
      tokenWeight: skill.token_weight,
      liveShaShort,
      evaluatedRuns,
      selectedRuns,
      status,
    };
  });
}

interface MutableBucket {
  key: string;
  runCount: number;
  observedRunCount: number;
  pendingRunCount: number;
  totalTokens: number;
  uncachedInputTokens: number;
  cachedTokens: number;
  outputTokens: number;
  thoughtsTokens: number;
  totalCostUsd: number;
  reasoningCostUsd: number;
  cachedSavingsUsd: number;
  totalSavedTokens: number;
  latencySum: number;
  latencyCount: number;
}

interface MutableCandidate {
  kind: 'persona' | 'skill';
  name: string;
  evaluatedCount: number;
  selectedCount: number;
  scoreSum: number;
  tokenWeightSum: number;
  tokenWeightCount: number;
  rejectionCounts: Map<string, number>;
}

export function aggregateRuns(
  runs: RoutingRunRecord[],
  tierOrder: string[] = ['route_1', 'route_2', 'route_3'],
  archOrder: string[] = ['markdown', 'skill_md', 'persona_selection', 'xml'],
): DashboardAggregates {
  let observedTokenRuns = 0;
  let pendingTokenRuns = 0;
  let totalTokens = 0;
  let totalUncachedInputTokens = 0;
  let totalInputTokens = 0;
  let totalOutputTokens = 0;
  let totalThoughtsTokens = 0;
  let totalCachedTokens = 0;
  let totalCostUsd = 0;
  let totalReasoningCostUsd = 0;
  let totalCachedSavingsUsd = 0;
  let winningScoreSum = 0;
  let winningScoreCount = 0;
  let killSwitchTriggeredCount = 0;
  let latencySum = 0;
  let latencyCount = 0;
  let estErrorSum = 0;
  let estErrorCount = 0;

  const tierMap = new Map<string, MutableBucket>();
  const archMap = new Map<string, MutableBucket>();
  const candidateMap = new Map<string, MutableCandidate>();
  const rejectionMap = new Map<string, { count: number; kinds: Set<'persona' | 'skill'> }>();

  const projectSet = new Set<string>();
  const tierSet = new Set<string>();
  const archSet = new Set<string>();
  const modeSet = new Set<string>();
  const personaSet = new Set<string>();
  const modelSet = new Set<string>();

  const upsertBucket = (map: Map<string, MutableBucket>, key: string): MutableBucket => {
    let bucket = map.get(key);
    if (!bucket) {
      bucket = {
        key,
        runCount: 0,
        observedRunCount: 0,
        pendingRunCount: 0,
        totalTokens: 0,
        uncachedInputTokens: 0,
        cachedTokens: 0,
        outputTokens: 0,
        thoughtsTokens: 0,
        totalCostUsd: 0,
        reasoningCostUsd: 0,
        cachedSavingsUsd: 0,
        totalSavedTokens: 0,
        latencySum: 0,
        latencyCount: 0,
      };
      map.set(key, bucket);
    }
    return bucket;
  };

  for (const run of runs) {
    projectSet.add(run.project_tag ?? 'unassigned');
    tierSet.add(run.route_tier);
    archSet.add(run.architecture);
    modeSet.add(run.mode);
    personaSet.add(run.selected_persona);
    modelSet.add(run.model_id ?? DEFAULT_PRICING_MODEL_ID);

    if (run.kill_switch.triggered) {
      killSwitchTriggeredCount += 1;
    }

    const hasObservedTokens = run.tokens.total !== null && run.tokens.telemetry_status === 'observed';
    const cost =
      run.tokens.cost_usd ??
      (hasObservedTokens
        ? computeTokenCostBreakdown(run.tokens, run.model_id ?? DEFAULT_PRICING_MODEL_ID)
        : null);

    const runInput = run.tokens.input ?? 0;
    const runCached = Math.min(runInput, run.tokens.cached ?? 0);
    const runUncachedInput = Math.max(0, runInput - runCached);
    const runOutput = run.tokens.output ?? 0;
    const runThoughts = run.tokens.thoughts ?? 0;

    if (hasObservedTokens && run.tokens.total !== null) {
      observedTokenRuns += 1;
      totalTokens += run.tokens.total;
      totalInputTokens += runInput;
      totalUncachedInputTokens += runUncachedInput;
      totalOutputTokens += runOutput;
      totalThoughtsTokens += runThoughts;
      totalCachedTokens += runCached;

      if (cost) {
        totalCostUsd += cost.total_usd;
        totalReasoningCostUsd += cost.reasoning_usd;
        totalCachedSavingsUsd += cost.cached_savings_usd;
      }

      if (
        typeof run.tokens.pre_flight_estimate === 'number' &&
        run.tokens.pre_flight_estimate > 0
      ) {
        const errPct =
          ((run.tokens.total - run.tokens.pre_flight_estimate) / run.tokens.pre_flight_estimate) *
          100;
        estErrorSum += Math.abs(errPct);
        estErrorCount += 1;
      }
    } else {
      pendingTokenRuns += 1;
    }

    if (typeof run.latency_ms === 'number' && run.latency_ms >= 0) {
      latencySum += run.latency_ms;
      latencyCount += 1;
    }

    const recordBucketStats = (bucket: MutableBucket) => {
      bucket.runCount += 1;
      if (hasObservedTokens && run.tokens.total !== null) {
        bucket.observedRunCount += 1;
        bucket.totalTokens += run.tokens.total;
        bucket.uncachedInputTokens += runUncachedInput;
        bucket.cachedTokens += runCached;
        bucket.outputTokens += runOutput;
        bucket.thoughtsTokens += runThoughts;
        if (cost) {
          bucket.totalCostUsd += cost.total_usd;
          bucket.reasoningCostUsd += cost.reasoning_usd;
          bucket.cachedSavingsUsd += cost.cached_savings_usd;
        }
      } else {
        bucket.pendingRunCount += 1;
      }
      if (typeof run.tokens.tokens_saved_vs_max_route === 'number') {
        bucket.totalSavedTokens += run.tokens.tokens_saved_vs_max_route;
      }
      if (typeof run.latency_ms === 'number' && run.latency_ms >= 0) {
        bucket.latencySum += run.latency_ms;
        bucket.latencyCount += 1;
      }
    };

    recordBucketStats(upsertBucket(tierMap, run.route_tier));
    recordBucketStats(upsertBucket(archMap, run.architecture));

    for (const candidate of run.candidates_evaluated) {
      if (candidate.selected) {
        winningScoreSum += candidate.match_score;
        winningScoreCount += 1;
      } else if (candidate.rejection_reason) {
        const existingRej = rejectionMap.get(candidate.rejection_reason) ?? {
          count: 0,
          kinds: new Set<'persona' | 'skill'>(),
        };
        existingRej.count += 1;
        existingRej.kinds.add(candidate.kind);
        rejectionMap.set(candidate.rejection_reason, existingRej);
      }

      const cKey = `${candidate.kind}::${candidate.name}`;
      let cEntry = candidateMap.get(cKey);
      if (!cEntry) {
        cEntry = {
          kind: candidate.kind,
          name: candidate.name,
          evaluatedCount: 0,
          selectedCount: 0,
          scoreSum: 0,
          tokenWeightSum: 0,
          tokenWeightCount: 0,
          rejectionCounts: new Map<string, number>(),
        };
        candidateMap.set(cKey, cEntry);
      }
      cEntry.evaluatedCount += 1;
      if (candidate.selected) cEntry.selectedCount += 1;
      cEntry.scoreSum += candidate.match_score;
      if (typeof candidate.token_weight === 'number') {
        cEntry.tokenWeightSum += candidate.token_weight;
        cEntry.tokenWeightCount += 1;
      }
      if (!candidate.selected && candidate.rejection_reason) {
        cEntry.rejectionCounts.set(
          candidate.rejection_reason,
          (cEntry.rejectionCounts.get(candidate.rejection_reason) ?? 0) + 1,
        );
      }
    }
  }

  const finalizeBuckets = (map: Map<string, MutableBucket>, order: string[]): BucketSummary[] => {
    const entries = Array.from(map.values()).map((b) => {
      const totalBucketInput = b.uncachedInputTokens + b.cachedTokens;
      const cacheHitRatePct =
        totalBucketInput > 0 ? Number(((b.cachedTokens / totalBucketInput) * 100).toFixed(1)) : 0;
      const reasoningSharePct =
        b.totalCostUsd > 0
          ? Number(((b.reasoningCostUsd / b.totalCostUsd) * 100).toFixed(1))
          : 0;

      return {
        key: b.key,
        runCount: b.runCount,
        observedRunCount: b.observedRunCount,
        pendingRunCount: b.pendingRunCount,
        totalTokens: b.totalTokens,
        uncachedInputTokens: b.uncachedInputTokens,
        cachedTokens: b.cachedTokens,
        outputTokens: b.outputTokens,
        thoughtsTokens: b.thoughtsTokens,
        totalCostUsd: Number(b.totalCostUsd.toFixed(6)),
        reasoningCostUsd: Number(b.reasoningCostUsd.toFixed(6)),
        cachedSavingsUsd: Number(b.cachedSavingsUsd.toFixed(6)),
        reasoningSharePct,
        cacheHitRatePct,
        meanTokens: b.observedRunCount > 0 ? Math.round(b.totalTokens / b.observedRunCount) : null,
        totalSavedTokens: b.totalSavedTokens,
        meanLatencyMs: b.latencyCount > 0 ? Math.round(b.latencySum / b.latencyCount) : null,
      };
    });

    return entries.sort((a, b) => {
      const idxA = order.indexOf(a.key);
      const idxB = order.indexOf(b.key);
      if (idxA !== -1 && idxB !== -1) return idxA - idxB;
      if (idxA !== -1) return -1;
      if (idxB !== -1) return 1;
      return b.runCount - a.runCount;
    });
  };

  const byTier = finalizeBuckets(tierMap, tierOrder);
  const byArchitecture = finalizeBuckets(archMap, archOrder);

  const observedTierRates = byTier.filter((b) => b.observedRunCount > 0).map((b) => b.cacheHitRatePct);
  const observedArchRates = byArchitecture
    .filter((b) => b.observedRunCount > 0)
    .map((b) => b.cacheHitRatePct);
  const tierDelta =
    observedTierRates.length >= 2
      ? Math.max(...observedTierRates) - Math.min(...observedTierRates)
      : 0;
  const archDelta =
    observedArchRates.length >= 2
      ? Math.max(...observedArchRates) - Math.min(...observedArchRates)
      : 0;
  const cacheAsymmetryPct = Number(Math.max(tierDelta, archDelta).toFixed(1));
  const cacheAsymmetryDetected = cacheAsymmetryPct > 15;

  const candidateAudit: CandidateAuditSummary[] = Array.from(candidateMap.values())
    .map((c) => {
      const selectionRatePct =
        c.evaluatedCount > 0 ? Number(((c.selectedCount / c.evaluatedCount) * 100).toFixed(1)) : 0;
      const meanWeight =
        c.tokenWeightCount > 0 ? Math.round(c.tokenWeightSum / c.tokenWeightCount) : null;
      const wastedEvalTokens =
        meanWeight !== null ? meanWeight * (c.evaluatedCount - c.selectedCount) : 0;

      let pruningAction: PruningAction = 'RETAIN';
      if (meanWeight !== null && selectionRatePct < 10 && meanWeight > 1000) {
        pruningAction = 'PRUNE_OR_GATE';
      } else if (meanWeight !== null && selectionRatePct >= 25 && meanWeight > 1200) {
        pruningAction = 'COMPRESS_SPEC';
      }

      const topRejectionReasons = Array.from(c.rejectionCounts.entries())
        .map(([reason, count]) => ({ reason, count }))
        .sort((a, b) => b.count - a.count);

      return {
        kind: c.kind,
        name: c.name,
        evaluatedCount: c.evaluatedCount,
        selectedCount: c.selectedCount,
        selectionRatePct,
        meanMatchScore:
          c.evaluatedCount > 0 ? Number((c.scoreSum / c.evaluatedCount).toFixed(3)) : 0,
        tokenWeight: meanWeight,
        wastedEvalTokens,
        pruningAction,
        topRejectionReasons,
      };
    })
    .sort((a, b) => {
      if (b.wastedEvalTokens !== a.wastedEvalTokens) return b.wastedEvalTokens - a.wastedEvalTokens;
      return b.evaluatedCount - a.evaluatedCount;
    });

  const rejectionReasons: RejectionFrequency[] = Array.from(rejectionMap.entries())
    .map(([reason, info]) => ({
      reason,
      count: info.count,
      kind: (info.kinds.size > 1 ? 'mixed' : Array.from(info.kinds)[0] ?? 'skill') as
        | 'persona'
        | 'skill'
        | 'mixed',
    }))
    .sort((a, b) => b.count - a.count);

  const totalRuns = runs.length;
  const roundedTotalUsd = Number(totalCostUsd.toFixed(6));
  const roundedReasoningUsd = Number(totalReasoningCostUsd.toFixed(6));

  return {
    totalRuns,
    observedTokenRuns,
    pendingTokenRuns,
    totalTokens,
    totalUncachedInputTokens,
    totalInputTokens,
    totalOutputTokens,
    totalThoughtsTokens,
    totalCachedTokens,
    totalCostUsd: roundedTotalUsd,
    totalReasoningCostUsd: roundedReasoningUsd,
    totalCachedSavingsUsd: Number(totalCachedSavingsUsd.toFixed(6)),
    meanCostPerRunUsd:
      observedTokenRuns > 0 ? Number((roundedTotalUsd / observedTokenRuns).toFixed(6)) : null,
    reasoningCostSharePct:
      roundedTotalUsd > 0 ? Number(((roundedReasoningUsd / roundedTotalUsd) * 100).toFixed(1)) : 0,
    cacheAsymmetryPct,
    cacheAsymmetryDetected,
    meanTokens: observedTokenRuns > 0 ? Math.round(totalTokens / observedTokenRuns) : null,
    meanWinningMatchScore:
      winningScoreCount > 0 ? Number((winningScoreSum / winningScoreCount).toFixed(3)) : null,
    killSwitchTriggeredCount,
    killSwitchRatePct:
      totalRuns > 0 ? Number(((killSwitchTriggeredCount / totalRuns) * 100).toFixed(1)) : 0,
    meanLatencyMs: latencyCount > 0 ? Math.round(latencySum / latencyCount) : null,
    meanEstimationErrorPct:
      estErrorCount > 0 ? Number((estErrorSum / estErrorCount).toFixed(1)) : null,
    byTier,
    byArchitecture,
    candidateAudit,
    rejectionReasons,
    facets: {
      projects: Array.from(projectSet).sort(),
      tiers: Array.from(tierSet).sort(),
      architectures: Array.from(archSet).sort(),
      modes: Array.from(modeSet).sort(),
      personas: Array.from(personaSet).sort(),
      models: Array.from(modelSet).sort(),
    },
  };
}

function csvCell(value: string | number | boolean | null | undefined): string {
  if (value === null || value === undefined) return '';
  const str = String(value);
  if (str.includes(',') || str.includes('"') || str.includes('\n')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function exportRunsToCsv(runs: RoutingRunRecord[]): string {
  const header = [
    'run_id',
    'project_tag',
    'timestamp',
    'model_id',
    'mode',
    'architecture',
    'route_tier',
    'selected_persona',
    'selected_skill_path',
    'telemetry_status',
    'input_tokens',
    'cached_tokens',
    'output_tokens',
    'thoughts_tokens',
    'total_tokens',
    'total_cost_usd',
    'reasoning_cost_usd',
    'reasoning_share_pct',
    'cached_savings_usd',
    'pre_flight_estimate',
    'latency_ms',
    'kill_switch_triggered',
    'kill_switch_reason',
  ].join(',');

  const rows = runs.map((r) =>
    [
      csvCell(r.run_id),
      csvCell(r.project_tag ?? 'unassigned'),
      csvCell(r.timestamp),
      csvCell(r.model_id ?? DEFAULT_PRICING_MODEL_ID),
      csvCell(r.mode),
      csvCell(r.architecture),
      csvCell(r.route_tier),
      csvCell(r.selected_persona),
      csvCell(r.selected_skill_path),
      csvCell(r.tokens.telemetry_status),
      csvCell(r.tokens.input),
      csvCell(r.tokens.cached),
      csvCell(r.tokens.output),
      csvCell(r.tokens.thoughts),
      csvCell(r.tokens.total),
      csvCell(r.tokens.cost_usd?.total_usd ?? r.tokens.estimated_cost_usd),
      csvCell(r.tokens.cost_usd?.reasoning_usd),
      csvCell(r.tokens.cost_usd?.reasoning_share_pct),
      csvCell(r.tokens.cost_usd?.cached_savings_usd),
      csvCell(r.tokens.pre_flight_estimate),
      csvCell(r.latency_ms),
      csvCell(r.kill_switch.triggered),
      csvCell(r.kill_switch.reason),
    ].join(','),
  );

  return [header, ...rows].join('\n');
}

export function exportSummaryToMarkdown(agg: DashboardAggregates): string {
  const header =
    '| Route Tier | Runs | Observed | Pending | Mean Tokens | Thoughts Tok | Total Cost (USD) | Reasoning Cost (USD) |\n|---|---:|---:|---:|---:|---:|---:|---:|';
  const rows = agg.byTier.map(
    (b) =>
      `| \`${b.key}\` | ${b.runCount} | ${b.observedRunCount} | ${b.pendingRunCount} | ${
        b.meanTokens !== null ? b.meanTokens.toLocaleString() : 'PENDING'
      } | ${b.observedRunCount > 0 ? b.thoughtsTokens.toLocaleString() : 'PENDING'} | ${
        b.observedRunCount > 0 ? `$${b.totalCostUsd.toFixed(4)}` : 'PENDING'
      } | ${
        b.observedRunCount > 0
          ? `$${b.reasoningCostUsd.toFixed(4)} (${b.reasoningSharePct}%)`
          : 'PENDING'
      } |`,
  );

  const note = agg.cacheAsymmetryDetected
    ? `\n\n> **Methodological Note:** Cache hit rates diverge by **${agg.cacheAsymmetryPct}%** (>15% threshold) across active arms; interpret raw uncached vs. cached totals separately.`
    : '';
  return `${header}\n${rows.join('\n')}${note}`;
}

export function exportSummaryToLatex(agg: DashboardAggregates): string {
  const note = agg.cacheAsymmetryDetected
    ? `% Note: Cache hit-rate asymmetry of ${agg.cacheAsymmetryPct}% (>15% threshold) detected across arms.`
    : '% Note: Cache asymmetry within <=15% threshold across active arms.';

  const lines = [
    note,
    '\\begin{table}[htbp]',
    '\\centering',
    '\\caption{Agent Routing Token, Reasoning, and Cost Summary Across Route Tiers}',
    '\\label{tab:routing_ablation}',
    '\\begin{tabular}{lrrrrrrr}',
    '\\toprule',
    'Route Tier & $n$ & Obs & Mean Tok & Thoughts Tok & Total USD & Reasoning USD & Reason \\% \\\\',
    '\\midrule',
    ...agg.byTier.map((b) => {
      const safeKey = b.key.replace(/_/g, '\\_');
      const meanStr = b.meanTokens !== null ? b.meanTokens.toLocaleString() : 'PENDING';
      const thoughtsStr = b.observedRunCount > 0 ? b.thoughtsTokens.toLocaleString() : 'PENDING';
      const totalUsdStr = b.observedRunCount > 0 ? `\\$${b.totalCostUsd.toFixed(4)}` : 'PENDING';
      const reasonUsdStr =
        b.observedRunCount > 0 ? `\\$${b.reasoningCostUsd.toFixed(4)}` : 'PENDING';
      const reasonPctStr = b.observedRunCount > 0 ? `${b.reasoningSharePct}\\%` : '—';
      return `${safeKey} & ${b.runCount} & ${b.observedRunCount} & ${meanStr} & ${thoughtsStr} & ${totalUsdStr} & ${reasonUsdStr} & ${reasonPctStr} \\\\`;
    }),
    '\\bottomrule',
    '\\end{tabular}',
    '\\end{table}',
  ];
  return lines.join('\n');
}
