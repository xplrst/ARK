/**
 * [ARK MODULE: research-dashboard/lib/analytics.ts]
 * Self-contained, opt-in analytics & optional canonical URL HTML helper for the
 * standalone `/research-dashboard` bundle.
 *
 * Defaults to OFF (no third-party scripts, no hardcoded host GTM ID or canonical URL)
 * so dropping `/research-dashboard` into any repository never leaks host telemetry.
 * Enable opt-in Google Tag Manager via `VITE_ARK_GTM_ID` (or legacy `VITE_GTM_ID`)
 * and opt-in canonical link via `VITE_ARK_CANONICAL_URL`.
 */

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
    __arkDashboardAnalyticsInjected?: boolean;
  }
}

export interface DashboardAnalyticsOptions {
  gtmId?: string;
  enabled?: boolean;
  canonicalUrl?: string;
}

function sanitizeId(raw: string | undefined): string {
  if (!raw) return '';
  const trimmed = raw.trim();
  return /^[A-Za-z0-9_-]+$/.test(trimmed) ? trimmed : '';
}

function escapeHtmlAttr(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function readMetaEnv(key: string): string | undefined {
  try {
    const metaEnv = (import.meta as ImportMeta & { env?: Record<string, string | undefined> }).env;
    const val = metaEnv?.[key];
    return typeof val === 'string' && val.trim() !== '' ? val.trim() : undefined;
  } catch {
    return undefined;
  }
}

export function resolveDashboardGtmId(explicit?: string): string {
  return sanitizeId(
    explicit ?? readMetaEnv('VITE_ARK_GTM_ID') ?? readMetaEnv('VITE_GTM_ID'),
  );
}

export function isDashboardAnalyticsEnabled(explicitEnabled?: boolean, explicitGtmId?: string): boolean {
  if (explicitEnabled === false) return false;
  if (readMetaEnv('VITE_ARK_ANALYTICS_ENABLED') === 'false') return false;
  if (readMetaEnv('VITE_ANALYTICS_ENABLED') === 'false') return false;
  return Boolean(resolveDashboardGtmId(explicitGtmId));
}

/**
 * Vite `transformIndexHtml` plugin that injects opt-in GTM and/or `<link rel="canonical">`
 * without requiring any parent-directory imports or Node `@types/node` globals.
 */
export function dashboardHtmlPlugin(options: DashboardAnalyticsOptions = {}): {
  name: string;
  transformIndexHtml: (html: string) => string;
} {
  const gtmId = sanitizeId(options.gtmId);
  const enabled = options.enabled !== false && Boolean(gtmId);
  const canonicalUrl = options.canonicalUrl?.trim() ?? '';

  return {
    name: 'ark-dashboard-standalone-html',
    transformIndexHtml(html: string): string {
      let next = html;

      if (enabled && gtmId && !next.includes(`googletagmanager.com/gtm.js?id=${gtmId}`)) {
        const safeId = escapeHtmlAttr(gtmId);
        const snippet = [
          `    <script async src="https://www.googletagmanager.com/gtm.js?id=${safeId}" data-ark-script-id="google-tag-manager-loader"></script>`,
          `    <script data-ark-script-id="google-tag-manager-bootstrap">`,
          `      window.dataLayer = window.dataLayer || [];`,
          `      function gtag(){dataLayer.push(arguments);}`,
          `      gtag('js', new Date());`,
          `    </script>`,
        ].join('\n');
        next = next.replace(/<head(\b[^>]*)>/i, (match) => `${match}\n${snippet}`);
      }

      if (canonicalUrl && !/rel=["']canonical["']/i.test(next)) {
        const safeUrl = escapeHtmlAttr(canonicalUrl);
        next = next.replace(
          /<\/head>/i,
          (match) => `    <link rel="canonical" href="${safeUrl}" />\n  ${match}`,
        );
      }

      return next;
    },
  };
}

/**
 * Idempotently hydrates opt-in Google Tag Manager at runtime if `VITE_ARK_GTM_ID` is set
 * and the tag was not already injected during the Vite HTML build.
 */
export function injectDashboardAnalytics(options: DashboardAnalyticsOptions = {}): void {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;
  if (!isDashboardAnalyticsEnabled(options.enabled, options.gtmId)) return;
  if (window.__arkDashboardAnalyticsInjected) return;

  const gtmId = resolveDashboardGtmId(options.gtmId);
  if (!gtmId) return;

  window.__arkDashboardAnalyticsInjected = true;

  if (document.querySelector('script[src*="googletagmanager.com/gtm.js"]')) {
    return;
  }

  const head = document.head || document.getElementsByTagName('head')[0];
  if (!head) return;

  const anchor = head.firstChild;

  const loader = document.createElement('script');
  loader.async = true;
  loader.src = `https://www.googletagmanager.com/gtm.js?id=${encodeURIComponent(gtmId)}`;
  loader.setAttribute('data-ark-script-id', 'google-tag-manager-loader');
  head.insertBefore(loader, anchor);

  const bootstrap = document.createElement('script');
  bootstrap.setAttribute('data-ark-script-id', 'google-tag-manager-bootstrap');
  bootstrap.textContent =
    "window.dataLayer = window.dataLayer || []; function gtag(){dataLayer.push(arguments);} gtag('js', new Date());";
  head.insertBefore(bootstrap, loader.nextSibling);
}
