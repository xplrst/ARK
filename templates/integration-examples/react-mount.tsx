/**
 * [ARK EXAMPLE: templates/integration-examples/react-mount.tsx]
 * Drop-in React / Vite / Remix / Create-React-App component wrapper.
 *
 * Setup:
 * 1. Build ARK (`npm --prefix agentic-research-kit/research-dashboard run build`)
 * 2. Publish `agentic-research-kit/dist/` -> `<your-app>/public/research/`
 *    (`node agentic-research-kit/scripts/sync-telemetry.mjs --publish`)
 * 3. Render `<ArkResearchDashboard />` inside your router at `/research` or `/research/dashboard`.
 *
 * Zero React version conflict — host React and ARK React remain cleanly isolated.
 */

import React from 'react';

export interface ArkResearchDashboardProps {
  /** Base URL where `agentic-research-kit/dist/` was copied (default: "/research/index.html") */
  src?: string;
  title?: string;
}

export const ArkResearchDashboard: React.FC<ArkResearchDashboardProps> = ({
  src = '/research/index.html',
  title = 'Agentic Research Kit (ARK) Telemetry Dashboard',
}) => {
  return (
    <section
      aria-label={title}
      style={{
        width: '100%',
        minHeight: '100vh',
        backgroundColor: '#131314',
      }}
    >
      <iframe
        src={src}
        title={title}
        style={{
          display: 'block',
          width: '100%',
          height: '100vh',
          border: '0',
          backgroundColor: '#131314',
        }}
        loading="eager"
      />
    </section>
  );
};

export default ArkResearchDashboard;
