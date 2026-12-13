/**
 * [ARK COMPONENT: agentic-research-kit/research-dashboard/components/KpiStrip.tsx]
 * High-signal KPI strip for the active telemetry slice:
 * Total Runs, Observed Tokens, Total & Reasoning USD Spend, Mean Winning Score, and Kill-Switch Rate.
 */

import React from 'react';
import type { DashboardAggregates } from '../lib/parser';

interface KpiStripProps {
  aggregates: DashboardAggregates;
}

function formatUsd(val: number): string {
  if (val === 0) return '$0.0000';
  if (val < 0.01) return `$${val.toFixed(5)}`;
  return `$${val.toFixed(4)}`;
}

export const KpiStrip: React.FC<KpiStripProps> = ({ aggregates }) => {
  const {
    totalRuns,
    observedTokenRuns,
    pendingTokenRuns,
    totalTokens,
    totalThoughtsTokens,
    totalCostUsd,
    totalReasoningCostUsd,
    totalCachedSavingsUsd,
    reasoningCostSharePct,
    cacheAsymmetryDetected,
    cacheAsymmetryPct,
    meanTokens,
    meanWinningMatchScore,
    killSwitchTriggeredCount,
    killSwitchRatePct,
    meanEstimationErrorPct,
    facets,
  } = aggregates;

  const hasObservedTokens = observedTokenRuns > 0;

  return (
    <section className="rd-section" aria-labelledby="kpi-strip-heading">
      <h2 id="kpi-strip-heading" className="rd-section-heading">
        Telemetry Overview
        <span style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          {facets.projects.length > 1 && (
            <span className="rd-badge rd-badge-primary">
              MULTI_PROJECT · {facets.projects.length} repos
            </span>
          )}
          {pendingTokenRuns > 0 && (
            <span className="rd-badge rd-badge-warn">
              PENDING_TELEMETRY · {pendingTokenRuns} unmeasured run
              {pendingTokenRuns === 1 ? '' : 's'}
            </span>
          )}
          {cacheAsymmetryDetected && (
            <span className="rd-badge rd-badge-warn">
              CACHE_ASYMMETRY · Δ{cacheAsymmetryPct}% (&gt;15% confound)
            </span>
          )}
        </span>
      </h2>

      {/* [TOKEN: --md-sys-color-surface-container] KPI summary strip with tabular-nums */}
      <div className="rd-kpi-grid">
        <article className="rd-kpi-card">
          <span className="rd-kpi-label">Total Runs</span>
          <span className="rd-kpi-value telemetry-tabular">{totalRuns.toLocaleString()}</span>
          <span className="rd-kpi-sub telemetry-tabular">
            {observedTokenRuns} observed · {pendingTokenRuns} pending
          </span>
        </article>

        <article className="rd-kpi-card">
          <span className="rd-kpi-label">Total &amp; Mean Tokens</span>
          <span className="rd-kpi-value telemetry-tabular">
            {hasObservedTokens ? totalTokens.toLocaleString() : 'Pending'}
          </span>
          <span className="rd-kpi-sub telemetry-tabular">
            {meanTokens !== null
              ? `Mean ${meanTokens.toLocaleString()} tok/run${
                  meanEstimationErrorPct !== null ? ` · ±${meanEstimationErrorPct}% drift` : ''
                }`
              : 'Awaiting post-execution usageMetadata'}
          </span>
        </article>

        <article className="rd-kpi-card">
          <span className="rd-kpi-label">Spend &amp; Reasoning Cost</span>
          <span className="rd-kpi-value telemetry-tabular">
            {hasObservedTokens ? formatUsd(totalCostUsd) : 'Pending'}
          </span>
          <span className="rd-kpi-sub telemetry-tabular">
            {hasObservedTokens ? (
              <>
                Reasoning {formatUsd(totalReasoningCostUsd)} ({reasoningCostSharePct}% ·{' '}
                {totalThoughtsTokens.toLocaleString()} tok) · Saved {formatUsd(totalCachedSavingsUsd)}
              </>
            ) : (
              'Anchored on Gemini 2.5 Flash / Pro rates'
            )}
          </span>
        </article>

        <article className="rd-kpi-card">
          <span className="rd-kpi-label">Mean Winning Match Score</span>
          <span className="rd-kpi-value telemetry-tabular">
            {meanWinningMatchScore !== null ? `${(meanWinningMatchScore * 100).toFixed(1)}%` : '—'}
          </span>
          <span className="rd-kpi-sub telemetry-tabular">
            {aggregates.meanLatencyMs !== null
              ? `Mean latency ${aggregates.meanLatencyMs.toLocaleString()} ms`
              : 'Normalized 0.0–1.0 candidate confidence'}
          </span>
        </article>

        <article className="rd-kpi-card">
          <span className="rd-kpi-label">Kill-Switch Trigger Rate</span>
          <span className="rd-kpi-value telemetry-tabular">{killSwitchRatePct.toFixed(1)}%</span>
          <span className="rd-kpi-sub">
            {killSwitchTriggeredCount > 0 ? (
              <span className="rd-badge rd-badge-error">
                KILL_SWITCH · {killSwitchTriggeredCount} halted
              </span>
            ) : (
              <span className="rd-badge rd-badge-success">NOMINAL · 0 triggered</span>
            )}
          </span>
        </article>
      </div>
    </section>
  );
};
