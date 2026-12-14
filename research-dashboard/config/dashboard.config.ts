/**
 * [ARK CONFIG: agentic-research-kit/research-dashboard/config/dashboard.config.ts]
 * Single Configuration Source for mounting the standalone Agentic Research Kit (`ARK`) UI.
 *
 * Portability guide:
 * - Relative `./data/runs.jsonl` and `./data/skills-manifest.json` defaults work out of the box
 *   at `/research`, `/research/dashboard`, `/case-study`, or standalone host roots `/` with `base: './'`.
 * - Customize branding, host home link, project labels, and tier/architecture maps here OR at
 *   build time via `VITE_ARK_*` (with `VITE_RESEARCH_*` backward compatibility).
 */

import { ARK_DASHBOARD_THEME_OVERRIDES } from '../../theme';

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
  skillPathAliases: Record<string, string>;
  themeOverrides?: Partial<Record<string, string>>;
}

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
  basePath: metaEnv.VITE_ARK_BASE_PATH ?? metaEnv.VITE_RESEARCH_BASE_PATH ?? '/research/dashboard',
  dataUrl: metaEnv.VITE_ARK_DATA_URL ?? metaEnv.VITE_RESEARCH_DATA_URL ?? './data/runs.jsonl',
  manifestUrl:
    metaEnv.VITE_ARK_MANIFEST_URL ??
    metaEnv.VITE_RESEARCH_MANIFEST_URL ??
    './data/skills-manifest.json',
  enableFixtureFallback: true,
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
  projectLabels: {
    'personal-site': 'Personal Site',
    'xplrst-design-md': 'Design Token Studio (xplrst-design-md)',
    'design-token-studio': 'Design Token Studio',
  },
  skillPathAliases: {
    'skills/personal_site/spark-quota-guard/skill_firebase_spark_quota_guard.md':
      'skills/landing-page/spark-quota-guard/SKILL.md',
    'skills/personal_site/spark-quota-guard/SKILL.md':
      'skills/landing-page/spark-quota-guard/SKILL.md',
    'skills/project-page-tool/spark-quota-guard/SKILL.md':
      'skills/landing-page/spark-quota-guard/SKILL.md',
    'skills/personal_site/technical-recruiter-scannability/skill_technical_recruiter_scannability.md':
      'skills/landing-page/technical-recruiter-scannability/SKILL.md',
    'skills/personal_site/technical-recruiter-scannability/SKILL.md':
      'skills/landing-page/technical-recruiter-scannability/SKILL.md',
    'skills/project-page-tool/technical-recruiter-scannability/SKILL.md':
      'skills/landing-page/technical-recruiter-scannability/SKILL.md',
    'skills/personal_site/zero-error-nextjs-firebase-build/skill_zero_error_next_js_firebase_build.md':
      'skills/landing-page/zero-error-nextjs-firebase-build/SKILL.md',
    'skills/personal_site/zero-error-nextjs-firebase-build/SKILL.md':
      'skills/landing-page/zero-error-nextjs-firebase-build/SKILL.md',
    'skills/project-page-tool/zero-error-nextjs-firebase-build/SKILL.md':
      'skills/landing-page/zero-error-nextjs-firebase-build/SKILL.md',
    'skills/personal_site/nextjs-static-export-hosting/SKILL.md':
      'skills/landing-page/nextjs-static-export-hosting/SKILL.md',
    'skills/project-page-tool/nextjs-static-export-hosting/SKILL.md':
      'skills/landing-page/nextjs-static-export-hosting/SKILL.md',
    'skills/personal_site/nextjs-dev-preview-origins/SKILL.md':
      'skills/landing-page/nextjs-dev-preview-origins/SKILL.md',
    'skills/project-page-tool/nextjs-dev-preview-origins/SKILL.md':
      'skills/landing-page/nextjs-dev-preview-origins/SKILL.md',
    'skills/personal_site/spa-to-static-route-architecture/SKILL.md':
      'skills/landing-page/spa-to-static-route-architecture/SKILL.md',
    'skills/personal_site/spa-to-static-route-architecture/skill_spa_to_static_route_architecture.md':
      'skills/landing-page/spa-to-static-route-architecture/SKILL.md',
    'skills/project-page-tool/spa-to-static-route-architecture/skill_spa_to_static_route_architecture.md':
      'skills/landing-page/spa-to-static-route-architecture/SKILL.md',
    'skills/project-page-tool/spa-to-static-route-architecture/SKILL.md':
      'skills/landing-page/spa-to-static-route-architecture/SKILL.md',
    'skills/personal_site/applied-ai-systems-case-study/SKILL.md':
      'skills/landing-page/applied-ai-systems-case-study/SKILL.md',
    'skills/project-page-tool/applied-ai-systems-case-study/SKILL.md':
      'skills/landing-page/applied-ai-systems-case-study/SKILL.md',
    'skills/personal_site/agent-routing-evals-architecture/SKILL.md':
      'skills/landing-page/agent-routing-evals-architecture/SKILL.md',
    'skills/project-page-tool/agent-routing-evals-architecture/SKILL.md':
      'skills/landing-page/agent-routing-evals-architecture/SKILL.md',
    'skills/personal_site/career-coach-narrative-framing/SKILL.md':
      'skills/landing-page/career-coach-narrative-framing/SKILL.md',
    'skills/project-page-tool/career-coach-narrative-framing/SKILL.md':
      'skills/landing-page/career-coach-narrative-framing/SKILL.md',
    'skills/personal_site/seo-geo-structured-data/SKILL.md':
      'skills/landing-page/seo-geo-structured-data/SKILL.md',
    'skills/project-page-tool/seo-geo-structured-data/SKILL.md':
      'skills/landing-page/seo-geo-structured-data/SKILL.md',
    'skills/personal_site/lighthouse-100/SKILL.md':
      'skills/landing-page/lighthouse-100/SKILL.md',
    'skills/project-page-tool/lighthouse-100/SKILL.md':
      'skills/landing-page/lighthouse-100/SKILL.md',
    'skills/personal_site/lighthouse-100-performance/SKILL.md':
      'skills/landing-page/lighthouse-100-perf/SKILL.md',
    'skills/project-page-tool/lighthouse-100-perf/SKILL.md':
      'skills/landing-page/lighthouse-100-perf/SKILL.md',
    'skills/personal_site/m3-theme-token-bridge/SKILL.md':
      'skills/landing-page/m3-theme-token-bridge/SKILL.md',
    'skills/project-page-tool/m3-theme-token-bridge/SKILL.md':
      'skills/landing-page/m3-theme-token-bridge/SKILL.md',
    'skills/project-page-tool/m3-design-md-token-bridge/SKILL.md':
      'skills/landing-page/m3-design-md-token-bridge/SKILL.md',
    'skills/project-page-tool/design-md-interpreter/SKILL.md':
      'skills/landing-page/design-md-interpreter/SKILL.md',
    'skills/personal_site/npm-dependency-hygiene/SKILL.md':
      'skills/landing-page/npm-dependency-hygiene/SKILL.md',
    'skills/project-page-tool/npm-dependency-hygiene/SKILL.md':
      'skills/landing-page/npm-dependency-hygiene/SKILL.md',
    'skills/copywriting/SKILL.md': 'skills/landing-page/copywriting/SKILL.md',
    'skills/project-page-tool/copywriting/SKILL.md': 'skills/landing-page/copywriting/SKILL.md',
    'skills/research-dashboard/SKILL.md': 'skills/ark/research-dashboard/SKILL.md',
    'skills/telemetry-portability/SKILL.md': 'skills/ark/telemetry-portability/SKILL.md',
    'skills/research/routing_ablation_analyzer/SKILL.md':
      'skills/ark/routing_ablation_analyzer/SKILL.md',
    'skills/research/skill_pruning_auditor/SKILL.md':
      'skills/ark/skill_pruning_auditor/SKILL.md',
    'skills/research/manuscript_table_synthesizer/SKILL.md':
      'skills/ark/manuscript_table_synthesizer/SKILL.md',
  },
  themeOverrides: ARK_DASHBOARD_THEME_OVERRIDES,
};
