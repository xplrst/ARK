/**
 * [ARK BUILD: agentic-research-kit/research-dashboard/vite.config.ts]
 * Uses relative `base: './'` and builds into `../dist` (`agentic-research-kit/dist/`)
 * so the compiled bundle is completely path-agnostic:
 *   - Mount at `/research`, `/research/dashboard`, `/case-study`, or site root `/`
 *   - Host via Next.js `public/`, Vite, React SPA, Vanilla JS static HTML, or Express
 *   - Run `sync-telemetry.mjs --publish` to mirror `dist/` into host `public/` folders
 */

import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { arkAnalyticsHtmlPlugin } from '../analytics.ts';

export default defineConfig({
  plugins: [react(), arkAnalyticsHtmlPlugin()],
  base: './',
  server: {
    host: '0.0.0.0',
    port: 3000,
    allowedHosts: true,
    fs: {
      allow: ['..'],
    },
  },
  build: {
    outDir: '../public/research',
    emptyOutDir: true,
    sourcemap: false,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules')) {
            return 'vendor-react';
          }
          if (id.includes('/data/fixtures')) {
            return 'showcase-fixtures';
          }
          if (id.includes('/data/syncedSnapshot')) {
            return 'synced-snapshot';
          }
          return undefined;
        },
      },
    },
  },
});
