/**
 * [ARK COMPONENT: agentic-research-kit/research-dashboard/components/CandidateMatrix.tsx]
 * Persona & SKILL.md candidate audit matrix applying empirical pruning rules:
 * surfaces match scores, selection rates, wasted evaluation token drag,
 * rejection reason frequencies, and live `skills-manifest.json` disk coverage.
 */

import React from 'react';
import type {
  CandidateAuditSummary,
  PruningAction,
  RejectionFrequency,
  SkillCoverageRow,
} from '../lib/parser';

interface CandidateMatrixProps {
  candidateAudit: CandidateAuditSummary[];
  rejectionReasons: RejectionFrequency[];
  skillCoverage?: SkillCoverageRow[];
}

function pruningBadgeClass(action: PruningAction): string {
  if (action === 'PRUNE_OR_GATE') return 'rd-badge rd-badge-error';
  if (action === 'COMPRESS_SPEC') return 'rd-badge rd-badge-warn';
  return 'rd-badge rd-badge-success';
}

function coverageBadgeClass(status: SkillCoverageRow['status']): string {
  if (status === 'EVALUATED') return 'rd-badge rd-badge-success';
  if (status === 'STALE_HASH') return 'rd-badge rd-badge-warn';
  return 'rd-badge';
}

export const CandidateMatrix: React.FC<CandidateMatrixProps> = ({
  candidateAudit,
  rejectionReasons,
  skillCoverage = [],
}) => {
  const evaluatedCatalogCount = skillCoverage.filter((s) => s.evaluatedRuns > 0).length;
  const staleCatalogCount = skillCoverage.filter((s) => s.status === 'STALE_HASH').length;

  return (
    <section className="rd-section" aria-labelledby="candidate-matrix-heading">
      <h2 id="candidate-matrix-heading" className="rd-section-heading">
        Persona &amp; SKILL.md Evaluation Matrix
        <span className="rd-badge telemetry-tabular">
          {candidateAudit.length} evaluated candidate{candidateAudit.length === 1 ? '' : 's'}
        </span>
      </h2>

      <div className="rd-two-col">
        {/* Left: Candidate Match Scores & Pruning Classification */}
        <div className="rd-card">
          <h3 className="rd-section-heading" style={{ fontSize: '0.95rem' }}>
            Candidate Match Scores &amp; Skill Token Drag
          </h3>

          {candidateAudit.length === 0 ? (
            <p className="rd-kpi-sub">No candidate evaluations recorded in this slice.</p>
          ) : (
            <div className="rd-table-wrap">
              <table className="rd-table">
                <thead>
                  <tr>
                    <th scope="col">Candidate</th>
                    <th scope="col">Kind</th>
                    <th scope="col">Mean Score</th>
                    <th scope="col">Selected</th>
                    <th scope="col">Wasted Drag</th>
                    <th scope="col">Audit</th>
                  </tr>
                </thead>
                <tbody>
                  {candidateAudit.slice(0, 16).map((item) => {
                    const pct = Math.round(item.meanMatchScore * 100);
                    return (
                      <tr key={`${item.kind}-${item.name}`} style={{ cursor: 'default' }}>
                        <td style={{ maxWidth: '240px', wordBreak: 'break-word' }}>
                          <span className="telemetry-tabular" style={{ fontSize: '0.78rem' }}>
                            {item.name}
                          </span>
                        </td>
                        <td>
                          <span className="rd-badge">{item.kind.toUpperCase()}</span>
                        </td>
                        <td style={{ minWidth: '110px' }}>
                          <div
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              gap: '8px',
                            }}
                          >
                            <div className="rd-bar-track" aria-hidden="true">
                              <div className="rd-bar-fill" style={{ width: `${pct}%` }} />
                            </div>
                            <span className="telemetry-tabular">{pct}%</span>
                          </div>
                        </td>
                        <td className="telemetry-tabular">
                          {item.selectedCount}/{item.evaluatedCount} ({item.selectionRatePct}%)
                        </td>
                        <td className="telemetry-tabular">
                          {item.tokenWeight !== null
                            ? `${item.wastedEvalTokens.toLocaleString()} tok`
                            : '—'}
                        </td>
                        <td>
                          <span className={pruningBadgeClass(item.pruningAction)}>
                            {item.pruningAction}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Right: Rejection Taxonomy */}
        <div className="rd-card">
          <h3 className="rd-section-heading" style={{ fontSize: '0.95rem' }}>
            Rejection Reason Frequency
          </h3>

          {rejectionReasons.length === 0 ? (
            <p className="rd-kpi-sub">No rejected candidates recorded in this slice.</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {rejectionReasons.slice(0, 10).map((entry) => {
                const maxCount = rejectionReasons[0]?.count ?? 1;
                const widthPct = Math.max(8, Math.round((entry.count / maxCount) * 100));
                return (
                  <div
                    key={entry.reason}
                    style={{
                      padding: '10px 12px',
                      borderRadius: 'var(--md-sys-shape-corner-small)',
                      background: 'var(--md-sys-color-surface-container-low)',
                      border: '1px solid var(--md-sys-color-outline-variant)',
                    }}
                  >
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        gap: '8px',
                        marginBottom: '6px',
                        fontSize: '0.82rem',
                      }}
                    >
                      <span>{entry.reason}</span>
                      <span className="rd-badge rd-badge-warn telemetry-tabular">
                        REJECTED ×{entry.count}
                      </span>
                    </div>
                    <div className="rd-bar-track" aria-hidden="true">
                      <div
                        className="rd-bar-fill"
                        style={{
                          width: `${widthPct}%`,
                          background: 'var(--md-sys-color-warning)',
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Live Skill Catalog Coverage & Drift Table */}
      {skillCoverage.length > 0 && (
        <div className="rd-card" style={{ marginTop: '16px' }}>
          <h3 className="rd-section-heading" style={{ fontSize: '0.95rem' }}>
            <span>Live Skill Catalog Coverage &amp; Version Drift</span>
            <span style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              <span className="rd-badge rd-badge-primary telemetry-tabular">
                {evaluatedCatalogCount}/{skillCoverage.length} SKILLS CAPTURED
              </span>
              {staleCatalogCount > 0 && (
                <span className="rd-badge rd-badge-warn telemetry-tabular">
                  {staleCatalogCount} UPDATED SINCE LAST TRACE
                </span>
              )}
            </span>
          </h3>
          <div className="rd-table-wrap">
            <table className="rd-table">
              <thead>
                <tr>
                  <th scope="col">Skill Path</th>
                  <th scope="col">Category</th>
                  <th scope="col">Disk Weight</th>
                  <th scope="col">SHA-256</th>
                  <th scope="col">Eval / Selected</th>
                  <th scope="col">Coverage</th>
                </tr>
              </thead>
              <tbody>
                {skillCoverage.map((row) => (
                  <tr key={row.skillPath} style={{ cursor: 'default' }}>
                    <td className="telemetry-tabular" style={{ fontSize: '0.78rem' }}>
                      {row.skillPath}
                    </td>
                    <td>
                      <span className="rd-badge">{row.category}</span>
                    </td>
                    <td className="telemetry-tabular">{row.tokenWeight.toLocaleString()} tok</td>
                    <td className="telemetry-tabular" style={{ fontSize: '0.76rem' }}>
                      {row.liveShaShort}
                    </td>
                    <td className="telemetry-tabular">
                      {row.evaluatedRuns} / {row.selectedRuns}
                    </td>
                    <td>
                      <span className={coverageBadgeClass(row.status)}>{row.status}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </section>
  );
};
