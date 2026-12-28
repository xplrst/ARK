/**
 * [ARK CONFIG: research-dashboard/config/dashboard.config.ts]
 * Single Configuration Source for the standalone, drag-and-drop Routing Observatory UI.
 *
 * Portability guide:
 * - Zero parent-directory imports — works identically when dropped into any repository.
 * - Relative `./data/runs.jsonl` and `./data/skills-manifest.json` defaults work out of the box
 *   at `/research`, `/research/dashboard`, `/case-study`, or standalone root `/` with `base: './'`.
 * - Customize branding, host home link, project labels, and tier/architecture maps here OR at
 *   build time via `VITE_ARK_*` (with `VITE_RESEARCH_*` backward compatibility).
 */

import type {
  FirestoreHubDefaults,
  FirestoreProjectProfile,
} from '../lib/firestoreAdapter';

export interface ResearchDashboardConfig {
  projectTitle: string;
  projectSubtitle: string;
  siteHomeUrl: string;
  siteHomeLabel: string;
  basePath: string;
  dataUrl: string;
  manifestUrl: string;
  enableFixtureFallback: boolean;
  tierOrder: string[];
  tierLabels: Record<string, string>;
  architectureOrder: string[];
  architectureLabels: Record<string, string>;
  modeLabels: Record<string, string>;
  /** Friendly labels for multi-project `project_tag` values in filters and badges */
  projectLabels: Record<string, string>;
  /** Optional path rename map merged before `skills-manifest.json` aliases */
  skillPathAliases: Record<string, string>;
  /** Optional central Hub Firebase config defaults for Topology 3 (`hub` mode) */
  firestoreHub?: FirestoreHubDefaults;
  /** Optional pre-configured satellite projects (Topology 1 `direct` or Topology 3 `hub`) */
  firestoreProjects: FirestoreProjectProfile[];
  /** Optional runtime CSS custom property overrides synced onto `:root` */
  themeOverrides?: Partial<Record<string, string>>;
}

/**
 * Built-in M3 Dark Theme accent & typography overrides mirroring `styles/tokens.css`.
 * Edit values here or override `--md-sys-color-*` in your host stylesheet.
 */
const DEFAULT_DASHBOARD_THEME_OVERRIDES: Partial<Record<string, string>> = {
  '--md-sys-color-primary': '#a8c7fa',
  '--md-sys-color-on-primary': '#062e6f',
  '--md-sys-color-primary-container': '#0842a0',
  '--md-sys-color-secondary': '#7fcfff',
  '--md-sys-color-tertiary': '#6dd58c',
  '--md-sys-color-success': '#6dd58c',
  '--md-sys-color-warning': '#fdd663',
  '--md-sys-color-error': '#f2b8b5',
  '--font-sans': '"DM Sans", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
  '--font-mono': '"JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace',
};

const metaEnv: Record<string, string | undefined> =
  typeof import.meta !== 'undefined'
    ? ((import.meta as unknown as { env?: Record<string, string | undefined> }).env ?? {})
    : {};

export const DASHBOARD_CONFIG: ResearchDashboardConfig = {
  projectTitle:
    metaEnv.VITE_ARK_TITLE ??
    metaEnv.VITE_RESEARCH_TITLE ??
    'Agentic Research Kit (ARK) · Routing Observatory',
  projectSubtitle:
    metaEnv.VITE_ARK_SUBTITLE ??
    'Portable multi-project telemetry workbench for agent skill selection, route-tier token accounting, and pre-flight Option A/B/C budgets.',
  siteHomeUrl: metaEnv.VITE_ARK_HOME_URL ?? metaEnv.VITE_RESEARCH_HOME_URL ?? '/',
  siteHomeLabel:
    metaEnv.VITE_ARK_HOME_LABEL ?? metaEnv.VITE_RESEARCH_HOME_LABEL ?? '← Return to App',
  basePath: metaEnv.VITE_ARK_BASE_PATH ?? metaEnv.VITE_RESEARCH_BASE_PATH ?? '/research',
  dataUrl: metaEnv.VITE_ARK_DATA_URL ?? metaEnv.VITE_RESEARCH_DATA_URL ?? './data/runs.jsonl',
  manifestUrl:
    metaEnv.VITE_ARK_MANIFEST_URL ??
    metaEnv.VITE_RESEARCH_MANIFEST_URL ??
    './data/skills-manifest.json',
  enableFixtureFallback: metaEnv.VITE_ARK_FIXTURE_FALLBACK !== 'false',
  tierOrder: ['route_1', 'route_2', 'route_3'],
  tierLabels: {
    route_1: 'Route 1 · Fast Static',
    route_2: 'Route 2 · Balanced Multi-Skill',
    route_3: 'Route 3 · Full Deep Audit',
  },
  architectureOrder: ['markdown', 'skill_md', 'persona_selection', 'xml'],
  architectureLabels: {
    markdown: 'Markdown',
    skill_md: 'SKILL.md',
    persona_selection: 'Persona Routing',
    xml: 'XML Structured',
  },
  modeLabels: {
    CODE_AND_ARCHITECTURE_MODE: 'Code & Architecture',
    CONTENT_TRANSLATION_MODE: 'Content & Career Copy',
    RESEARCH_EVAL_MODE: 'Empirical Ablation',
    DEFAULT_MODE: 'Standard Routing',
  },
  /**
   * Map raw `project_tag` values in `runs.jsonl` to display names, e.g.:
   * { 'my-app': 'My App', 'docs-site': 'Docs Site' }
   */
  projectLabels: {},
  /**
   * Optional skill-path rename map for historical traces.
   * When using `skills-manifest.json`, aliases in the manifest merge automatically.
   */
  skillPathAliases: {},
  /**
   * Optional central Hub Firebase defaults for Topology 3 (`hub` mode).
   * Populated via build-time `VITE_ARK_HUB_PROJECT_ID` (left blank when unused).
   */
  firestoreHub: metaEnv.VITE_ARK_HUB_PROJECT_ID
    ? {
        projectId: metaEnv.VITE_ARK_HUB_PROJECT_ID,
        databaseId: metaEnv.VITE_ARK_HUB_DATABASE_ID || undefined,
        apiKey: metaEnv.VITE_ARK_HUB_API_KEY || undefined,
      }
    : undefined,
  /**
   * Optional pre-configured Firestore project profiles (Topology 1 `direct` or Topology 3 `hub`).
   * Users can also add/edit/toggle connections interactively via the Firestore Projects drawer.
   */
  firestoreProjects: [],
  themeOverrides: DEFAULT_DASHBOARD_THEME_OVERRIDES,
};
