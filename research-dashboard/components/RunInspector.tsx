/**
 * [ARK COMPONENT: agentic-research-kit/research-dashboard/components/RunInspector.tsx]
 * Filterable routing run table + accessible detail panel + CSV/Markdown/LaTeX exporters,
 * surfacing multi-project `project_tag` provenance, model IDs, itemized reasoning USD cost,
 * and pre-flight estimation drift.
 */

import React, { useMemo, useState } from 'react';
import type { RoutingRunRecord } from '../lib/schema';
import type { ResearchDashboardConfig } from '../config/dashboard.config';
import {
  type DashboardAggregates,
  exportRunsToCsv,
  exportSummaryToLatex,
  exportSummaryToMarkdown,
} from '../lib/parser';
import { computeCalibrationErrorPct } from '../../logger/tokenEstimator';
import { DEFAULT_PRICING_MODEL_ID } from '../../logger/pricing';

export interface RunInspectorFilters {
  project: string;
  tier: string;
  architecture: string;
  mode: string;
  persona: string;
  model: string;
  killSwitchOnly: boolean;
  query: string;
}

interface RunInspectorProps {
  runs: RoutingRunRecord[];
  aggregates: DashboardAggregates;
  config: ResearchDashboardConfig;
  filters: RunInspectorFilters;
  onFiltersChange: (next: RunInspectorFilters) => void;
}

function downloadTextFile(filename: string, content: string, mime: string) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

function formatUsd(val: number): string {
  if (val === 0) return '$0.0000';
  if (val < 0.01) return `$${val.toFixed(5)}`;
  return `$${val.toFixed(4)}`;
}

export const RunInspector: React.FC<RunInspectorProps> = ({
  runs,
  aggregates,
  config,
  filters,
  onFiltersChange,
}) => {
  const [selectedRunId, setSelectedRunId] = useState<string | null>(
    runs[0]?.run_id ?? null,
  );
  const [exportPreview, setExportPreview] = useState<{
    format: 'markdown' | 'latex';
    content: string;
  } | null>(null);

  const selectedRun = useMemo(
    () => runs.find((r) => r.run_id === selectedRunId) ?? runs[0] ?? null,
    [runs, selectedRunId],
  );

  const selectedDriftPct = selectedRun
    ? computeCalibrationErrorPct(selectedRun.tokens.pre_flight_estimate, selectedRun.tokens.total)
    : null;

  return (
    <section className="rd-section" aria-labelledby="run-inspector-heading">
      <div className="rd-section-heading">
        <h2 id="run-inspector-heading" style={{ margin: 0, fontSize: 'inherit' }}>
          Run Inspector &amp; Manuscript Exports
        </h2>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
          <button
            type="button"
            className="rd-btn"
            onClick={() =>
              downloadTextFile('routing_runs.csv', exportRunsToCsv(runs), 'text/csv;charset=utf-8')
            }
          >
            Export CSV
          </button>
          <button
            type="button"
            className="rd-btn"
            onClick={() =>
              setExportPreview((prev) =>
                prev?.format === 'markdown'
                  ? null
                  : { format: 'markdown', content: exportSummaryToMarkdown(aggregates) },
              )
            }
          >
            Markdown Table
          </button>
          <button
            type="button"
            className="rd-btn"
            onClick={() =>
              setExportPreview((prev) =>
                prev?.format === 'latex'
                  ? null
                  : { format: 'latex', content: exportSummaryToLatex(aggregates) },
              )
            }
          >
            LaTeX (booktabs)
          </button>
        </div>
      </div>

      {exportPreview && (
        <div className="rd-drawer" style={{ marginBottom: '16px', marginTop: 0 }}>
          <div className="rd-drawer-header">
            <strong>
              {exportPreview.format === 'latex'
                ? 'LaTeX Manuscript Table'
                : 'Markdown Summary Table'}
            </strong>
            <button
              type="button"
              className="rd-btn"
              onClick={() => setExportPreview(null)}
            >
              Close Preview
            </button>
          </div>
          <pre className="rd-pre">{exportPreview.content}</pre>
        </div>
      )}

      <div className="rd-card">
        {/* Multi-facet filters including multi-project selector */}
        <div className="rd-filters" role="search" aria-label="Filter routing runs">
          <label className="rd-field">
            <span>Search (Run, Project, Skill)</span>
            <input
              type="search"
              className="rd-input"
              placeholder="e.g. route_2, xplrst-design-md..."
              value={filters.query}
              onChange={(e) => onFiltersChange({ ...filters, query: e.target.value })}
            />
          </label>

          <label className="rd-field">
            <span>Project / Repo</span>
            <select
              className="rd-select"
              value={filters.project}
              onChange={(e) => onFiltersChange({ ...filters, project: e.target.value })}
            >
              <option value="ALL">All Projects ({aggregates.facets.projects.length})</option>
              {aggregates.facets.projects.map((p) => (
                <option key={p} value={p}>
                  {config.projectLabels[p] ?? p}
                </option>
              ))}
            </select>
          </label>

          <label className="rd-field">
            <span>Route Tier</span>
            <select
              className="rd-select"
              value={filters.tier}
              onChange={(e) => onFiltersChange({ ...filters, tier: e.target.value })}
            >
              <option value="ALL">All Tiers</option>
              {aggregates.facets.tiers.map((t) => (
                <option key={t} value={t}>
                  {config.tierLabels[t] ?? t}
                </option>
              ))}
            </select>
          </label>

          <label className="rd-field">
            <span>Architecture</span>
            <select
              className="rd-select"
              value={filters.architecture}
              onChange={(e) => onFiltersChange({ ...filters, architecture: e.target.value })}
            >
              <option value="ALL">All Architectures</option>
              {aggregates.facets.architectures.map((a) => (
                <option key={a} value={a}>
                  {config.architectureLabels[a] ?? a}
                </option>
              ))}
            </select>
          </label>

          <label className="rd-field">
            <span>Model</span>
            <select
              className="rd-select"
              value={filters.model}
              onChange={(e) => onFiltersChange({ ...filters, model: e.target.value })}
            >
              <option value="ALL">All Models</option>
              {aggregates.facets.models.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>
          </label>

          <label className="rd-field">
            <span>Mode</span>
            <select
              className="rd-select"
              value={filters.mode}
              onChange={(e) => onFiltersChange({ ...filters, mode: e.target.value })}
            >
              <option value="ALL">All Modes</option>
              {aggregates.facets.modes.map((m) => (
                <option key={m} value={m}>
                  {config.modeLabels[m] ?? m}
                </option>
              ))}
            </select>
          </label>

          <label className="rd-field">
            <span>Selected Persona</span>
            <select
              className="rd-select"
              value={filters.persona}
              onChange={(e) => onFiltersChange({ ...filters, persona: e.target.value })}
            >
              <option value="ALL">All Personas</option>
              {aggregates.facets.personas.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
          </label>

          <label
            className="rd-field"
            style={{
              justifyContent: 'flex-end',
              flexDirection: 'row',
              alignItems: 'center',
              gap: '8px',
              paddingTop: '18px',
            }}
          >
            <input
              type="checkbox"
              checked={filters.killSwitchOnly}
              onChange={(e) =>
                onFiltersChange({ ...filters, killSwitchOnly: e.target.checked })
              }
            />
            <span>Kill-Switch Only</span>
          </label>
        </div>

        {/* Run Table */}
        <div className="rd-table-wrap">
          <table className="rd-table">
            <thead>
              <tr>
                <th scope="col">Run ID</th>
                <th scope="col">Project · Tier · Arch · Model</th>
                <th scope="col">Selected Persona</th>
                <th scope="col">Tokens (Est / Obs)</th>
                <th scope="col">Cost (Total / Reason)</th>
                <th scope="col">Status</th>
                <th scope="col">Timestamp</th>
              </tr>
            </thead>
            <tbody>
              {runs.length === 0 ? (
                <tr>
                  <td
                    colSpan={7}
                    style={{ textAlign: 'center', color: 'var(--md-sys-color-on-surface-variant)' }}
                  >
                    No telemetry records match the active filters.
                  </td>
                </tr>
              ) : (
                runs.map((run) => {
                  const isSelected = selectedRun?.run_id === run.run_id;
                  const cost = run.tokens.cost_usd;
                  return (
                    <tr
                      key={run.run_id}
                      tabIndex={0}
                      aria-selected={isSelected}
                      onClick={() => setSelectedRunId(run.run_id)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          setSelectedRunId(run.run_id);
                        }
                      }}
                    >
                      <td className="telemetry-tabular">{run.run_id}</td>
                      <td>
                        {run.project_tag && (
                          <>
                            <span className="rd-badge rd-badge-primary">{run.project_tag}</span>{' '}
                          </>
                        )}
                        <span className="rd-badge">{run.route_tier}</span>{' '}
                        <span className="rd-badge">{run.architecture}</span>{' '}
                        <span className="rd-badge">{run.model_id ?? DEFAULT_PRICING_MODEL_ID}</span>
                      </td>
                      <td>{run.selected_persona}</td>
                      <td className="telemetry-tabular">
                        {run.tokens.pre_flight_estimate !== null &&
                        run.tokens.pre_flight_estimate !== undefined
                          ? `${run.tokens.pre_flight_estimate.toLocaleString()} est / `
                          : ''}
                        {run.tokens.total !== null
                          ? `${run.tokens.total.toLocaleString()} tok`
                          : 'PENDING'}
                      </td>
                      <td className="telemetry-tabular">
                        {cost
                          ? `${formatUsd(cost.total_usd)} / ${formatUsd(cost.reasoning_usd)}`
                          : 'PENDING'}
                      </td>
                      <td>
                        {run.kill_switch.triggered ? (
                          <span className="rd-badge rd-badge-error">KILL_SWITCH</span>
                        ) : run.tokens.telemetry_status === 'pending' ? (
                          <span className="rd-badge rd-badge-warn">PENDING_TELEMETRY</span>
                        ) : (
                          <span className="rd-badge rd-badge-success">OBSERVED</span>
                        )}
                      </td>
                      <td className="telemetry-tabular" style={{ fontSize: '0.78rem' }}>
                        {run.timestamp}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Accessible Detail Drawer */}
        {selectedRun && (
          <div className="rd-drawer" role="region" aria-label={`Details for ${selectedRun.run_id}`}>
            <div className="rd-drawer-header">
              <div>
                <strong className="telemetry-tabular">{selectedRun.run_id}</strong>
                <div className="rd-kpi-sub" style={{ marginTop: '4px' }}>
                  Project: <code>{selectedRun.project_tag ?? 'unassigned'}</code> · Model:{' '}
                  <code>{selectedRun.model_id ?? DEFAULT_PRICING_MODEL_ID}</code> · Mode:{' '}
                  <code>{selectedRun.mode}</code> · Skill:{' '}
                  <code>{selectedRun.selected_skill_path}</code>
                  {selectedRun.prompt_hash ? (
                    <>
                      {' '}
                      · SHA-256: <code>{selectedRun.prompt_hash.slice(0, 14)}…</code>
                    </>
                  ) : null}
                </div>
              </div>
              <div>
                {selectedRun.kill_switch.triggered ? (
                  <span className="rd-badge rd-badge-error">
                    KILL_SWITCH · {selectedRun.kill_switch.reason ?? 'Halted'}
                  </span>
                ) : (
                  <span className="rd-badge rd-badge-success">KILL_SWITCH READY (NOMINAL)</span>
                )}
              </div>
            </div>

            <div className="rd-kpi-grid" style={{ marginTop: '14px' }}>
              <div className="rd-kpi-card" style={{ padding: '12px 14px' }}>
                <span className="rd-kpi-label">Input / Output</span>
                <span className="telemetry-tabular">
                  {selectedRun.tokens.input !== null
                    ? selectedRun.tokens.input.toLocaleString()
                    : 'PENDING'}{' '}
                  /{' '}
                  {selectedRun.tokens.output !== null
                    ? selectedRun.tokens.output.toLocaleString()
                    : 'PENDING'}
                </span>
              </div>
              <div className="rd-kpi-card" style={{ padding: '12px 14px' }}>
                <span className="rd-kpi-label">Thoughts / Cached</span>
                <span className="telemetry-tabular">
                  {selectedRun.tokens.thoughts !== null
                    ? selectedRun.tokens.thoughts.toLocaleString()
                    : '—'}{' '}
                  /{' '}
                  {selectedRun.tokens.cached !== null
                    ? selectedRun.tokens.cached.toLocaleString()
                    : '—'}
                </span>
              </div>
              <div className="rd-kpi-card" style={{ padding: '12px 14px' }}>
                <span className="rd-kpi-label">Cost &amp; Reasoning Share</span>
                <span className="telemetry-tabular">
                  {selectedRun.tokens.cost_usd
                    ? `${formatUsd(selectedRun.tokens.cost_usd.total_usd)} (Reason ${formatUsd(
                        selectedRun.tokens.cost_usd.reasoning_usd,
                      )} · ${selectedRun.tokens.cost_usd.reasoning_share_pct}%)`
                    : 'PENDING'}
                </span>
              </div>
              <div className="rd-kpi-card" style={{ padding: '12px 14px' }}>
                <span className="rd-kpi-label">Pre-Flight Calibration Drift</span>
                <span className="telemetry-tabular">
                  {selectedRun.tokens.pre_flight_estimate !== null &&
                  selectedRun.tokens.pre_flight_estimate !== undefined
                    ? `${selectedRun.tokens.pre_flight_estimate.toLocaleString()} est`
                    : 'No pre-flight'}{' '}
                  →{' '}
                  {selectedRun.tokens.total !== null
                    ? `${selectedRun.tokens.total.toLocaleString()} obs${
                        selectedDriftPct !== null
                          ? ` (${selectedDriftPct >= 0 ? '+' : ''}${selectedDriftPct}%)`
                          : ''
                      }`
                    : 'PENDING'}
                </span>
              </div>
            </div>

            <h4 style={{ margin: '16px 0 8px', fontSize: '0.9rem' }}>
              Evaluated Candidates ({selectedRun.candidates_evaluated.length})
            </h4>
            <div className="rd-table-wrap">
              <table className="rd-table">
                <thead>
                  <tr>
                    <th scope="col">Kind</th>
                    <th scope="col">Candidate</th>
                    <th scope="col">Match Score</th>
                    <th scope="col">Decision</th>
                    <th scope="col">Rejection Reason</th>
                  </tr>
                </thead>
                <tbody>
                  {selectedRun.candidates_evaluated.map((c) => (
                    <tr key={`${c.kind}-${c.name}`} style={{ cursor: 'default' }}>
                      <td>
                        <span className="rd-badge">{c.kind.toUpperCase()}</span>
                      </td>
                      <td className="telemetry-tabular" style={{ fontSize: '0.78rem' }}>
                        {c.name}
                      </td>
                      <td className="telemetry-tabular">{(c.match_score * 100).toFixed(1)}%</td>
                      <td>
                        {c.selected ? (
                          <span className="rd-badge rd-badge-success">SELECTED</span>
                        ) : (
                          <span className="rd-badge rd-badge-warn">REJECTED</span>
                        )}
                      </td>
                      <td style={{ color: 'var(--md-sys-color-on-surface-variant)' }}>
                        {c.rejection_reason ?? '—'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
