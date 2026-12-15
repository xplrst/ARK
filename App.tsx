import React, { useEffect, useState } from 'react';
import { ArrowLeft, ArrowUpRight, Layers } from 'lucide-react';
import heroObservatoryImg from './assets/images/ark_observatory_hero_1797223266775.jpg';
import topologyImg from './assets/images/ark_multi_repo_topology_1797223267211.jpg';
import { ObservatoryPreview } from './components/ObservatoryPreview';
import { MethodologySection } from './components/MethodologySection';
import { IntegrationGuide } from './components/IntegrationGuide';
import { PrivacyPolicy } from './components/PrivacyPolicy';
import { trackAnalyticsPageView } from './analytics';

type AppRoute = 'overview' | 'observatory' | 'privacy';

function resolveRouteFromPath(pathname: string): AppRoute {
  const normalized = pathname.replace(/\/+$/, '') || '/';
  if (normalized === '/research' || normalized === '/research/dashboard') {
    return 'observatory';
  }
  if (normalized === '/privacy' || normalized === '/privacy-policy') {
    return 'privacy';
  }
  return 'overview';
}

export const App: React.FC = () => {
  const [route, setRoute] = useState<AppRoute>(() =>
    typeof window !== 'undefined' ? resolveRouteFromPath(window.location.pathname) : 'overview',
  );
  const [heroImgFailed, setHeroImgFailed] = useState(false);
  const [topologyImgFailed, setTopologyImgFailed] = useState(false);

  useEffect(() => {
    const onPopState = () => {
      setRoute(resolveRouteFromPath(window.location.pathname));
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  useEffect(() => {
    if (typeof document === 'undefined') return;
    if (route === 'privacy') {
      document.title = 'Privacy Policy | Agentic Research Kit (ARK)';
    } else if (route === 'observatory') {
      document.title = 'Live Observatory | Agentic Research Kit (ARK)';
    } else {
      document.title = 'Agentic Research Kit (ARK) | Telemetry & Routing Observatory';
    }
  }, [route]);

  const navigateTo = (path: '/' | '/research' | '/research/dashboard' | '/privacy') => {
    if (typeof window !== 'undefined') {
      window.history.pushState({}, '', path);
      window.scrollTo({ top: 0, behavior: 'auto' });
      trackAnalyticsPageView(path);
    }
    setRoute(resolveRouteFromPath(path));
  };

  if (route === 'privacy') {
    return (
      <PrivacyPolicy
        onNavigateHome={() => navigateTo('/')}
        onNavigateObservatory={() => navigateTo('/research')}
      />
    );
  }

  if (route === 'observatory') {
    return (
      /* [TOKEN: --md-sys-color-surface] Embedded observatory route ground */
      <div className="flex min-h-screen flex-col bg-[var(--md-sys-color-surface)] text-[var(--md-sys-color-on-surface)]">
        {/* [TOKEN: --md-sys-color-background] Top return navigation strip */}
        <header className="flex h-12 items-center justify-between gap-8 border-b border-[var(--md-sys-color-surface-container-high)] bg-[var(--md-sys-color-background)] px-6">
          <button
            type="button"
            onClick={() => navigateTo('/')}
            className="inline-flex items-center gap-2 text-xs font-medium text-[#A8C7FA] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Return to Overview
          </button>
          <span className="font-mono text-xs text-[#9AA0A6] whitespace-nowrap truncate">
            Agentic Research Kit · Live Observatory (/research)
          </span>
          <a
            href="/research/index.html"
            className="inline-flex items-center gap-1 text-xs font-medium text-[#C4C7C5] hover:text-[#F1F3F4] hover:underline whitespace-nowrap shrink-0"
          >
            Standalone View
            <ArrowUpRight className="h-3.5 w-3.5" />
          </a>
        </header>
        <main className="flex-1">
          <iframe
            src="/research/index.html"
            title="Agentic Research Kit (ARK) Telemetry Observatory"
            className="block h-[calc(100vh-3rem)] w-full border-0 bg-[#131314]"
          />
        </main>
      </div>
    );
  }

  return (
    /* [TOKEN: --md-sys-color-background] Obsidian root landing canvas */
    <div className="min-h-screen bg-[var(--md-sys-color-background)] text-[var(--md-sys-color-on-surface)]">
      {/* [TOKEN: --md-sys-color-outline-variant] Strict 3-Zone Top Bar Contract */}
      <header className="sticky top-0 z-30 border-b border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-background)]/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-[1200px] items-center justify-between gap-8 px-6">
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              navigateTo('/');
            }}
            className="font-display text-[15px] font-semibold tracking-tight text-[#F1F3F4] whitespace-nowrap shrink-0"
          >
            Agentic Research Kit
          </a>

          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-7 text-sm font-medium text-[#9AA0A6]"
          >
            <a
              href="#capabilities"
              className="hover:text-[#F1F3F4] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Capabilities
            </a>
            <a
              href="#observatory"
              className="hover:text-[#F1F3F4] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Observatory
            </a>
            <a
              href="#methodology"
              className="hover:text-[#F1F3F4] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Methodology
            </a>
            <a
              href="#integration"
              className="hover:text-[#F1F3F4] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Integration
            </a>
          </nav>

          <div className="flex items-center shrink-0">
            {/* [TOKEN: --md-sys-color-primary / --md-sys-color-on-primary] Primary observatory action */}
            <button
              type="button"
              onClick={() => navigateTo('/research')}
              className="rounded-lg bg-[var(--md-sys-color-primary)] px-4 py-2 text-xs font-semibold text-[var(--md-sys-color-on-primary)] transition-colors duration-150 hover:bg-[#C2D8FC] whitespace-nowrap shrink-0 cursor-pointer"
            >
              Open Observatory
            </button>
          </div>
        </div>
      </header>

      <main>
        {/* Hero Split */}
        <section className="mx-auto max-w-[1200px] px-6 pt-14 pb-16 lg:pt-20 lg:pb-20">
          <div className="grid grid-cols-1 items-stretch gap-10 lg:grid-cols-12 lg:gap-12">
            <div className="flex flex-col justify-center lg:col-span-7">
              <p className="text-xs font-medium tracking-wide text-[#9AA0A6]">
                Routing Telemetry · Schema v1.0 · Zero Server Runtime
              </p>
              <h1 className="mt-4 text-[clamp(2.25rem,4vw,3.35rem)] font-semibold leading-[1.08] tracking-tight text-[#F1F3F4] [text-wrap:balance]">
                Empirical telemetry for multi-agent skill routing.
              </h1>
              <p className="mt-6 max-w-[60ch] text-base leading-[1.65] text-[#B8BCC2]">
                Software teams building with LLM agents guess which{' '}
                <code className="text-sm text-[#E8EAED]">SKILL.md</code> files help, silently pay
                for hidden reasoning tokens, and compare prompt formats without checking prefix-cache
                asymmetry. ARK instruments every routing decision and compiles a standalone Material
                Design 3 dark observatory that drops into any repository.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-6">
                {/* [TOKEN: --md-sys-color-primary] Primary hero CTA */}
                <button
                  type="button"
                  onClick={() => navigateTo('/research')}
                  className="inline-flex items-center gap-2 rounded-lg bg-[var(--md-sys-color-primary)] px-5 py-2.5 text-sm font-semibold text-[var(--md-sys-color-on-primary)] transition-colors duration-150 hover:bg-[#C2D8FC] whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Open Live Observatory
                  <ArrowUpRight className="h-4 w-4" />
                </button>
                <a
                  href="#integration"
                  className="text-sm font-medium text-[#C4C7C5] underline-offset-4 hover:text-[#F1F3F4] hover:underline whitespace-nowrap shrink-0"
                >
                  Read 60-Second Setup
                </a>
              </div>
            </div>

            <div className="lg:col-span-5">
              {/* [TOKEN: --md-sys-color-surface / --md-sys-color-outline-variant] Hero isometric media frame */}
              <div className="relative h-full min-h-[280px] overflow-hidden rounded-xl border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface)]">
                {!heroImgFailed ? (
                  <img
                    src={heroObservatoryImg}
                    alt="Isometric architectural rendering of Agentic Research Kit tiered optical routing streams inside dark glass planes"
                    referrerPolicy="no-referrer"
                    onError={() => setHeroImgFailed(true)}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full min-h-[280px] flex-col items-center justify-center bg-gradient-to-br from-[#131314] via-[#1B1B1D] to-[#0842A0]/30 p-8 text-center">
                    <Layers className="h-10 w-10 text-[#A8C7FA]" />
                    <p className="mt-3 text-sm font-medium text-[#E8EAED]">
                      ARK Routing Observatory
                    </p>
                  </div>
                )}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0B0C0E]/70 via-transparent to-transparent"
                />
              </div>
            </div>
          </div>

          {/* Grounded 4-Column Proof Strip */}
          <dl className="mt-14 grid grid-cols-2 gap-6 border-t border-[#23252A] pt-10 lg:grid-cols-4 lg:gap-8">
            <div>
              <dt className="text-xs text-[#9AA0A6]">Canonical Trace Store</dt>
              <dd className="mt-2 font-mono text-2xl font-semibold text-[#F1F3F4] tabular-nums">
                19 runs
              </dd>
              <p className="mt-1 text-xs text-[#9AA0A6]">
                SHA-256 verified in data/runs.jsonl
              </p>
            </div>
            <div>
              <dt className="text-xs text-[#9AA0A6]">Indexed Skill Catalog</dt>
              <dd className="mt-2 font-mono text-2xl font-semibold text-[#A8C7FA] tabular-nums">
                36 specs
              </dd>
              <p className="mt-1 text-xs text-[#9AA0A6]">
                Weighted at chars / 3.8 in manifest
              </p>
            </div>
            <div>
              <dt className="text-xs text-[#9AA0A6]">Cache-Asymmetry Guard</dt>
              <dd className="mt-2 font-mono text-2xl font-semibold text-[#FDD663] tabular-nums">
                &gt; 15%
              </dd>
              <p className="mt-1 text-xs text-[#9AA0A6]">
                Automatic confound alert &amp; footnote
              </p>
            </div>
            <div>
              <dt className="text-xs text-[#9AA0A6]">Server Dependencies</dt>
              <dd className="mt-2 font-mono text-2xl font-semibold text-[#6DD58C] tabular-nums">
                0 runtime
              </dd>
              <p className="mt-1 text-xs text-[#9AA0A6]">
                Static Vite bundle (base: &apos;./&apos;)
              </p>
            </div>
          </dl>
        </section>

        {/* Capabilities Asymmetric Bento Grid */}
        <section
          id="capabilities"
          aria-labelledby="capabilities-heading"
          className="border-t border-[#23252A] py-20 lg:py-28"
        >
          <div className="mx-auto max-w-[1200px] px-6">
            <div className="max-w-2xl">
              <p className="text-xs font-medium tracking-wide text-[#9AA0A6]">
                Why Agentic Research Kit Exists · README.md &amp; AGENTIC_RESEARCH_KIT.md
              </p>
              <h2
                id="capabilities-heading"
                className="mt-3 text-3xl font-semibold tracking-tight text-[#F1F3F4] [text-wrap:balance] sm:text-4xl"
              >
                Four blind spots in agentic engineering, instrumented end-to-end.
              </h2>
            </div>

            <div className="mt-12 grid grid-cols-1 gap-6 lg:grid-cols-3">
              {/* [TOKEN: --md-sys-color-surface] Bento card 01 */}
              <article className="rounded-xl border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface)] p-7 lg:col-span-2">
                <p className="text-xs font-medium text-[#A8C7FA]">
                  01. Eliminate Context Stuffing &amp; Evaluation Drag
                </p>
                <h3 className="mt-2.5 text-xl font-semibold text-[#F1F3F4]">
                  Know which SKILL.md files earn their context weight.
                </h3>
                <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#B8BCC2]">
                  Loading every persona and <code className="text-xs text-[#E8EAED]">SKILL.md</code>{' '}
                  spec into every turn inflates input volume quadratically and dilutes adherence.
                  ARK indexes exact disk token weights (<code className="text-xs text-[#E8EAED]">chars / 3.8</code>)
                  and tracks selection rate versus evaluation frequency—flagging oversized unused
                  skills with deterministic <code className="text-xs text-[#F2B8B5]">PRUNE_OR_GATE</code>{' '}
                  and <code className="text-xs text-[#FDD663]">COMPRESS_SPEC</code> rules.
                </p>
                <div className="mt-6 grid grid-cols-1 gap-4 border-t border-[#23252A] pt-5 sm:grid-cols-3 text-xs tabular-nums">
                  <div>
                    <p className="text-[#9AA0A6]">PRUNE_OR_GATE</p>
                    <p className="mt-1 font-mono text-[#F2B8B5]">
                      selection &lt; 10% · weight &gt; 1,000
                    </p>
                  </div>
                  <div>
                    <p className="text-[#9AA0A6]">COMPRESS_SPEC</p>
                    <p className="mt-1 font-mono text-[#FDD663]">
                      selection &gt;= 25% · weight &gt; 1,200
                    </p>
                  </div>
                  <div>
                    <p className="text-[#9AA0A6]">Skill Activation Cap</p>
                    <p className="mt-1 font-mono text-[#6DD58C]">max 2-3 skills per turn</p>
                  </div>
                </div>
              </article>

              {/* [TOKEN: --md-sys-color-surface] Bento card 02 */}
              <article className="rounded-xl border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface)] p-7">
                <p className="text-xs font-medium text-[#7FCFFF]">
                  02. Isolate Extended Reasoning Cost
                </p>
                <h3 className="mt-2.5 text-xl font-semibold text-[#F1F3F4]">
                  Surface hidden thoughts billing.
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-[#B8BCC2]">
                  Reasoning models bill <code className="text-xs text-[#E8EAED]">thoughtsTokenCount</code>{' '}
                  at full output rates—up to 8x to 10x higher than uncached input rates.{' '}
                  <code className="text-xs text-[#E8EAED]">tokenAccounting.ts</code> isolates phase{' '}
                  <code className="text-xs text-[#E8EAED]">r</code> vs. <code className="text-xs text-[#E8EAED]">e</code>{' '}
                  and reports exact reasoning USD share.
                </p>
              </article>

              {/* [TOKEN: --md-sys-color-surface] Bento card 03 */}
              <article className="rounded-xl border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface)] p-7">
                <p className="text-xs font-medium text-[#FDD663]">
                  03. Catch False-Economy Retries
                </p>
                <h3 className="mt-2.5 text-xl font-semibold text-[#F1F3F4]">
                  Risk-adjusted Option A/B/C plans.
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-[#B8BCC2]">
                  A minimal patch that skips verification often burns more tokens once compile and
                  lint retry loops trigger. <code className="text-xs text-[#E8EAED]">tokenEstimator.ts</code>{' '}
                  adds a <code className="text-xs text-[#E8EAED]">P_rework</code> buffer before code
                  edits begin.
                </p>
              </article>

              {/* [TOKEN: --md-sys-color-surface] Bento card 04 with topology visual */}
              <article className="grid grid-cols-1 gap-6 rounded-xl border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface)] p-7 sm:grid-cols-12 lg:col-span-2">
                <div className="flex flex-col justify-between sm:col-span-7">
                  <div>
                    <p className="text-xs font-medium text-[#6DD58C]">
                      04. Multi-Repository Hub &amp; Spoke
                    </p>
                    <h3 className="mt-2.5 text-xl font-semibold text-[#F1F3F4]">
                      Compare routing behavior across projects.
                    </h3>
                    <p className="mt-3 text-sm leading-relaxed text-[#B8BCC2]">
                      Tag traces with <code className="text-xs text-[#E8EAED]">project_tag</code>{' '}
                      across satellite repositories such as{' '}
                      <code className="text-xs text-[#E8EAED]">personal-site</code> and{' '}
                      <code className="text-xs text-[#E8EAED]">xplrst-design-md</code>. Drop
                      exports into <code className="text-xs text-[#E8EAED]">data/imports/</code>{' '}
                      and run <code className="text-xs text-[#E8EAED]">sync-telemetry.mjs --merge-imports</code>{' '}
                      to inspect every project inside one dashboard.
                    </p>
                  </div>
                  <p className="mt-5 font-mono text-xs text-[#9AA0A6]">
                    Deduplicated by run_id · Verified by post-write SHA-256
                  </p>
                </div>

                <div className="sm:col-span-5">
                  <div className="h-full min-h-[190px] overflow-hidden rounded-lg border border-[#282A2C] bg-[#0B0C0E]">
                    {!topologyImgFailed ? (
                      <img
                        src={topologyImg}
                        alt="Four modular repository nodes feeding unified telemetry signals into a central dark glass observatory prism"
                        referrerPolicy="no-referrer"
                        onError={() => setTopologyImgFailed(true)}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full min-h-[190px] items-center justify-center p-4 text-xs text-[#9AA0A6]">
                        Multi-Repository Telemetry Topology
                      </div>
                    )}
                  </div>
                </div>
              </article>
            </div>
          </div>
        </section>

        {/* Interactive 5-Panel Observatory Preview */}
        <ObservatoryPreview onLaunchObservatory={() => navigateTo('/research')} />

        {/* Methodology, Controls & Pricing */}
        <MethodologySection />

        {/* Framework Compatibility & 60-Second CLI */}
        <IntegrationGuide />

        {/* Final Conversion Band */}
        <section className="border-t border-[#23252A] py-20">
          <div className="mx-auto flex max-w-[1200px] flex-col items-start justify-between gap-8 px-6 lg:flex-row lg:items-center">
            <div className="max-w-2xl">
              <h2 className="text-2xl font-semibold tracking-tight text-[#F1F3F4] [text-wrap:balance] sm:text-3xl">
                Explore the live traces, skill pruning matrix, and LaTeX exporter.
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[#B8BCC2]">
                Switch between live repository traces, built-in Showcase Fixtures, or upload your
                own <code className="text-xs text-[#E8EAED]">runs.jsonl</code> file directly in the
                browser.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-4 shrink-0">
              <button
                type="button"
                onClick={() => navigateTo('/research')}
                className="inline-flex items-center gap-2 rounded-lg bg-[#A8C7FA] px-5 py-3 text-sm font-semibold text-[#062E6F] transition-colors duration-150 hover:bg-[#C2D8FC] whitespace-nowrap shrink-0 cursor-pointer"
              >
                Launch Observatory (/research)
                <ArrowUpRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </section>
      </main>

      {/* [TOKEN: --md-sys-color-background] Quiet Footer */}
      <footer className="border-t border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-background)] py-10">
        <div className="mx-auto flex max-w-[1200px] flex-col gap-6 px-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="font-display text-sm font-semibold text-[#F1F3F4]">
              Agentic Research Kit (ARK)
            </p>
            <p className="mt-1 text-xs text-[#9AA0A6]">
              Portable empirical routing telemetry and Material Design 3 dark observatory.
            </p>
          </div>
          <nav aria-label="Footer navigation" className="flex flex-wrap gap-6 text-xs text-[#9AA0A6]">
            <a href="#capabilities" className="hover:text-[#F1F3F4] hover:underline">
              Capabilities
            </a>
            <a href="#observatory" className="hover:text-[#F1F3F4] hover:underline">
              Observatory
            </a>
            <a href="#methodology" className="hover:text-[#F1F3F4] hover:underline">
              Methodology
            </a>
            <a href="#integration" className="hover:text-[#F1F3F4] hover:underline">
              Integration
            </a>
            <a
              href="/research"
              onClick={(e) => {
                e.preventDefault();
                navigateTo('/research');
              }}
              className="text-[#A8C7FA] hover:underline"
            >
              Live Dashboard
            </a>
            <a
              href="/privacy"
              onClick={(e) => {
                e.preventDefault();
                navigateTo('/privacy');
              }}
              className="hover:text-[#F1F3F4] hover:underline"
            >
              Privacy Policy
            </a>
          </nav>
        </div>
      </footer>
    </div>
  );
};

export default App;
