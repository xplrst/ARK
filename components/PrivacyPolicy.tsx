import React from 'react';
import { ArrowLeft, ArrowUpRight } from 'lucide-react';

interface PrivacyPolicyProps {
  onNavigateHome: () => void;
  onNavigateObservatory: () => void;
}

export const PrivacyPolicy: React.FC<PrivacyPolicyProps> = ({
  onNavigateHome,
  onNavigateObservatory,
}) => {
  return (
    /* [TOKEN: --md-sys-color-background] Privacy Policy dark obsidian route canvas */
    <div className="min-h-screen bg-[var(--md-sys-color-background)] text-[var(--md-sys-color-on-surface)]">
      {/* [TOKEN: --md-sys-color-outline-variant] Compact return header */}
      <header className="sticky top-0 z-30 border-b border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-background)]/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-[1200px] items-center justify-between gap-8 px-6">
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              onNavigateHome();
            }}
            className="inline-flex items-center gap-2 font-display text-sm font-semibold text-[#F1F3F4] hover:text-[#A8C7FA] transition-colors whitespace-nowrap shrink-0"
          >
            <ArrowLeft className="h-4 w-4" />
            Agentic Research Kit
          </a>

          <nav aria-label="Privacy page navigation" className="hidden md:flex items-center gap-7 text-sm font-medium text-[#9AA0A6]">
            <a href="#data-collection" className="hover:text-[#F1F3F4] hover:underline underline-offset-4 whitespace-nowrap shrink-0">
              Data Collection
            </a>
            <a href="#analytics" className="hover:text-[#F1F3F4] hover:underline underline-offset-4 whitespace-nowrap shrink-0">
              Tag Manager
            </a>
            <a href="#telemetry-hashing" className="hover:text-[#F1F3F4] hover:underline underline-offset-4 whitespace-nowrap shrink-0">
              Telemetry Privacy
            </a>
            <a href="#controls" className="hover:text-[#F1F3F4] hover:underline underline-offset-4 whitespace-nowrap shrink-0">
              Your Controls
            </a>
          </nav>

          <button
            type="button"
            onClick={onNavigateObservatory}
            className="rounded-lg bg-[var(--md-sys-color-primary)] px-4 py-2 text-xs font-semibold text-[var(--md-sys-color-on-primary)] transition-colors duration-150 hover:bg-[#C2D8FC] whitespace-nowrap shrink-0 cursor-pointer"
          >
            Open Observatory
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-[840px] px-6 py-16 lg:py-20">
        <p className="text-xs font-medium tracking-wide text-[#9AA0A6]">
          Privacy Policy · Effective December 15, 2026 · Static Spark Hosting
        </p>
        <h1 className="mt-4 text-[clamp(2rem,3.5vw,2.75rem)] font-semibold leading-[1.12] tracking-tight text-[#F1F3F4] [text-wrap:balance]">
          Privacy, Tag Management, and Telemetry Disclosure
        </h1>
        <p className="mt-5 text-base leading-[1.65] text-[#B8BCC2]">
          Agentic Research Kit (ARK) is engineered as a zero-server-compute static application and
          observatory. This page documents exactly what information is processed when you browse
          this site, inspect routing telemetry, or upload local trace files.
        </p>

        <div className="mt-12 space-y-10 border-t border-[var(--md-sys-color-outline-variant)] pt-10">
          <section id="data-collection" aria-labelledby="data-collection-heading">
            <h2 id="data-collection-heading" className="text-xl font-semibold text-[#F1F3F4]">
              01. Static Hosting &amp; Zero Database Storage
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#B8BCC2]">
              All overview pages (<code className="text-xs text-[#E8EAED]">/</code>) and observatory
              views (<code className="text-xs text-[#E8EAED]">/research</code>) are served as static
              assets via Firebase Hosting. The site does not create user accounts, run backend API
              sessions, or read/write personal records to Firestore—database rules in{' '}
              <code className="text-xs text-[#E8EAED]">firestore.rules</code> enforce a default
              zero-trust deny policy across all documents.
            </p>
          </section>

          <section id="analytics" aria-labelledby="analytics-heading" className="border-t border-[var(--md-sys-color-outline-variant)] pt-8">
            <h2 id="analytics-heading" className="text-xl font-semibold text-[#F1F3F4]">
              02. Google Tag Manager &amp; Measurement
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#B8BCC2]">
              To understand aggregate traffic and route navigation across overview and observatory
              pages, this site loads Google Tag Manager (
              <code className="text-xs text-[#E8EAED]">GTM-T7CPQ5S4</code>) and optional modular
              Firebase Analytics through a single centralized registry (
              <code className="text-xs text-[#E8EAED]">/analytics.ts</code>). Recorded events are
              limited to standard aggregate page views and route navigation metrics; no form
              submissions, account profiles, or prompt contents are sent to analytics tags.
            </p>
          </section>

          <section id="telemetry-hashing" aria-labelledby="telemetry-hashing-heading" className="border-t border-[var(--md-sys-color-outline-variant)] pt-8">
            <h2 id="telemetry-hashing-heading" className="text-xl font-semibold text-[#F1F3F4]">
              03. Routing Telemetry &amp; Client-Side File Uploads
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#B8BCC2]">
              Public traces displayed in the observatory (<code className="text-xs text-[#E8EAED]">data/runs.jsonl</code>)
              replace raw prompt strings with one-way SHA-256 digests (
              <code className="text-xs text-[#E8EAED]">prompt_hash</code>) and strip credential
              patterns and email addresses prior to serialization via{' '}
              <code className="text-xs text-[#E8EAED]">logger/redactor.ts</code> and{' '}
              <code className="text-xs text-[#E8EAED]">scripts/record-run.mjs</code>. When you
              upload a local <code className="text-xs text-[#E8EAED]">.jsonl</code> or{' '}
              <code className="text-xs text-[#E8EAED]">.json</code> trace file in the observatory,
              parsing executes strictly in browser memory and is never transmitted to a server.
            </p>
          </section>

          <section id="controls" aria-labelledby="controls-heading" className="border-t border-[var(--md-sys-color-outline-variant)] pt-8">
            <h2 id="controls-heading" className="text-xl font-semibold text-[#F1F3F4]">
              04. Your Opt-Out &amp; Telemetry Controls
            </h2>
            <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-relaxed text-[#B8BCC2]">
              <li>
                <strong className="text-[#E8EAED]">Browser Controls:</strong> You may block
                analytics cookies or scripts at any time using browser tracking protection, privacy
                extensions, or by clearing site storage.
              </li>
              <li>
                <strong className="text-[#E8EAED]">Repository Build Flag:</strong> Self-hosted
                deployments can disable all analytics injection globally by setting{' '}
                <code className="text-xs text-[#E8EAED]">VITE_ANALYTICS_ENABLED=false</code>.
              </li>
              <li>
                <strong className="text-[#E8EAED]">Agent Telemetry Kill-Switch:</strong> Contributors
                can halt local CLI/agent trace recording at any time via{' '}
                <code className="text-xs text-[#E8EAED]">[TELEMETRY=OFF]</code> or{' '}
                <code className="text-xs text-[#E8EAED]">TELEMETRY_KILL_SWITCH=true</code>.
              </li>
            </ul>
          </section>
        </div>

        <div className="mt-12 flex flex-wrap items-center gap-4 border-t border-[var(--md-sys-color-outline-variant)] pt-8">
          <button
            type="button"
            onClick={onNavigateHome}
            className="inline-flex items-center gap-2 rounded-lg border border-[var(--md-sys-color-outline)] bg-[var(--md-sys-color-surface)] px-4 py-2.5 text-sm font-medium text-[#E8EAED] hover:border-[#A8C7FA]/60 hover:text-[#F1F3F4] transition-colors cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Overview
          </button>
          <button
            type="button"
            onClick={onNavigateObservatory}
            className="inline-flex items-center gap-2 rounded-lg bg-[var(--md-sys-color-primary)] px-4 py-2.5 text-sm font-semibold text-[var(--md-sys-color-on-primary)] hover:bg-[#C2D8FC] transition-colors cursor-pointer"
          >
            Open Live Observatory
            <ArrowUpRight className="h-4 w-4" />
          </button>
        </div>
      </main>

      {/* [TOKEN: --md-sys-color-background] Quiet Footer */}
      <footer className="border-t border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-background)] py-10">
        <div className="mx-auto flex max-w-[1200px] flex-col gap-4 px-6 sm:flex-row sm:items-center sm:justify-between text-xs text-[#9AA0A6]">
          <p>Agentic Research Kit (ARK) · Empirical Routing Telemetry</p>
          <div className="flex items-center gap-6">
            <a
              href="/"
              onClick={(e) => {
                e.preventDefault();
                onNavigateHome();
              }}
              className="hover:text-[#F1F3F4] hover:underline"
            >
              Overview
            </a>
            <a
              href="/research"
              onClick={(e) => {
                e.preventDefault();
                onNavigateObservatory();
              }}
              className="text-[#A8C7FA] hover:underline"
            >
              Live Dashboard
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
};
