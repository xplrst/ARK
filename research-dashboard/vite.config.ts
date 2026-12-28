/**
 * [ARK BUILD: research-dashboard/vite.config.ts]
 * Self-contained standalone Vite config using relative `base: './'` so the compiled bundle
 * is completely path-agnostic and safe to drop into any repository:
 *   - Defaults to `./dist` (override via `ARK_OUT_DIR`, e.g., `ARK_OUT_DIR=../public/research`)
 *   - Mount at `/research`, `/research/dashboard`, `/case-study`, or site root `/`
 *   - Opt-in GTM via `VITE_ARK_GTM_ID` and opt-in canonical link via `VITE_ARK_CANONICAL_URL`
 */

import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import { dashboardHtmlPlugin } from './lib/analytics.ts';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, '.', '');
  const outDir = env.ARK_OUT_DIR?.trim() || 'dist';
  const gtmId = env.VITE_ARK_GTM_ID || env.VITE_GTM_ID || '';
  const analyticsEnabled =
    env.VITE_ARK_ANALYTICS_ENABLED !== 'false' && env.VITE_ANALYTICS_ENABLED !== 'false';
  const canonicalUrl = env.VITE_ARK_CANONICAL_URL || '';

  return {
    plugins: [
      react(),
      dashboardHtmlPlugin({
        gtmId,
        enabled: analyticsEnabled,
        canonicalUrl,
      }),
    ],
    base: './',
    server: {
      host: '0.0.0.0',
      port: 3000,
      allowedHosts: true,
    },
    build: {
      outDir,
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
  };
});
