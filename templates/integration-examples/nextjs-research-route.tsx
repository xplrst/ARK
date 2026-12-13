/**
 * [ARK EXAMPLE: templates/integration-examples/nextjs-research-route.tsx]
 * Static Next.js App Router page mounting the compiled Agentic Research Kit (ARK)
 * dashboard (`public/research/index.html`) inside a full-viewport isolated iframe.
 *
 * Works cleanly for both `/research` and `/research/dashboard` with zero bundle bleed
 * into the primary Next.js application (`output: 'export'` compatible).
 */

import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Agentic Research Kit (ARK) | Research Dashboard',
  description:
    'Multi-project agent routing telemetry observatory visualizing runs.json & runs.jsonl traces.',
};

export default function ResearchDashboardPage() {
  return (
    <main className="min-h-screen w-full bg-[#131314]">
      <h1 className="sr-only">Agentic Research Kit (ARK) Telemetry Dashboard</h1>
      <iframe
        src="/research/index.html"
        title="Agentic Research Kit (ARK) Telemetry Dashboard"
        className="block h-screen w-full border-0 bg-[#131314]"
        loading="eager"
      />
    </main>
  );
}
