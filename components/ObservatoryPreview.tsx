import React, { useMemo, useState } from 'react';
import {
  comparePlanOptions,
  type OutputComplexityBand,
  type PlanOptionInput,
} from '../logger/tokenEstimator';

type PreviewTabId = 'kpi' | 'chart' | 'pruning' | 'estimator' | 'inspector';

interface TabMeta {
  id: PreviewTabId;
  label: string;
  componentName: string;
  summary: string;
}

const PREVIEW_TABS: TabMeta[] = [
  {
    id: 'kpi',
    label: 'KPI & Confound Guard',
    componentName: 'KpiStrip.tsx',
    summary:
      'Surfaces observed USD spend, routing overhead, extended reasoning share, and automatic > 15% prefix-cache asymmetry warnings.',
  },
  {
    id: 'chart',
    label: 'Tier × Architecture',
    componentName: 'TierArchChart.tsx',
    summary:
      'Inline SVG comparison across route tiers (route_1 to route_3) and prompt formats (markdown, skill_md, xml) with zero external charting dependencies.',
  },
  {
    id: 'pruning',
    label: 'Skill Pruning Audit',
    componentName: 'CandidateMatrix.tsx',
    summary:
      'Measures selection efficiency and wasted evaluation drag across every SKILL.md candidate, triggering PRUNE_OR_GATE or COMPRESS_SPEC actions.',
  },
  {
    id: 'estimator',
    label: 'Option A/B/C Estimator',
    componentName: 'OptionEstimatorPanel.tsx',
    summary:
      'Live pre-flight decision engine powered by tokenEstimator.ts that penalizes fragile minimal patches carrying high compile/lint rework risk.',
  },
  {
    id: 'inspector',
    label: 'Inspector & Exports',
    componentName: 'RunInspector.tsx',
    summary:
      'Filterable per-turn trace inspector displaying candidate rejection reasons alongside 1-click CSV, Markdown, and LaTeX booktabs exports.',
  },
];

interface SkillAuditRow {
  skillId: string;
  path: string;
  tokenWeight: number;
  evalRuns: number;
  selectedRuns: number;
  selectionRatePct: number;
  wastedTokens: number;
  action: 'RETAIN' | 'COMPRESS_SPEC' | 'PRUNE_OR_GATE';
}

const REAL_SKILL_AUDIT_ROWS: SkillAuditRow[] = [
  {
    skillId: 'research-dashboard',
    path: 'skills/ark/research-dashboard/SKILL.md',
    tokenWeight: 2656,
    evalRuns: 10,
    selectedRuns: 4,
    selectionRatePct: 40.0,
    wastedTokens: 15936,
    action: 'COMPRESS_SPEC',
  },
  {
    skillId: 'telemetry-portability',
    path: 'skills/ark/telemetry-portability/SKILL.md',
    tokenWeight: 2244,
    evalRuns: 10,
    selectedRuns: 5,
    selectionRatePct: 50.0,
    wastedTokens: 11220,
    action: 'COMPRESS_SPEC',
  },
  {
    skillId: 'nextjs-dev-preview-origins',
    path: 'skills/landing-page/nextjs-dev-preview-origins/SKILL.md',
    tokenWeight: 747,
    evalRuns: 8,
    selectedRuns: 3,
    selectionRatePct: 37.5,
    wastedTokens: 3735,
    action: 'RETAIN',
  },
  {
    skillId: 'zero-error-nextjs-firebase-build',
    path: 'skills/landing-page/zero-error-nextjs-firebase-build/SKILL.md',
    tokenWeight: 393,
    evalRuns: 12,
    selectedRuns: 9,
    selectionRatePct: 75.0,
    wastedTokens: 1179,
    action: 'RETAIN',
  },
  {
    skillId: 'career-coach-narrative-framing',
    path: 'skills/landing-page/career-coach-narrative-framing/SKILL.md',
    tokenWeight: 1080,
    evalRuns: 11,
    selectedRuns: 1,
    selectionRatePct: 9.1,
    wastedTokens: 10800,
    action: 'PRUNE_OR_GATE',
  },
];

interface TierBarRow {
  label: string;
  sublabel: string;
  uncachedInput: number;
  cachedInput: number;
  output: number;
  thoughts: number;
  costUsd: number;
}

const TIER_CHART_ROWS: TierBarRow[] = [
  {
    label: 'Route 1 · Fast Static',
    sublabel: '1 Persona · 1 Lean Skill',
    uncachedInput: 1840,
    cachedInput: 620,
    output: 760,
    thoughts: 0,
    costUsd: 0.00247,
  },
  {
    label: 'Route 2 · Balanced Multi-Skill',
    sublabel: '2 Personas · 2–3 Skills',
    uncachedInput: 2920,
    cachedInput: 1200,
    output: 1480,
    thoughts: 380,
    costUsd: 0.00556,
  },
  {
    label: 'Route 3 · Full Deep Audit',
    sublabel: 'Multi-Persona · Extended Reasoning',
    uncachedInput: 5840,
    cachedInput: 1400,
    output: 2680,
    thoughts: 1850,
    costUsd: 0.01312,
  },
];

const LATEX_EXPORT_PREVIEW = `% Note: Cache-hit spread = 18.4% (> 15% threshold); interpret uncached vs. cached arms cautiously.
\\begin{tabular}{lrrrrr}
\\toprule
Routing Arm & Runs & Mean Tokens & Reasoning Share & Cache Hit & Observed USD \\\\
\\midrule
Route 1 (Fast Static) & 4 & 3,220 & 0.0\\% & 25.2\\% & \\$0.0025 \\\\
Route 2 (Balanced)    & 11 & 5,980 & 17.1\\% & 29.1\\% & \\$0.0056 \\\\
Route 3 (Deep Audit)  & 4 & 11,770 & 35.2\\% & 19.3\\% & \\$0.0131 \\\\
\\bottomrule
\\end{tabular}`;

export const ObservatoryPreview: React.FC<{ onLaunchObservatory: () => void }> = ({
  onLaunchObservatory,
}) => {
  const [activeTab, setActiveTab] = useState<PreviewTabId>('kpi');

  const [optionARework, setOptionARework] = useState<number>(0.35);
  const [optionBRework, setOptionBRework] = useState<number>(0.08);
  const [optionCReasoning, setOptionCReasoning] = useState<boolean>(true);
  const [exportFormat, setExportFormat] = useState<'latex' | 'markdown' | 'csv'>('latex');

  const estimatorComparison = useMemo(() => {
    const options: PlanOptionInput[] = [
      {
        id: 'A',
        label: 'Option A · Minimal Patch',
        charCountsByProfile: { code: 12500, markdown: 4200 },
        selectedSkillWeights: [680, 680],
        outputComplexity: 'low' as OutputComplexityBand,
        reasoningEnabled: false,
        reworkProbability: optionARework,
      },
      {
        id: 'B',
        label: 'Option B · Balanced Modular',
        charCountsByProfile: { code: 16200, markdown: 5800 },
        selectedSkillWeights: [720, 720, 720],
        outputComplexity: 'medium' as OutputComplexityBand,
        reasoningEnabled: false,
        reworkProbability: optionBRework,
      },
      {
        id: 'C',
        label: 'Option C · Deep Monolith Audit',
        charCountsByProfile: { code: 28000, markdown: 9600 },
        selectedSkillWeights: [950, 950, 950, 950, 950],
        outputComplexity: 'high' as OutputComplexityBand,
        reasoningEnabled: optionCReasoning,
        reworkProbability: 0.22,
      },
    ];
    return comparePlanOptions(options);
  }, [optionARework, optionBRework, optionCReasoning]);

  const activeMeta = PREVIEW_TABS.find((t) => t.id === activeTab) ?? PREVIEW_TABS[0];

  const exportSnippet = useMemo(() => {
    if (exportFormat === 'markdown') {
      return `| Routing Arm | Runs | Mean Tokens | Reasoning Share | Cache Hit | Observed USD |
| --- | ---: | ---: | ---: | ---: | ---: |
| Route 1 · Fast Static | 4 | 3,220 | 0.0% | 25.2% | $0.0025 |
| Route 2 · Balanced Multi-Skill | 11 | 5,980 | 17.1% | 29.1% | $0.0056 |
| Route 3 · Full Deep Audit | 4 | 11,770 | 35.2% | 19.3% | $0.0131 |`;
    }
    if (exportFormat === 'csv') {
      return `routing_arm,runs,mean_tokens,reasoning_share_pct,cache_hit_pct,observed_usd
route_1,4,3220,0.0,25.2,0.002470
route_2,11,5980,17.1,29.1,0.005560
route_3,4,11770,35.2,19.3,0.013120`;
    }
    return LATEX_EXPORT_PREVIEW;
  }, [exportFormat]);

  return (
    <section
      id="observatory"
      aria-labelledby="observatory-heading"
      className="border-t border-[var(--md-sys-color-outline-variant)] py-20 lg:py-28"
    >
      <div className="mx-auto max-w-[1200px] px-6">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <p className="text-xs font-medium tracking-wide text-[#9AA0A6]">
              Inside the Observatory · Five Purpose-Built Telemetry Views
            </p>
            <h2
              id="observatory-heading"
              className="mt-3 text-3xl font-semibold tracking-tight text-[#F1F3F4] [text-wrap:balance] sm:text-4xl"
            >
              Inspect what every routing decision actually costs.
            </h2>
            <p className="mt-4 text-base leading-relaxed text-[#B8BCC2]">
              Compiled as a standalone Material Design 3 dark workbench with native SVG visualizations
              and tabular numeric alignment. Explore each view below before opening the full
              observatory.
            </p>
          </div>
          {/* [TOKEN: --md-sys-color-primary / --md-sys-color-on-primary] Observatory launch trigger */}
          <button
            type="button"
            onClick={onLaunchObservatory}
            className="inline-flex items-center justify-center rounded-lg bg-[var(--md-sys-color-primary)] px-5 py-2.5 text-sm font-semibold text-[var(--md-sys-color-on-primary)] transition-colors duration-150 hover:bg-[#C2D8FC] whitespace-nowrap shrink-0 cursor-pointer"
          >
            Launch Live Observatory
          </button>
        </div>

        {/* Interactive Panel Switcher */}
        <div
          role="tablist"
          aria-label="Observatory module views"
          className="mt-10 flex flex-wrap gap-2 border-b border-[#23252A] pb-4"
        >
          {PREVIEW_TABS.map((tab) => {
            const isActive = tab.id === activeTab;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveTab(tab.id)}
                className={`rounded-md px-3.5 py-2 text-xs font-medium transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                  isActive
                    ? 'bg-[#282A2C] text-[#F1F3F4] border border-[#3C4043]'
                    : 'bg-transparent text-[#9AA0A6] border border-transparent hover:text-[#E8EAED] hover:bg-[#16171A]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* [TOKEN: --md-sys-color-surface / --md-sys-color-outline-variant] Active Panel Surface */}
        <div
          role="tabpanel"
          aria-label={activeMeta.label}
          className="mt-8 rounded-xl border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface)] p-6 sm:p-8"
        >
          <div className="flex flex-col gap-2 border-b border-[#23252A] pb-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="font-mono text-xs text-[#A8C7FA]">{activeMeta.componentName}</p>
              <p className="mt-1 text-sm text-[#C4C7C5] max-w-2xl">{activeMeta.summary}</p>
            </div>
            <p className="text-xs text-[#9AA0A6] tabular-nums shrink-0">
              Schema v1.0 · M3 Dark Tokens
            </p>
          </div>

          {activeTab === 'kpi' && (
            <div className="mt-6 space-y-6">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <div className="rounded-lg border border-[#282A2C] bg-[#1B1B1D] p-5">
                  <p className="text-xs text-[#9AA0A6]">Observed Spend</p>
                  <p className="mt-2 font-mono text-2xl font-semibold text-[#F1F3F4] tabular-nums">
                    $0.02115
                  </p>
                  <p className="mt-1.5 text-xs text-[#9AA0A6] tabular-nums">
                    Anchor: gemini-2.5-flash · $0.0041 saved via cache
                  </p>
                </div>
                <div className="rounded-lg border border-[#282A2C] bg-[#1B1B1D] p-5">
                  <p className="text-xs text-[#9AA0A6]">Routing Overhead</p>
                  <p className="mt-2 font-mono text-2xl font-semibold text-[#A8C7FA] tabular-nums">
                    8.4%
                  </p>
                  <p className="mt-1.5 text-xs text-[#9AA0A6] tabular-nums">
                    Phase r / T_grand across observed turns
                  </p>
                </div>
                <div className="rounded-lg border border-[#282A2C] bg-[#1B1B1D] p-5">
                  <p className="text-xs text-[#9AA0A6]">Extended Reasoning Share</p>
                  <p className="mt-2 font-mono text-2xl font-semibold text-[#7FCFFF] tabular-nums">
                    24.6%
                  </p>
                  <p className="mt-1.5 text-xs text-[#9AA0A6] tabular-nums">
                    Isolated thoughtsTokenCount at output rate
                  </p>
                </div>
                <div className="rounded-lg border border-[#282A2C] bg-[#1B1B1D] p-5">
                  <p className="text-xs text-[#9AA0A6]">Telemetry Integrity</p>
                  <p className="mt-2 font-mono text-2xl font-semibold text-[#6DD58C] tabular-nums">
                    19 / 19
                  </p>
                  <p className="mt-1.5 text-xs text-[#9AA0A6] tabular-nums">
                    [PENDING_RUN] enforced on uninstrumented turns
                  </p>
                </div>
              </div>

              <div className="rounded-lg border border-[#FDD663]/35 bg-[#423308]/35 px-4 py-3 text-xs text-[#FDD663]">
                <span className="font-semibold">CACHE_ASYMMETRY_DETECTED:</span> Whenever active
                tier or format arms diverge by more than 15 percentage points in prefix-cache hit
                rate, ARK displays an explicit confound banner and appends a footnote to Markdown
                and LaTeX manuscript exports.
              </div>
            </div>
          )}

          {activeTab === 'chart' && (
            <div className="mt-6 space-y-6">
              <div className="flex flex-wrap items-center gap-6 text-xs text-[#C4C7C5]">
                <span className="inline-flex items-center gap-2">
                  <span className="inline-block h-2.5 w-2.5 rounded-xs bg-[#A8C7FA]" />
                  Uncached Input
                </span>
                <span className="inline-flex items-center gap-2">
                  <span className="inline-block h-2.5 w-2.5 rounded-xs bg-[#6DD58C]" />
                  Prefix Cached
                </span>
                <span className="inline-flex items-center gap-2">
                  <span className="inline-block h-2.5 w-2.5 rounded-xs bg-[#7FCFFF]" />
                  Visible Output
                </span>
                <span className="inline-flex items-center gap-2">
                  <span className="inline-block h-2.5 w-2.5 rounded-xs bg-[#FDD663]" />
                  Reasoning (thoughts)
                </span>
              </div>

              <div className="overflow-x-auto">
                <svg
                  viewBox="0 0 760 220"
                  className="w-full min-w-[540px] h-auto"
                  role="img"
                  aria-labelledby="tier-chart-svg-title tier-chart-svg-desc"
                >
                  <title id="tier-chart-svg-title">
                    Token breakdown across Route 1, Route 2, and Route 3 tiers
                  </title>
                  <desc id="tier-chart-svg-desc">
                    Stacked horizontal comparison of uncached input, cached input, visible output,
                    and extended reasoning tokens for three routing tiers.
                  </desc>
                  {TIER_CHART_ROWS.map((row, idx) => {
                    const y = 18 + idx * 66;
                    const maxTokens = 12000;
                    const scale = 420 / maxTokens;
                    const wUncached = Math.round(row.uncachedInput * scale);
                    const wCached = Math.round(row.cachedInput * scale);
                    const wOutput = Math.round(row.output * scale);
                    const wThoughts = Math.round(row.thoughts * scale);
                    const total = row.uncachedInput + row.cachedInput + row.output + row.thoughts;
                    const xStart = 215;

                    return (
                      <g key={row.label} transform={`translate(0, ${y})`}>
                        <text
                          x="0"
                          y="16"
                          fill="#E3E3E3"
                          fontSize="13"
                          fontWeight="600"
                          fontFamily="DM Sans, sans-serif"
                        >
                          {row.label}
                        </text>
                        <text
                          x="0"
                          y="34"
                          fill="#9AA0A6"
                          fontSize="11"
                          fontFamily="DM Sans, sans-serif"
                        >
                          {row.sublabel}
                        </text>
                        <rect
                          x={xStart}
                          y="6"
                          width="420"
                          height="24"
                          rx="4"
                          fill="#1B1B1D"
                          stroke="#282A2C"
                        />
                        <rect x={xStart} y="6" width={wUncached} height="24" rx="2" fill="#A8C7FA" />
                        <rect
                          x={xStart + wUncached}
                          y="6"
                          width={wCached}
                          height="24"
                          fill="#6DD58C"
                        />
                        <rect
                          x={xStart + wUncached + wCached}
                          y="6"
                          width={wOutput}
                          height="24"
                          fill="#7FCFFF"
                        />
                        <rect
                          x={xStart + wUncached + wCached + wOutput}
                          y="6"
                          width={wThoughts}
                          height="24"
                          rx="2"
                          fill="#FDD663"
                        />
                        <text
                          x={xStart + 432}
                          y="22"
                          fill="#E3E3E3"
                          fontSize="12"
                          fontFamily="JetBrains Mono, monospace"
                        >
                          {total.toLocaleString()} tok · ${row.costUsd.toFixed(4)}
                        </text>
                      </g>
                    );
                  })}
                </svg>
              </div>
            </div>
          )}

          {activeTab === 'pruning' && (
            <div className="mt-6 overflow-x-auto">
              <table className="w-full min-w-[640px] border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-[#282A2C] text-[#9AA0A6]">
                    <th className="py-2.5 pr-4 font-medium">SKILL.md Spec</th>
                    <th className="py-2.5 px-3 text-right font-medium">Disk Weight</th>
                    <th className="py-2.5 px-3 text-right font-medium">Eval / Sel</th>
                    <th className="py-2.5 px-3 text-right font-medium">Selection Rate</th>
                    <th className="py-2.5 px-3 text-right font-medium">Wasted Drag</th>
                    <th className="py-2.5 pl-3 text-right font-medium">Deterministic Rule</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#23252A]">
                  {REAL_SKILL_AUDIT_ROWS.map((row) => (
                    <tr key={row.skillId} className="hover:bg-[#1B1B1D]/70 transition-colors">
                      <td className="py-3 pr-4">
                        <div className="font-medium text-[#E8EAED]">{row.skillId}</div>
                        <div className="font-mono text-[11px] text-[#9AA0A6]">{row.path}</div>
                      </td>
                      <td className="py-3 px-3 text-right font-mono text-[#C4C7C5] tabular-nums">
                        {row.tokenWeight.toLocaleString()} tok
                      </td>
                      <td className="py-3 px-3 text-right font-mono text-[#C4C7C5] tabular-nums">
                        {row.selectedRuns} / {row.evalRuns}
                      </td>
                      <td className="py-3 px-3 text-right font-mono text-[#E8EAED] tabular-nums">
                        {row.selectionRatePct.toFixed(1)}%
                      </td>
                      <td className="py-3 px-3 text-right font-mono text-[#C4C7C5] tabular-nums">
                        {row.wastedTokens.toLocaleString()} tok
                      </td>
                      <td
                        className={`py-3 pl-3 text-right font-mono font-medium tabular-nums ${
                          row.action === 'PRUNE_OR_GATE'
                            ? 'text-[#F2B8B5]'
                            : row.action === 'COMPRESS_SPEC'
                              ? 'text-[#FDD663]'
                              : 'text-[#6DD58C]'
                        }`}
                      >
                        {row.action}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {activeTab === 'estimator' && (
            <div className="mt-6 space-y-6">
              <div className="grid grid-cols-1 gap-4 rounded-lg border border-[#282A2C] bg-[#1B1B1D] p-4 sm:grid-cols-3">
                <label className="block text-xs text-[#C4C7C5]">
                  <span className="flex justify-between">
                    <span>Option A Rework Risk</span>
                    <span className="font-mono tabular-nums text-[#F1F3F4]">
                      {Math.round(optionARework * 100)}%
                    </span>
                  </span>
                  <input
                    type="range"
                    min="0"
                    max="0.7"
                    step="0.05"
                    value={optionARework}
                    onChange={(e) => setOptionARework(Number(e.target.value))}
                    className="mt-2 w-full accent-[#A8C7FA] cursor-pointer"
                  />
                </label>

                <label className="block text-xs text-[#C4C7C5]">
                  <span className="flex justify-between">
                    <span>Option B Rework Risk</span>
                    <span className="font-mono tabular-nums text-[#F1F3F4]">
                      {Math.round(optionBRework * 100)}%
                    </span>
                  </span>
                  <input
                    type="range"
                    min="0"
                    max="0.5"
                    step="0.02"
                    value={optionBRework}
                    onChange={(e) => setOptionBRework(Number(e.target.value))}
                    className="mt-2 w-full accent-[#6DD58C] cursor-pointer"
                  />
                </label>

                <div className="flex items-center justify-between sm:justify-end gap-3">
                  <span className="text-xs text-[#C4C7C5]">Option C Extended Reasoning</span>
                  <button
                    type="button"
                    onClick={() => setOptionCReasoning((prev) => !prev)}
                    aria-pressed={optionCReasoning}
                    className={`rounded-md border px-3 py-1.5 text-xs font-mono transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      optionCReasoning
                        ? 'border-[#A8C7FA] bg-[#0842A0]/50 text-[#A8C7FA]'
                        : 'border-[#444746] bg-transparent text-[#9AA0A6]'
                    }`}
                  >
                    {optionCReasoning ? 'Enabled (1.45x)' : 'Disabled (1.00x)'}
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
                {estimatorComparison.map((opt) => (
                  <div
                    key={opt.id}
                    className={`rounded-lg border p-5 transition-colors ${
                      opt.recommended
                        ? 'border-[#6DD58C]/70 bg-[#0F3D21]/20'
                        : 'border-[#282A2C] bg-[#1B1B1D]'
                    }`}
                  >
                    <div className="flex items-baseline justify-between gap-2">
                      <h3 className="text-sm font-semibold text-[#F1F3F4]">{opt.label}</h3>
                      <span
                        className={`font-mono text-[11px] font-semibold ${
                          opt.recommended ? 'text-[#6DD58C]' : 'text-[#9AA0A6]'
                        }`}
                      >
                        {opt.recommended ? 'RECOMMENDED' : 'COMPARE'}
                      </span>
                    </div>
                    <p className="mt-3 font-mono text-2xl font-semibold text-[#F1F3F4] tabular-nums">
                      {opt.estimate.expected.toLocaleString()}{' '}
                      <span className="text-xs font-normal text-[#9AA0A6]">exp. tok</span>
                    </p>
                    <dl className="mt-4 space-y-1.5 border-t border-[#282A2C] pt-3 text-xs tabular-nums">
                      <div className="flex justify-between text-[#C4C7C5]">
                        <dt>Context + Skills (+12% frame)</dt>
                        <dd className="font-mono">
                          {(
                            opt.estimate.breakdown.context_input +
                            opt.estimate.breakdown.skill_weights +
                            opt.estimate.breakdown.framing_overhead
                          ).toLocaleString()}
                        </dd>
                      </div>
                      <div className="flex justify-between text-[#C4C7C5]">
                        <dt>Expected Output</dt>
                        <dd className="font-mono">
                          {opt.estimate.breakdown.expected_output.toLocaleString()}
                        </dd>
                      </div>
                      <div className="flex justify-between text-[#FDD663]">
                        <dt>Rework Risk Buffer</dt>
                        <dd className="font-mono">
                          +{opt.estimate.breakdown.rework_risk_buffer.toLocaleString()}
                        </dd>
                      </div>
                    </dl>
                    <p className="mt-3 text-xs leading-relaxed text-[#9AA0A6]">
                      {opt.decision_rationale}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'inspector' && (
            <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
              <div className="rounded-lg border border-[#282A2C] bg-[#1B1B1D] p-5">
                <p className="text-xs font-medium text-[#9AA0A6]">
                  Selected Trace · trace_20261213_ark_portable_kit_19
                </p>
                <dl className="mt-4 space-y-2.5 text-xs">
                  <div className="flex justify-between gap-4 border-b border-[#23252A] pb-2">
                    <dt className="text-[#9AA0A6]">project_tag / cohort</dt>
                    <dd className="font-mono text-[#E8EAED]">
                      personal-site · routing_ablation_v1
                    </dd>
                  </div>
                  <div className="flex justify-between gap-4 border-b border-[#23252A] pb-2">
                    <dt className="text-[#9AA0A6]">route_tier / architecture</dt>
                    <dd className="font-mono text-[#A8C7FA]">route_3 · skill_md</dd>
                  </div>
                  <div className="flex justify-between gap-4 border-b border-[#23252A] pb-2">
                    <dt className="text-[#9AA0A6]">prompt_hash (SHA-256)</dt>
                    <dd className="font-mono text-[#C4C7C5]">04d2609eb9aa...92a0d3ecd</dd>
                  </div>
                  <div className="flex justify-between gap-4 border-b border-[#23252A] pb-2">
                    <dt className="text-[#9AA0A6]">telemetry_status</dt>
                    <dd className="font-mono text-[#FDD663]">pending (pre_flight: 6,693 tok)</dd>
                  </div>
                  <div className="pt-1">
                    <dt className="text-[#9AA0A6]">Rejected candidate rationale</dt>
                    <dd className="mt-1 text-[#C4C7C5]">
                      <span className="font-mono text-[#F2B8B5]">spark-quota-guard</span> —
                      Static export and standalone bundle with zero server runtime
                    </dd>
                  </div>
                </dl>
              </div>

              <div className="rounded-lg border border-[#282A2C] bg-[#1B1B1D] p-5">
                <div className="flex items-center justify-between gap-3">
                  <p className="text-xs font-medium text-[#9AA0A6]">Publication Export Output</p>
                  <div className="flex gap-1 rounded-md bg-[#131314] p-0.5">
                    {(['latex', 'markdown', 'csv'] as const).map((fmt) => (
                      <button
                        key={fmt}
                        type="button"
                        onClick={() => setExportFormat(fmt)}
                        className={`rounded px-2.5 py-1 font-mono text-[11px] uppercase transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                          exportFormat === fmt
                            ? 'bg-[#282A2C] text-[#F1F3F4]'
                            : 'text-[#9AA0A6] hover:text-[#E8EAED]'
                        }`}
                      >
                        {fmt}
                      </button>
                    ))}
                  </div>
                </div>
                <pre className="mt-4 overflow-x-auto rounded-md border border-[#23252A] bg-[#131314] p-3.5 text-[11px] leading-relaxed text-[#C4C7C5]">
                  <code>{exportSnippet}</code>
                </pre>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
