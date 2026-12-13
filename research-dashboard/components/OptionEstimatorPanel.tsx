/**
 * [ARK COMPONENT: agentic-research-kit/research-dashboard/components/OptionEstimatorPanel.tsx]
 * Interactive Pre-Flight Decision Matrix demonstrating how `tokenEstimator.ts` compares
 * competing implementation options (Option A, Option B, Option C) before spending execution tokens.
 */

import React, { useMemo, useState } from 'react';
import {
  comparePlanOptions,
  type OutputComplexityBand,
  type PlanOptionInput,
} from '../../logger/tokenEstimator';

interface EditableOptionState {
  id: string;
  label: string;
  codeChars: number;
  markdownChars: number;
  skillCount: number;
  avgSkillWeight: number;
  outputComplexity: OutputComplexityBand;
  reasoningEnabled: boolean;
  reworkProbability: number;
}

const DEFAULT_OPTIONS: EditableOptionState[] = [
  {
    id: 'A',
    label: 'Option A · Minimal Patch',
    codeChars: 12500,
    markdownChars: 4200,
    skillCount: 2,
    avgSkillWeight: 680,
    outputComplexity: 'low',
    reasoningEnabled: false,
    reworkProbability: 0.35,
  },
  {
    id: 'B',
    label: 'Option B · Balanced Modular',
    codeChars: 16200,
    markdownChars: 5800,
    skillCount: 3,
    avgSkillWeight: 720,
    outputComplexity: 'medium',
    reasoningEnabled: false,
    reworkProbability: 0.08,
  },
  {
    id: 'C',
    label: 'Option C · Full Monolith Rewrite',
    codeChars: 28000,
    markdownChars: 9600,
    skillCount: 5,
    avgSkillWeight: 950,
    outputComplexity: 'high',
    reasoningEnabled: true,
    reworkProbability: 0.22,
  },
];

export const OptionEstimatorPanel: React.FC = () => {
  const [options, setOptions] = useState<EditableOptionState[]>(DEFAULT_OPTIONS);

  const comparisons = useMemo(() => {
    const inputs: PlanOptionInput[] = options.map((opt) => ({
      id: opt.id,
      label: opt.label,
      charCountsByProfile: {
        code: opt.codeChars,
        markdown: opt.markdownChars,
      },
      selectedSkillWeights: Array.from({ length: opt.skillCount }, () => opt.avgSkillWeight),
      outputComplexity: opt.outputComplexity,
      reasoningEnabled: opt.reasoningEnabled,
      reworkProbability: opt.reworkProbability,
    }));
    return comparePlanOptions(inputs);
  }, [options]);

  const updateOption = (id: string, patch: Partial<EditableOptionState>) => {
    setOptions((prev) => prev.map((o) => (o.id === id ? { ...o, ...patch } : o)));
  };

  return (
    <section className="rd-section" aria-labelledby="option-estimator-heading">
      <div className="rd-section-heading">
        <h2 id="option-estimator-heading" style={{ margin: 0, fontSize: 'inherit' }}>
          Pre-Flight Multi-Option Token Estimator (Options A / B / C)
        </h2>
        <span className="rd-badge rd-badge-primary">
          HEURISTIC + RISK-ADJUSTED BUDGETING
        </span>
      </div>

      <div className="rd-card">
        <p className="rd-kpi-sub" style={{ marginTop: 0, marginBottom: '14px' }}>
          Compares candidate plans before generation using content-calibrated divisors (code ÷ 3.2,
          markdown ÷ 3.8), +12% schema framing, candidate <code>SKILL.md</code> weights, and{' '}
          <code>P_rework × retry_tokens</code>.
        </p>

        <div className="rd-kpi-grid">
          {comparisons.map((cmp) => {
            const rawOpt = options.find((o) => o.id === cmp.id)!;
            return (
              <article
                key={cmp.id}
                className="rd-kpi-card"
                style={{
                  borderColor: cmp.recommended
                    ? 'var(--md-sys-color-success)'
                    : 'var(--md-sys-color-outline-variant)',
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: '8px',
                  }}
                >
                  <strong style={{ fontSize: '0.92rem' }}>{cmp.label}</strong>
                  {cmp.recommended ? (
                    <span className="rd-badge rd-badge-success">RECOMMENDED</span>
                  ) : (
                    <span className="rd-badge">OPTION {cmp.id}</span>
                  )}
                </div>

                <div className="rd-kpi-value telemetry-tabular" style={{ fontSize: '1.35rem' }}>
                  ~{cmp.estimate.expected.toLocaleString()} tok
                </div>
                <div className="rd-kpi-sub telemetry-tabular">
                  Range: {cmp.estimate.min.toLocaleString()}–{cmp.estimate.max.toLocaleString()} ·
                  Saves {cmp.tokens_saved_vs_max_option.toLocaleString()} vs max
                </div>

                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: '1fr 1fr',
                    gap: '8px',
                    marginTop: '8px',
                  }}
                >
                  <label className="rd-field">
                    <span>Complexity</span>
                    <select
                      className="rd-select"
                      value={rawOpt.outputComplexity}
                      onChange={(e) =>
                        updateOption(rawOpt.id, {
                          outputComplexity: e.target.value as OutputComplexityBand,
                        })
                      }
                    >
                      <option value="low">Low</option>
                      <option value="medium">Medium</option>
                      <option value="high">High</option>
                    </select>
                  </label>

                  <label className="rd-field">
                    <span>Rework Risk (%)</span>
                    <input
                      type="number"
                      min={0}
                      max={100}
                      step={5}
                      className="rd-input telemetry-tabular"
                      value={Math.round(rawOpt.reworkProbability * 100)}
                      onChange={(e) =>
                        updateOption(rawOpt.id, {
                          reworkProbability: Math.min(1, Math.max(0, Number(e.target.value) / 100)),
                        })
                      }
                    />
                  </label>

                  <label className="rd-field">
                    <span>Skills Loaded</span>
                    <input
                      type="number"
                      min={0}
                      max={10}
                      className="rd-input telemetry-tabular"
                      value={rawOpt.skillCount}
                      onChange={(e) =>
                        updateOption(rawOpt.id, {
                          skillCount: Math.max(0, Math.min(10, Number(e.target.value))),
                        })
                      }
                    />
                  </label>

                  <label
                    className="rd-field"
                    style={{
                      flexDirection: 'row',
                      alignItems: 'center',
                      gap: '6px',
                      paddingTop: '18px',
                    }}
                  >
                    <input
                      type="checkbox"
                      checked={rawOpt.reasoningEnabled}
                      onChange={(e) =>
                        updateOption(rawOpt.id, { reasoningEnabled: e.target.checked })
                      }
                    />
                    <span>Thoughts</span>
                  </label>
                </div>

                <p className="rd-kpi-sub" style={{ margin: '6px 0 0', fontSize: '0.78rem' }}>
                  {cmp.decision_rationale}
                </p>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
};
