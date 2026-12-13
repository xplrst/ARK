/**
 * [ARK COMPONENT: agentic-research-kit/research-dashboard/components/TierArchChart.tsx]
 * Native inline <svg> + CSS stacked-bar comparison of Route Tiers and Routing Architectures.
 * Isolates Uncached Input, Cached Input, Visible Output, and Reasoning (`thoughts`) tokens
 * alongside itemized USD & reasoning-cost share per bucket (zero heavy chart libraries).
 */

import React from 'react';
import type { BucketSummary } from '../lib/parser';
import type { ResearchDashboardConfig } from '../config/dashboard.config';

interface TierArchChartProps {
  byTier: BucketSummary[];
  byArchitecture: BucketSummary[];
  config: ResearchDashboardConfig;
}

const SVG_WIDTH = 520;
const ROW_HEIGHT = 50;
const LABEL_WIDTH = 175;
const VALUE_WIDTH = 128;
const BAR_MAX_WIDTH = SVG_WIDTH - LABEL_WIDTH - VALUE_WIDTH - 12;

interface NativeBarListProps {
  title: string;
  descId: string;
  titleId: string;
  buckets: BucketSummary[];
  labelMap: Record<string, string>;
}

function formatCompactUsd(val: number): string {
  if (val === 0) return '$0.0000';
  if (val < 0.01) return `$${val.toFixed(5)}`;
  return `$${val.toFixed(4)}`;
}

const NativeStackedSvgChart: React.FC<NativeBarListProps> = ({
  title,
  descId,
  titleId,
  buckets,
  labelMap,
}) => {
  const hasObservedTokens = buckets.some((b) => b.observedRunCount > 0);
  const metricLabel = hasObservedTokens
    ? 'Stacked Anatomy (Input · Cached · Output · Thoughts)'
    : 'Run Volume (Pending Tokens)';

  const maxValue = Math.max(
    1,
    ...buckets.map((b) =>
      hasObservedTokens
        ? Math.max(
            b.totalTokens,
            b.uncachedInputTokens + b.cachedTokens + b.outputTokens + b.thoughtsTokens,
          )
        : b.runCount,
    ),
  );
  const svgHeight = Math.max(96, buckets.length * ROW_HEIGHT + 14);

  return (
    <div className="rd-card">
      <h3 className="rd-section-heading" style={{ fontSize: '0.95rem', marginBottom: '6px' }}>
        <span>{title}</span>
        <span className="rd-badge">{metricLabel}</span>
      </h3>

      {hasObservedTokens && (
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: '12px',
            marginBottom: '8px',
            fontSize: '0.75rem',
            color: 'var(--md-sys-color-on-surface-variant)',
          }}
          aria-label="Chart series legend"
        >
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
            <span
              aria-hidden="true"
              style={{
                width: '10px',
                height: '10px',
                borderRadius: '2px',
                background: 'var(--md-sys-color-primary)',
              }}
            />
            Uncached Input
          </span>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
            <span
              aria-hidden="true"
              style={{
                width: '10px',
                height: '10px',
                borderRadius: '2px',
                background: 'var(--md-sys-color-secondary)',
              }}
            />
            Cached Input
          </span>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
            <span
              aria-hidden="true"
              style={{
                width: '10px',
                height: '10px',
                borderRadius: '2px',
                background: 'var(--md-sys-color-tertiary)',
              }}
            />
            Output
          </span>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
            <span
              aria-hidden="true"
              style={{
                width: '10px',
                height: '10px',
                borderRadius: '2px',
                background: 'var(--md-sys-color-warning)',
              }}
            />
            Reasoning (Thoughts)
          </span>
        </div>
      )}

      {buckets.length === 0 ? (
        <p className="rd-kpi-sub">No runs match the current filter.</p>
      ) : (
        <div className="rd-chart-wrap">
          <svg
            className="rd-chart-svg"
            viewBox={`0 0 ${SVG_WIDTH} ${svgHeight}`}
            width={SVG_WIDTH}
            height={svgHeight}
            role="img"
            aria-labelledby={`${titleId} ${descId}`}
          >
            <title id={titleId}>{title}</title>
            <desc id={descId}>
              Stacked bar chart comparing {buckets.length} buckets by uncached input, cached input,
              output, and reasoning tokens, plus USD spend.
            </desc>

            {buckets.map((bucket, idx) => {
              const y = idx * ROW_HEIGHT + 8;
              const displayLabel = labelMap[bucket.key] ?? bucket.key;

              const segments = hasObservedTokens
                ? [
                    { val: bucket.uncachedInputTokens, fill: 'var(--md-sys-color-primary)' },
                    { val: bucket.cachedTokens, fill: 'var(--md-sys-color-secondary)' },
                    { val: bucket.outputTokens, fill: 'var(--md-sys-color-tertiary)' },
                    { val: bucket.thoughtsTokens, fill: 'var(--md-sys-color-warning)' },
                  ]
                : [{ val: bucket.runCount, fill: 'var(--md-sys-color-primary)' }];

              const topRightText = hasObservedTokens
                ? bucket.observedRunCount > 0
                  ? `${bucket.totalTokens.toLocaleString()} tok`
                  : `${bucket.runCount} pending`
                : `${bucket.runCount} run${bucket.runCount === 1 ? '' : 's'}`;

              const bottomRightText =
                hasObservedTokens && bucket.observedRunCount > 0
                  ? `${formatCompactUsd(bucket.totalCostUsd)} · ${bucket.reasoningSharePct}% reason`
                  : `${bucket.runCount} run${bucket.runCount === 1 ? '' : 's'}`;

              let cursorX = LABEL_WIDTH;

              return (
                <g key={bucket.key} transform={`translate(0, ${y})`}>
                  <text
                    x={0}
                    y={16}
                    fill="var(--md-sys-color-on-surface)"
                    fontSize="12"
                    fontWeight="500"
                  >
                    {displayLabel.length > 24 ? `${displayLabel.slice(0, 23)}…` : displayLabel}
                  </text>
                  <text
                    x={0}
                    y={32}
                    fill="var(--md-sys-color-on-surface-variant)"
                    fontSize="11"
                    className="telemetry-tabular"
                  >
                    {bucket.runCount} run{bucket.runCount === 1 ? '' : 's'}
                    {bucket.observedRunCount > 0 ? ` · ${bucket.cacheHitRatePct}% cache` : ''}
                  </text>

                  <rect
                    x={LABEL_WIDTH}
                    y={8}
                    width={BAR_MAX_WIDTH}
                    height={16}
                    rx={6}
                    fill="var(--md-sys-color-surface-container-highest)"
                  />

                  {segments.map((seg, sIdx) => {
                    if (seg.val <= 0) return null;
                    const segW = Math.max(
                      3,
                      Math.round((seg.val / maxValue) * BAR_MAX_WIDTH),
                    );
                    const clampedW = Math.min(segW, LABEL_WIDTH + BAR_MAX_WIDTH - cursorX);
                    if (clampedW <= 0) return null;
                    const xPos = cursorX;
                    cursorX += clampedW;
                    return (
                      <rect
                        key={sIdx}
                        x={xPos}
                        y={8}
                        width={clampedW}
                        height={16}
                        rx={sIdx === 0 ? 4 : 0}
                        fill={seg.fill}
                      />
                    );
                  })}

                  <text
                    x={SVG_WIDTH - 2}
                    y={17}
                    textAnchor="end"
                    fill="var(--md-sys-color-on-surface)"
                    fontSize="12"
                    className="telemetry-tabular"
                  >
                    {topRightText}
                  </text>
                  <text
                    x={SVG_WIDTH - 2}
                    y={33}
                    textAnchor="end"
                    fill="var(--md-sys-color-on-surface-variant)"
                    fontSize="10.5"
                    className="telemetry-tabular"
                  >
                    {bottomRightText}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
      )}
    </div>
  );
};

export const TierArchChart: React.FC<TierArchChartProps> = ({
  byTier,
  byArchitecture,
  config,
}) => {
  return (
    <section className="rd-section" aria-labelledby="tier-arch-heading">
      <h2 id="tier-arch-heading" className="rd-section-heading">
        Route Tiers &amp; Architecture Token / Cost Anatomy
      </h2>
      <div className="rd-two-col">
        <NativeStackedSvgChart
          title="By Route Tier"
          titleId="chart-tier-title"
          descId="chart-tier-desc"
          buckets={byTier}
          labelMap={config.tierLabels}
        />
        <NativeStackedSvgChart
          title="By Routing Architecture"
          titleId="chart-arch-title"
          descId="chart-arch-desc"
          buckets={byArchitecture}
          labelMap={config.architectureLabels}
        />
      </div>
    </section>
  );
};
