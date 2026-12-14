/**
 * [ARK SINGLE SOURCE OF TRUTH: /analytics.ts]
 * Centralized Tag Manager & Analytics Script Registry (parallel to `/theme.ts` for design tokens).
 *
 * Consumed by:
 * - Vite build & dev servers (`/vite.config.ts`, `/research-dashboard/vite.config.ts`) via
 *   `arkAnalyticsHtmlPlugin()` to inject enabled tags immediately after `<head>` in every HTML page.
 * - Browser entrypoints (`/main.tsx`, `/research-dashboard/src/main.tsx`) via
 *   `injectAnalyticsScripts()` for idempotent runtime script hydration & SPA event tracking.
 *
 * Guarantees:
 * - Single central registry for Google Tag Manager (`GTM-T7CPQ5S4`) and future analytics scripts.
 * - Strict deduplication: never inserts more than one Google tag per HTML page.
 * - Zero third-party dependencies so both root (`/`) and isolated `/research` share it safely.
 */

export type ManagedScriptPlacement = 'head-start' | 'head-end' | 'body-end';

export type ManagedScriptProvider = 'gtm' | 'gtag' | 'custom';

export interface ManagedAnalyticsScript {
  id: string;
  label: string;
  provider: ManagedScriptProvider;
  enabled: boolean;
  placement: ManagedScriptPlacement;
  src?: string;
  async?: boolean;
  defer?: boolean;
  crossOrigin?: 'anonymous' | 'use-credentials';
  attributes?: Record<string, string>;
  inlineCode?: string;
  /** CSS selector checked before inserting to prevent duplicate script tags in DOM. */
  dedupeSelector?: string;
}

export interface AnalyticsEventSink {
  id: string;
  trackEvent: (
    eventName: string,
    params?: Record<string, string | number | boolean>,
  ) => void | Promise<void>;
}

export interface AnalyticsRegistryConfig {
  gtmContainerId: string;
  enabled: boolean;
  scripts: readonly ManagedAnalyticsScript[];
}

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
    __arkAnalyticsInjected?: Record<string, boolean>;
  }
}

function readOptionalEnv(key: string): string | undefined {
  try {
    const metaEnv = (import.meta as ImportMeta & { env?: Record<string, string | undefined> }).env;
    if (metaEnv && typeof metaEnv[key] === 'string' && metaEnv[key]!.trim() !== '') {
      return metaEnv[key]!.trim();
    }
  } catch {
    // Non-Vite Node runtime fallback below
  }
  if (typeof process !== 'undefined' && process.env && typeof process.env[key] === 'string') {
    const value = process.env[key]!.trim();
    if (value !== '') return value;
  }
  return undefined;
}

function sanitizeContainerId(rawId: string | undefined, fallback: string): string {
  if (rawId && /^[A-Za-z0-9_-]+$/.test(rawId)) {
    return rawId;
  }
  return fallback;
}

function escapeHtmlAttr(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

export const GTM_CONTAINER_ID: string = sanitizeContainerId(
  readOptionalEnv('VITE_GTM_ID'),
  'GTM-T7CPQ5S4',
);

const ANALYTICS_ENABLED: boolean = readOptionalEnv('VITE_ANALYTICS_ENABLED') !== 'false';

/**
 * Central script registry — add, disable, or reorder Tag Manager and analytics scripts here.
 */
export const ANALYTICS_CONFIG: AnalyticsRegistryConfig = {
  gtmContainerId: GTM_CONTAINER_ID,
  enabled: ANALYTICS_ENABLED,
  scripts: [
    {
      id: 'google-tag-manager-loader',
      label: `Google Tag (${GTM_CONTAINER_ID})`,
      provider: 'gtm',
      enabled: ANALYTICS_ENABLED,
      placement: 'head-start',
      src: `https://www.googletagmanager.com/gtm.js?id=${GTM_CONTAINER_ID}`,
      async: true,
      dedupeSelector: `script[src*="googletagmanager.com/gtm.js?id=${GTM_CONTAINER_ID}"]`,
    },
    {
      id: 'google-tag-manager-bootstrap',
      label: 'Google Tag dataLayer & gtag() bootstrap',
      provider: 'gtag',
      enabled: ANALYTICS_ENABLED,
      placement: 'head-start',
      inlineCode: [
        'window.dataLayer = window.dataLayer || [];',
        'function gtag(){dataLayer.push(arguments);}',
        "gtag('js', new Date());",
      ].join('\n      '),
      dedupeSelector: 'script[data-ark-script-id="google-tag-manager-bootstrap"]',
    },
    // Add additional analytics or consent scripts below:
    // {
    //   id: 'custom-analytics-script',
    //   label: 'Example Analytics',
    //   provider: 'custom',
    //   enabled: false,
    //   placement: 'head-end',
    //   src: 'https://example.com/analytics.js',
    //   defer: true,
    // },
  ],
};

function renderScriptTagHtml(entry: ManagedAnalyticsScript): string {
  const attrs: string[] = [];
  if (entry.async) attrs.push('async');
  if (entry.defer) attrs.push('defer');
  if (entry.src) attrs.push(`src="${escapeHtmlAttr(entry.src)}"`);
  if (entry.crossOrigin) attrs.push(`crossorigin="${escapeHtmlAttr(entry.crossOrigin)}"`);
  attrs.push(`data-ark-script-id="${escapeHtmlAttr(entry.id)}"`);

  if (entry.attributes) {
    for (const [key, val] of Object.entries(entry.attributes)) {
      if (/^[A-Za-z_:][A-Za-z0-9_.:-]*$/.test(key)) {
        attrs.push(`${key}="${escapeHtmlAttr(val)}"`);
      }
    }
  }

  const attrString = attrs.join(' ');
  if (entry.inlineCode) {
    return `    <script ${attrString}>\n      ${entry.inlineCode}\n    </script>`;
  }
  return `    <script ${attrString}></script>`;
}

/**
 * Renders enabled scripts for a specific HTML insertion point.
 */
export function buildAnalyticsScriptsHtml(
  placement: ManagedScriptPlacement,
  config: AnalyticsRegistryConfig = ANALYTICS_CONFIG,
): string {
  if (!config.enabled) return '';
  return config.scripts
    .filter((entry) => entry.enabled && entry.placement === placement)
    .map(renderScriptTagHtml)
    .join('\n');
}

function isGoogleTagAlreadyInHtml(html: string, containerId: string): boolean {
  return (
    html.includes(`googletagmanager.com/gtm.js?id=${containerId}`) ||
    html.includes('data-ark-script-id="google-tag-manager-loader"')
  );
}

/**
 * Idempotently injects configured scripts into raw HTML strings during Vite serve/build.
 * Guarantees `head-start` scripts appear immediately after `<head>` and at most once per page.
 */
export function injectAnalyticsScriptsIntoHtml(
  html: string,
  config: AnalyticsRegistryConfig = ANALYTICS_CONFIG,
): string {
  if (!config.enabled) return html;

  const hasGoogleTag = isGoogleTagAlreadyInHtml(html, config.gtmContainerId);

  const filterEntry = (entry: ManagedAnalyticsScript, targetPlacement: ManagedScriptPlacement) => {
    if (!entry.enabled || entry.placement !== targetPlacement) return false;
    if (hasGoogleTag && (entry.provider === 'gtm' || entry.provider === 'gtag')) {
      return false;
    }
    return !html.includes(`data-ark-script-id="${entry.id}"`);
  };

  let nextHtml = html;

  const headStartMarkup = config.scripts
    .filter((entry) => filterEntry(entry, 'head-start'))
    .map(renderScriptTagHtml)
    .join('\n');

  if (headStartMarkup) {
    nextHtml = nextHtml.replace(/<head(\b[^>]*)>/i, (match) => `${match}\n${headStartMarkup}`);
  }

  const headEndMarkup = config.scripts
    .filter((entry) => filterEntry(entry, 'head-end'))
    .map(renderScriptTagHtml)
    .join('\n');

  if (headEndMarkup) {
    nextHtml = nextHtml.replace(/<\/head>/i, (match) => `${headEndMarkup}\n  ${match}`);
  }

  const bodyEndMarkup = config.scripts
    .filter((entry) => filterEntry(entry, 'body-end'))
    .map(renderScriptTagHtml)
    .join('\n');

  if (bodyEndMarkup) {
    nextHtml = nextHtml.replace(/<\/body>/i, (match) => `${bodyEndMarkup}\n  ${match}`);
  }

  return nextHtml;
}

/**
 * Shared Vite plugin consumed by both root `/vite.config.ts` and `/research-dashboard/vite.config.ts`.
 */
export function arkAnalyticsHtmlPlugin(config: AnalyticsRegistryConfig = ANALYTICS_CONFIG): {
  name: string;
  transformIndexHtml: (html: string) => string;
} {
  return {
    name: 'ark-centralized-analytics',
    transformIndexHtml(html: string): string {
      return injectAnalyticsScriptsIntoHtml(html, config);
    },
  };
}

function isEntryPresentInDom(doc: Document, entry: ManagedAnalyticsScript): boolean {
  if (doc.querySelector(`script[data-ark-script-id="${entry.id}"]`)) {
    return true;
  }
  if (entry.dedupeSelector && doc.querySelector(entry.dedupeSelector)) {
    return true;
  }
  if (entry.provider === 'gtm' && doc.querySelector('script[src*="googletagmanager.com/gtm.js"]')) {
    return true;
  }
  if (entry.src && doc.querySelector(`script[src="${entry.src}"]`)) {
    return true;
  }
  return false;
}

function createScriptElement(doc: Document, entry: ManagedAnalyticsScript): HTMLScriptElement {
  const script = doc.createElement('script');
  script.setAttribute('data-ark-script-id', entry.id);
  if (entry.async) script.async = true;
  if (entry.defer) script.defer = true;
  if (entry.src) script.src = entry.src;
  if (entry.crossOrigin) script.crossOrigin = entry.crossOrigin;

  if (entry.attributes) {
    for (const [key, val] of Object.entries(entry.attributes)) {
      script.setAttribute(key, val);
    }
  }

  if (entry.inlineCode) {
    script.textContent = entry.inlineCode;
  }
  return script;
}

/**
 * Idempotently ensures all enabled Tag Manager and analytics scripts exist in the browser DOM.
 * If Vite build-time injection already placed them immediately after `<head>`, this performs
 * zero duplicate insertions while still hydrating any runtime-added scripts.
 */
export function injectAnalyticsScripts(
  config: AnalyticsRegistryConfig = ANALYTICS_CONFIG,
): string[] {
  if (typeof window === 'undefined' || typeof document === 'undefined' || !config.enabled) {
    return [];
  }

  window.__arkAnalyticsInjected = window.__arkAnalyticsInjected || {};
  const insertedIds: string[] = [];

  const head = document.head || document.getElementsByTagName('head')[0];
  const body = document.body;

  // Track ordered insertion cursor at the very top of <head> so multiple head-start tags
  // preserve exact registry order immediately inside <head>.
  let headStartAnchor: ChildNode | null = head ? head.firstChild : null;

  for (const entry of config.scripts) {
    if (!entry.enabled) continue;
    if (window.__arkAnalyticsInjected[entry.id] || isEntryPresentInDom(document, entry)) {
      window.__arkAnalyticsInjected[entry.id] = true;
      continue;
    }

    const scriptEl = createScriptElement(document, entry);

    if (entry.placement === 'head-start' && head) {
      head.insertBefore(scriptEl, headStartAnchor);
      headStartAnchor = scriptEl.nextSibling;
    } else if (entry.placement === 'head-end' && head) {
      head.appendChild(scriptEl);
    } else if (entry.placement === 'body-end' && body) {
      body.appendChild(scriptEl);
    } else if (head) {
      head.appendChild(scriptEl);
    }

    window.__arkAnalyticsInjected[entry.id] = true;
    insertedIds.push(entry.id);
  }

  return insertedIds;
}

const registeredSinks = new Map<string, AnalyticsEventSink>();

/**
 * Registers external analytics sinks (e.g., Firebase Analytics in `/main.tsx`) without
 * introducing third-party SDK dependencies into `/analytics.ts` or `/research-dashboard`.
 */
export function registerAnalyticsSink(sink: AnalyticsEventSink): void {
  registeredSinks.set(sink.id, sink);
}

/**
 * Emits a unified analytics event to Google Tag (`gtag` / `dataLayer`) and registered sinks.
 */
export function trackAnalyticsEvent(
  eventName: string,
  params?: Record<string, string | number | boolean>,
): void {
  if (typeof window === 'undefined' || !ANALYTICS_CONFIG.enabled) return;

  window.dataLayer = window.dataLayer || [];
  if (typeof window.gtag === 'function') {
    window.gtag('event', eventName, params ?? {});
  } else {
    window.dataLayer.push({ event: eventName, ...(params ?? {}) });
  }

  for (const sink of registeredSinks.values()) {
    try {
      void sink.trackEvent(eventName, params);
    } catch {
      // Ignore blocked analytics sinks
    }
  }
}

/**
 * Convenience helper for SPA route transitions (`/` -> `/research` -> `/research/dashboard`).
 */
export function trackAnalyticsPageView(pagePath: string, pageTitle?: string): void {
  trackAnalyticsEvent('page_view', {
    page_path: pagePath,
    ...(pageTitle ? { page_title: pageTitle } : {}),
  });
}
