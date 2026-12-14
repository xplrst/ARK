import React, { useState } from 'react';
import { MODEL_PRICING_TABLE } from '../logger/pricing';

interface ResearchQuestion {
  id: string;
  title: string;
  question: string;
  mechanism: string;
  signal: string;
}

const RESEARCH_QUESTIONS: ResearchQuestion[] = [
  {
    id: 'format',
    title: '01. Routing Markup Format',
    question:
      'How do markdown, xml, skill_md, and persona_selection compare on candidate accuracy, schema framing overhead, and post-execution usageMetadata cost?',
    mechanism:
      'Paired format x tier ablation arms run via run-ablation.mjs under identical prompt hashes and prefix-cache tracking.',
    signal: 'Compared in TierArchChart.tsx and booktabs LaTeX exports',
  },
  {
    id: 'tier',
    title: '02. Complexity Tier Gating',
    question:
      'How many tokens and USD are saved when trivial edits stay on route_1 (1 Persona + 1 lean Skill) instead of escalating to route_3 deep audits?',
    mechanism:
      'Tracks tokens_saved_vs_max_route against the counterfactual un-gated max-tier baseline and reports routing overhead ratio.',
    signal: 'Measured via two-phase routing (r) vs. execution (e) accounting',
  },
  {
    id: 'drag',
    title: '03. Skill Evaluation Drag',
    question:
      'Which SKILL.md specifications carry large disk token weights yet are selected in fewer than 10% of turns, creating silent evaluation drag?',
    mechanism:
      'sync-telemetry.mjs indexes exact chars / 3.8 token weights and SHA-256 hashes; CandidateMatrix computes wasted evaluation tokens.',
    signal: 'Flags PRUNE_OR_GATE (<10%, >1,000 tok) and COMPRESS_SPEC (>=25%, >1,200 tok)',
  },
  {
    id: 'generalization',
    title: '04. Cross-Project Generalization',
    question:
      'Do skill-cap thresholds (max 2-3 skills/turn) and rework buffers generalize from static Next.js apps to Design Token Studio and Vanilla JS tools?',
    mechanism:
      'Every RoutingRunRecord carries a canonical project_tag merged into data/imports/ with run_id deduplication.',
    signal: 'Filtered side-by-side in RunInspector project facets',
  },
];

export const MethodologySection: React.FC = () => {
  const [selectedRqId, setSelectedRqId] = useState<string>(RESEARCH_QUESTIONS[0].id);
  const activeRq =
    RESEARCH_QUESTIONS.find((rq) => rq.id === selectedRqId) ?? RESEARCH_QUESTIONS[0];
  const pricingProfiles = Object.values(MODEL_PRICING_TABLE);

  return (
    <section
      id="methodology"
      aria-labelledby="methodology-heading"
      className="border-t border-[var(--md-sys-color-outline-variant)] py-20 lg:py-28"
    >
      <div className="mx-auto max-w-[1200px] px-6">
        <div className="max-w-2xl">
          <p className="text-xs font-medium tracking-wide text-[#9AA0A6]">
            Empirical Methodology · Privacy Boundary · Cost Math
          </p>
          <h2
            id="methodology-heading"
            className="mt-3 text-3xl font-semibold tracking-tight text-[#F1F3F4] [text-wrap:balance] sm:text-4xl"
          >
            Built for systems rigor, not vanity telemetry.
          </h2>
          <p className="mt-4 text-base leading-relaxed text-[#B8BCC2]">
            Documented in AGENTIC_RESEARCH_README.md, ARK enforces strict non-fabrication rules,
            cryptographic prompt hashing, and isolated extended-reasoning attribution across every
            recorded trace.
          </p>
        </div>

        {/* 4 Empirical Research Questions */}
        <div className="mt-12 grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="space-y-2 lg:col-span-5" role="tablist" aria-label="Research questions">
            {RESEARCH_QUESTIONS.map((rq) => {
              const isSelected = rq.id === activeRq.id;
              return (
                <button
                  key={rq.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setSelectedRqId(rq.id)}
                  className={`w-full rounded-lg border px-4 py-3.5 text-left transition-colors duration-150 cursor-pointer ${
                    isSelected
                      ? 'border-[#3C4043] bg-[#1B1B1D] text-[#F1F3F4]'
                      : 'border-transparent bg-transparent text-[#9AA0A6] hover:bg-[#16171A] hover:text-[#E8EAED]'
                  }`}
                >
                  <span className="block text-sm font-medium">{rq.title}</span>
                </button>
              );
            })}
          </div>

          {/* [TOKEN: --md-sys-color-surface] Empirical question detail container */}
          <div
            role="tabpanel"
            aria-label={activeRq.title}
            className="rounded-xl border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface)] p-6 sm:p-8 lg:col-span-7"
          >
            <p className="font-mono text-xs text-[#A8C7FA]">{activeRq.title}</p>
            <p className="mt-3 text-lg font-medium leading-snug text-[#F1F3F4]">
              {activeRq.question}
            </p>
            <div className="mt-6 grid grid-cols-1 gap-6 border-t border-[#23252A] pt-6 sm:grid-cols-2">
              <div>
                <p className="text-xs font-medium text-[#9AA0A6]">Experimental Mechanism</p>
                <p className="mt-2 text-sm leading-relaxed text-[#C4C7C5]">
                  {activeRq.mechanism}
                </p>
              </div>
              <div>
                <p className="text-xs font-medium text-[#9AA0A6]">Observatory Output</p>
                <p className="mt-2 text-sm leading-relaxed text-[#C4C7C5]">{activeRq.signal}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Three Methodological Controls */}
        <div className="mt-14 grid grid-cols-1 gap-8 border-t border-[#23252A] pt-12 md:grid-cols-3">
          <div>
            <h3 className="text-base font-semibold text-[#F1F3F4]">
              Strict [PENDING_RUN] Integrity
            </h3>
            <p className="mt-2.5 text-sm leading-relaxed text-[#B8BCC2]">
              Observed token counters are never fabricated or guessed. Turns logged without live{' '}
              <code className="text-xs text-[#E8EAED]">usageMetadata</code> record{' '}
              <code className="text-xs text-[#FDD663]">telemetry_status: &quot;pending&quot;</code>{' '}
              and explicit <code className="text-xs text-[#E8EAED]">null</code> totals while keeping
              pre-flight estimates separate for calibration drift analysis.
            </p>
          </div>
          <div>
            <h3 className="text-base font-semibold text-[#F1F3F4]">
              SHA-256 Privacy &amp; Kill-Switch
            </h3>
            <p className="mt-2.5 text-sm leading-relaxed text-[#B8BCC2]">
              <code className="text-xs text-[#E8EAED]">redactor.ts</code> hashes prompts via Web
              Crypto SHA-256 and scrubs <code className="text-xs text-[#E8EAED]">AIza...</code>,{' '}
              <code className="text-xs text-[#E8EAED]">sk-...</code>,{' '}
              <code className="text-xs text-[#E8EAED]">Bearer</code> tokens, and emails. Prefixing
              a turn with <code className="text-xs text-[#E8EAED]">[TELEMETRY=OFF]</code> halts
              emission cleanly without errors.
            </p>
          </div>
          <div>
            <h3 className="text-base font-semibold text-[#F1F3F4]">
              Byte-Identical Store &amp; Fallback
            </h3>
            <p className="mt-2.5 text-sm leading-relaxed text-[#B8BCC2]">
              <code className="text-xs text-[#E8EAED]">sync-telemetry.mjs</code> writes identical{' '}
              <code className="text-xs text-[#E8EAED]">runs.jsonl</code> and{' '}
              <code className="text-xs text-[#E8EAED]">runs.json</code> verified by SHA-256, plus
              a compile-time <code className="text-xs text-[#E8EAED]">syncedSnapshot.ts</code> so
              the dashboard loads even when proxies block HTTP fetches.
            </p>
          </div>
        </div>

        {/* [TOKEN: --md-sys-color-surface] Built-In Pricing Table directly from logger/pricing.ts */}
        <div className="mt-14 rounded-xl border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface)] p-6 sm:p-8">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h3 className="text-base font-semibold text-[#F1F3F4]">
                Built-In Model Pricing Profiles
              </h3>
              <p className="mt-1 text-sm text-[#9AA0A6]">
                Sourced directly from <code className="text-xs text-[#C4C7C5]">logger/pricing.ts</code>{' '}
                (USD per 1M tokens). Extended reasoning tokens are priced at full output rates.
              </p>
            </div>
            <p className="font-mono text-xs text-[#9AA0A6]">Anchor: gemini-2.5-flash</p>
          </div>

          <div className="mt-5 overflow-x-auto">
            <table className="w-full min-w-[560px] border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-[#282A2C] text-[#9AA0A6]">
                  <th className="py-2.5 pr-4 font-medium">Model Profile</th>
                  <th className="py-2.5 px-3 text-right font-medium">Uncached Input</th>
                  <th className="py-2.5 px-3 text-right font-medium">Cached Input</th>
                  <th className="py-2.5 px-3 text-right font-medium">Visible Output</th>
                  <th className="py-2.5 pl-3 text-right font-medium">Reasoning (thoughts)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#23252A] tabular-nums">
                {pricingProfiles.map((profile) => (
                  <tr key={profile.model_id}>
                    <td className="py-3 pr-4">
                      <span className="font-mono text-[#A8C7FA]">{profile.model_id}</span>
                      <span className="ml-2 text-[#9AA0A6]">{profile.label}</span>
                    </td>
                    <td className="py-3 px-3 text-right font-mono text-[#E8EAED]">
                      ${profile.inputUsdPer1M.toFixed(2)}
                    </td>
                    <td className="py-3 px-3 text-right font-mono text-[#6DD58C]">
                      ${profile.cachedInputUsdPer1M.toFixed(3)}
                    </td>
                    <td className="py-3 px-3 text-right font-mono text-[#E8EAED]">
                      ${profile.outputUsdPer1M.toFixed(2)}
                    </td>
                    <td className="py-3 pl-3 text-right font-mono text-[#FDD663]">
                      ${profile.reasoningUsdPer1M.toFixed(2)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </section>
  );
};
