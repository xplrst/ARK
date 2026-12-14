import React, { useState } from 'react';
import { Check, Copy } from 'lucide-react';

type FrameworkId = 'nextjs' | 'react' | 'vanilla' | 'express';

interface FrameworkSpec {
  id: FrameworkId;
  label: string;
  recordingMode: string;
  mountRoute: string;
  adapterFile: string;
  description: string;
  snippet: string;
}

const FRAMEWORK_SPECS: FrameworkSpec[] = [
  {
    id: 'react',
    label: 'React + Vite SPA',
    recordingMode: 'CLI or browser JSON export',
    mountRoute: '/research or /research/dashboard',
    adapterFile: 'templates/integration-examples/react-mount.tsx',
    description:
      'Build the standalone observatory into public/research/ with sync-telemetry.mjs --publish and mount the iframe wrapper inside React Router without React version coupling.',
    snippet: `import { ArkResearchDashboard } from './ArkResearchDashboard';

<Route
  path="/research/dashboard"
  element={<ArkResearchDashboard src="/research/index.html" />}
/>`,
  },
  {
    id: 'nextjs',
    label: 'Next.js App Router',
    recordingMode: 'CLI (record-run.mjs) or Node script',
    mountRoute: '/research & /research/dashboard',
    adapterFile: 'templates/integration-examples/nextjs-research-route.tsx',
    description:
      'Compatible with static HTML export (output: "export") and Firebase Spark Hosting. Keep root tsconfig.json isolated from research-dashboard/node_modules.',
    snippet: `// app/research/dashboard/page.tsx
export default function ResearchDashboardPage() {
  return (
    <iframe
      src="/research/index.html"
      title="ARK Telemetry Observatory"
      style={{ width: '100%', height: '100vh', border: 0 }}
    />
  );
}`,
  },
  {
    id: 'vanilla',
    label: 'Vanilla JS / Static HTML',
    recordingMode: 'Web Crypto browser helper -> runs.json',
    mountRoute: 'Any static subpath (/research/)',
    adapterFile: 'templates/integration-examples/vanilla-js-mount.html',
    description:
      'Zero bundler required on the host site. Relative Vite base: "./" resolves ./data/runs.jsonl and ./assets/* automatically at any directory depth.',
    snippet: `const hashBuf = await crypto.subtle.digest(
  'SHA-256',
  new TextEncoder().encode(promptText)
);
const promptHash = Array.from(new Uint8Array(hashBuf))
  .map((b) => b.toString(16).padStart(2, '0'))
  .join('');`,
  },
  {
    id: 'express',
    label: 'Node / Express',
    recordingMode: 'POST /api/telemetry + telemetryEmitter.ts',
    mountRoute: '/research & /research/dashboard',
    adapterFile: 'templates/integration-examples/node-express-server.mjs',
    description:
      'Serve dist/ statically with Cache-Control: no-cache on /research/data and append sanitized RoutingRunRecord v1.0 payloads via POST /api/telemetry.',
    snippet: `app.use('/research/data', (_req, res, next) => {
  res.setHeader('Cache-Control', 'no-cache');
  next();
}, express.static(DATA_DIR));

app.use('/research', express.static(DIST_DIR));`,
  },
];

const QUICKSTART_CLI = `# 1. Scan skills, hydrate runs.json & runs.jsonl, and update syncedSnapshot.ts
node scripts/sync-telemetry.mjs

# 2. Build standalone observatory & publish to public/research/
npm run build:research
node scripts/sync-telemetry.mjs --publish

# 3. Record a sanitized routing trace (prompts hashed immediately via SHA-256)
node scripts/record-run.mjs \\
  --project your-project-tag \\
  --mode CODE_AND_ARCHITECTURE_MODE \\
  --tier route_2 \\
  --arch skill_md \\
  --persona Systems_Architect \\
  --skills skills/your-skill/SKILL.md \\
  --prompt "Describe task here"`;

export const IntegrationGuide: React.FC = () => {
  const [activeFramework, setActiveFramework] = useState<FrameworkId>('react');
  const [copiedKey, setCopiedKey] = useState<'snippet' | 'cli' | null>(null);

  const activeSpec =
    FRAMEWORK_SPECS.find((item) => item.id === activeFramework) ?? FRAMEWORK_SPECS[0];

  const handleCopy = async (text: string, key: 'snippet' | 'cli') => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 1800);
    } catch {
      // Clipboard unavailable in restricted context
    }
  };

  return (
    <section
      id="integration"
      aria-labelledby="integration-heading"
      className="border-t border-[var(--md-sys-color-outline-variant)] py-20 lg:py-28"
    >
      <div className="mx-auto max-w-[1200px] px-6">
        <div className="max-w-2xl">
          <p className="text-xs font-medium tracking-wide text-[#9AA0A6]">
            Portability &amp; Setup · AGENTIC_RESEARCH_KIT.md &amp; TELEMETRY_SETUP.md
          </p>
          <h2
            id="integration-heading"
            className="mt-3 text-3xl font-semibold tracking-tight text-[#F1F3F4] [text-wrap:balance] sm:text-4xl"
          >
            Zero host lock-in across any web stack.
          </h2>
          <p className="mt-4 text-base leading-relaxed text-[#B8BCC2]">
            Because <code className="text-sm text-[#E8EAED]">logger/</code> is pure TypeScript,{' '}
            <code className="text-sm text-[#E8EAED]">scripts/</code> uses Node 22 built-ins with
            zero npm dependencies, and <code className="text-sm text-[#E8EAED]">research-dashboard/</code>{' '}
            builds with <code className="text-sm text-[#E8EAED]">base: &apos;./&apos;</code>, ARK
            mounts identically on Next.js, React, Vanilla HTML, or Express.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Compatibility Selector & Adapter */}
          <div className="lg:col-span-6">
            <div
              role="tablist"
              aria-label="Host framework integration"
              className="flex flex-wrap gap-2"
            >
              {FRAMEWORK_SPECS.map((spec) => {
                const isSelected = spec.id === activeFramework;
                return (
                  <button
                    key={spec.id}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => setActiveFramework(spec.id)}
                    className={`rounded-md px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      isSelected
                        ? 'bg-[#282A2C] text-[#F1F3F4] border border-[#3C4043]'
                        : 'bg-[#131314] text-[#9AA0A6] border border-[#23252A] hover:text-[#E8EAED]'
                    }`}
                  >
                    {spec.label}
                  </button>
                );
              })}
            </div>

            {/* [TOKEN: --md-sys-color-surface] Host framework adapter panel */}
            <div
              role="tabpanel"
              aria-label={activeSpec.label}
              className="mt-4 rounded-xl border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface)] p-6"
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h3 className="text-base font-semibold text-[#F1F3F4]">{activeSpec.label}</h3>
                  <p className="mt-1 font-mono text-xs text-[#9AA0A6]">{activeSpec.adapterFile}</p>
                </div>
                <button
                  type="button"
                  onClick={() => void handleCopy(activeSpec.snippet, 'snippet')}
                  className="inline-flex items-center gap-1.5 rounded-md border border-[#282A2C] bg-[#1B1B1D] px-2.5 py-1.5 text-xs text-[#C4C7C5] transition-colors hover:border-[#3C4043] hover:text-[#F1F3F4] whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {copiedKey === 'snippet' ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-[#6DD58C]" />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      Copy snippet
                    </>
                  )}
                </button>
              </div>

              <p className="mt-3 text-sm leading-relaxed text-[#B8BCC2]">
                {activeSpec.description}
              </p>

              <div className="mt-4 flex flex-wrap gap-x-6 gap-y-1 text-xs text-[#9AA0A6]">
                <span>
                  Mount: <strong className="font-mono text-[#E8EAED]">{activeSpec.mountRoute}</strong>
                </span>
                <span>
                  Telemetry:{' '}
                  <strong className="font-normal text-[#E8EAED]">{activeSpec.recordingMode}</strong>
                </span>
              </div>

              <pre className="mt-4 overflow-x-auto rounded-lg border border-[#23252A] bg-[#0B0C0E] p-4 text-xs leading-relaxed text-[#C4C7C5]">
                <code>{activeSpec.snippet}</code>
              </pre>
            </div>
          </div>

          {/* [TOKEN: --md-sys-color-surface] 60-Second CLI Quick Start */}
          <div className="lg:col-span-6">
            <div className="h-full rounded-xl border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface)] p-6 flex flex-col justify-between">
              <div>
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <h3 className="text-base font-semibold text-[#F1F3F4]">
                      60-Second CLI Workflow
                    </h3>
                    <p className="mt-1 text-xs text-[#9AA0A6]">
                      Zero third-party CLI packages · Requires Node.js &gt;= 22.0.0
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => void handleCopy(QUICKSTART_CLI, 'cli')}
                    className="inline-flex items-center gap-1.5 rounded-md border border-[#282A2C] bg-[#1B1B1D] px-2.5 py-1.5 text-xs text-[#C4C7C5] transition-colors hover:border-[#3C4043] hover:text-[#F1F3F4] whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    {copiedKey === 'cli' ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-[#6DD58C]" />
                        Copied
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" />
                        Copy commands
                      </>
                    )}
                  </button>
                </div>

                <pre className="mt-4 overflow-x-auto rounded-lg border border-[#23252A] bg-[#0B0C0E] p-4 text-xs leading-relaxed text-[#C4C7C5]">
                  <code>{QUICKSTART_CLI}</code>
                </pre>
              </div>

              <div className="mt-5 grid grid-cols-1 gap-3 border-t border-[#23252A] pt-5 sm:grid-cols-2 text-xs">
                <div>
                  <p className="font-mono text-[#A8C7FA]">--merge-imports</p>
                  <p className="mt-1 text-[#9AA0A6]">
                    Ingests satellite exports from <code className="text-[#C4C7C5]">data/imports/</code>{' '}
                    with <code className="text-[#C4C7C5]">run_id</code> deduplication.
                  </p>
                </div>
                <div>
                  <p className="font-mono text-[#6DD58C]">--execute (GEMINI_API_KEY)</p>
                  <p className="mt-1 text-[#9AA0A6]">
                    Runs paired ablations in <code className="text-[#C4C7C5]">run-ablation.mjs</code>{' '}
                    and captures live <code className="text-[#C4C7C5]">usageMetadata</code>.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
