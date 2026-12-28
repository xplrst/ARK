# Changelog

All notable changes to **Agentic Research Kit (`ARK`)** are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

---

## [Unreleased]

### Added
- **Drag-and-Drop Standalone `/research-dashboard` Packaging (`research-dashboard/lib/{pricing,tokenEstimator,analytics}.ts`, `research-dashboard/README.md`, `research-dashboard/INSTALL.md`, `research-dashboard/.env.example`):** Decoupled `research-dashboard/` from all parent-directory imports (`../../logger/*`, `../../theme`, `../analytics.ts`), removed `../` entries from `tsconfig.json` and `vite.config.ts`, defaulted Vite output to `./dist` (overridable via `ARK_OUT_DIR`), made Google Tag Manager (`VITE_ARK_GTM_ID`) and `<link rel="canonical">` (`VITE_ARK_CANONICAL_URL`) opt-in, generalized host-specific labels/placeholders, and added standalone `README.md`, `.env.example`, and `INSTALL.md` with manual framework guides plus a copy-paste AI Agent install prompt. Root `package.json` `build:research` now supplies this repository's `ARK_OUT_DIR`, `VITE_ARK_GTM_ID`, and `VITE_ARK_CANONICAL_URL`.
- **Site Icons, Asset Structure, Crawlability & Privacy Policy Compliance (`/assets/favicon/*`, `/assets/images/*`, `/public/robots.txt`, `/public/sitemap.xml`, `/components/PrivacyPolicy.tsx`):** Organized hero/topology visuals under `/assets/images/` and generated an SVG brand icon (`favicon.svg`), 3-resolution (`16x16`, `32x32`, `48x48`) `favicon.ico`, PNG icons (`16x16`, `32x32`, `48x48`, `96x96`, `180x180` Apple Touch Icon, `192x192`, `512x512`), and lossless WebP variants (`32x32`, `96x96`, `192x192`, `512x512`) under `/assets/favicon/` (copied to `dist/assets/favicon/` at build time), wired canonical URLs, `<link rel="icon">`, Twitter card, and `WebApplication` JSON-LD into `index.html` and `research-dashboard/index.html`, added `robots.txt` and `sitemap.xml` targeting `https://agentic-research-kit.web.app`, and added a footer-linked `/privacy` Privacy Policy page disclosing static Spark hosting, Google Tag Manager (`GTM-T7CPQ5S4`), SHA-256 `prompt_hash` redaction, and user opt-out controls.
- **Centralized Tag Manager & Analytics Script Engine (`/analytics.ts`):** Added a single-source-of-truth analytics registry (`GTM-T7CPQ5S4`, `ANALYTICS_CONFIG`, `arkAnalyticsHtmlPlugin()`, `injectAnalyticsScripts()`, `trackAnalyticsPageView()`) paralleling `/theme.ts`, dynamically injecting one deduplicated Google Tag (`gtm.js` + `dataLayer`/`gtag` bootstrap) immediately after `<head>` across both root (`/`) and standalone observatory (`/research`) surfaces while unifying SPA route transitions with Firebase Analytics.
- **Firebase Spark Plan Hosting & Client Integration (`/firebase.json`, `/firebase-config.json`, `/firebase-config.ts`, `/.firebaserc`, `/firestore.rules`):** Integrated project `agentic-research-kit` using the modular Firebase SDK (`firebase`) configured strictly for Spark Plan static hosting (`dist/`), immutable CDN cache headers for `/assets/**` and `/research/assets/**`, `no-cache` headers for `/index.html` and `/research/data/**`, same-origin iframe CSP framing (`SAMEORIGIN`), lazy non-blocking Firebase Analytics (`isSupported()`), Vite vendor chunk splitting (`vite.config.ts`), and zero-trust default-deny `firestore.rules` (`0` Firestore reads/writes/compute).
- **2026-12-14 Session Telemetry Capture (`data/runs.jsonl`, `data/runs.json`, `research-dashboard/data/syncedSnapshot.ts`):** Recorded sanitized `[PENDING_RUN]` session traces (`26`+ traces verified with SHA-256 `prompt_hash` digests and zero observed metric fabrication).

### Changed
- **SEO, Lighthouse, Zero-Error & Documentation Governance (`AGENTS.md`, `templates/AGENTS.template.md`, `skills/landing-page/*`, `skills/ark/documentation-changelog-maintainer/SKILL.md`):** Updated `Frontend_Landing_Architect` and `Technical_Copywriter` personas plus `seo-geo-structured-data`, `seo-geo-first-principles`, `lighthouse-100`, `lighthouse-100-perf`, `zero-error-react-firebase-build`, `zero-error-nextjs-firebase-build`, and `documentation-changelog-maintainer` `SKILL.md` specs to require maintaining `favicon.svg`, `favicon.ico`, `robots.txt`, `sitemap.xml`, and a `/privacy` Privacy Policy route across changes.
- **Dependency Alignment, Node `>=24.12.0` Engines & `allowScripts` Policy (`package.json`, `research-dashboard/package.json`):** Aligned `"engines": { "node": ">=24.12.0", "npm": ">=10.0.0" }` across root and `research-dashboard/`, updated direct dependencies to current versions (`firebase@^13.5.1`, `vite@^8.4.4`, `lucide-react@^1.92.0`, `@types/react@^19.3.4`, `typescript@^7.0.2`), and added explicit `"allowScripts": { "@firebase/util": false, "protobufjs": false }` lifecycle denials so `npm install` on Node `24.x` completes with zero `EBADENGINE`, zero `install-scripts`, and `0` `npm audit` vulnerabilities.
- **Zero-Error & NPM Maintainability Skill Gates (`skills/landing-page/zero-error-*`, `skills/landing-page/npm-*`):** Updated `zero-error-react-firebase-build`, `zero-error-nextjs-firebase-build`, `npm-dependency-hygiene`, and `npm-package-maintainability` `SKILL.md` specs to enforce zero `EBADENGINE` warnings, explicit `"allowScripts"` lifecycle auditing, current dependency parity across workspaces, and clean `npm audit` verification.
- **Telemetry CLI Redaction & Mirror Sync (`scripts/record-run.mjs`, `scripts/sync-telemetry.mjs`):** Added credential/email `redactText()` scrubbing to `record-run.mjs` matching `logger/redactor.ts`, and included `dist/research/data/` in `sync-telemetry.mjs` parity targets so production static builds stay SHA-256-identical after syncs.
- **Cross-Project `SKILL.md` & Companion Documentation Portability (`AGENTS.md`, `templates/AGENTS.template.md`, `README.md`, `AGENTIC_RESEARCH_KIT.md`, `docs/TELEMETRY_SETUP.md`, `skills/**`):** Generalized repository-specific symbol/path references across `skills/landing-page/*` and `skills/ark/*` (`spa-to-scale-react`, `m3-design-md-token-bridge`, `m3-theme-token-bridge`, `spark-quota-guard`, `firebase-auth-rules-enforcer`, `zero-error-react-firebase-build`, `documentation-changelog-maintainer`, `routing_ablation_analyzer`, `skill_pruning_auditor`, `manuscript_table_synthesizer`), standardized `name`/`description` frontmatter for `skills-manifest.json`, and updated all companion docs to match current architecture.

---

## [1.1.0] - 2026-12-14

### Added
- **Root Overview & Landing Application (`/App.tsx`, `/components/*`, `/main.tsx`, `/index.css`):** Added a Vite + React + Tailwind CSS showcase grounded in root project specifications (`README.md`, `AGENTIC_RESEARCH_KIT.md`, `AGENTIC_RESEARCH_README.md`, `TELEMETRY_SETUP.md`), featuring interactive `ObservatoryPreview`, `MethodologySection`, and `IntegrationGuide` panels alongside `/research` and `/research/dashboard` routing.
- **Systems Design Specification & Centralized Token Engine (`/DESIGN.md`, `/theme.ts`):** Added Stitch-compliant `DESIGN.md Pro` specifications and compiled centralized TypeScript constants (`ARK_THEME`, `ARK_M3_CSS_VARIABLES`, `ARK_DASHBOARD_THEME_OVERRIDES`, `applyArkThemeTokens()`) bridging root overview styles and standalone observatory dark Material Design 3 tokens.
- **Expanded Multi-Agent Governance (`/AGENTS.md`):** Formalized the **Systems Design (`DESIGN.md` → `/theme.ts`) Lifecycle Protocol**, added **`Systems_Design_Architect`** and **`Integrations_Firebase_Architect`** personas, and mapped **100%** of repository skills (`36 / 36`) to owning personas with zero orphaned files.
- **Changelog & Documentation Governance Skill (`skills/ark/documentation-changelog-maintainer/SKILL.md`):** Added a lean token-calibrated skill spec defining Keep a Changelog, SemVer alignment, and companion documentation sync rules.
- **Repository Changelog (`/CHANGELOG.md`):** Established canonical release history aligned with `package.json` (`1.1.0`) and `research-dashboard/package.json` (`1.1.0`).

### Changed
- **Skill Directory Restructure (`/skills/project-page-tool` → `/skills/landing-page`):** Renamed `/skills/project-page-tool` to `/skills/landing-page`, standardized `spa-to-static-route-architecture/SKILL.md` naming across all skill folders, and added consistent `skill_id`, `skill_path`, and `owner_persona` YAML frontmatter across all `SKILL.md` specs.
- **Systems Design Skill Specifications:** Updated `design-md-interpreter`, `m3-design-md-token-bridge`, `m3-theme-token-bridge`, `mcp-integration-architect`, `auth-entitlement-enforcer`, `research-dashboard`, and `telemetry-portability` `SKILL.md` files to cover `/DESIGN.md` creation/modification and `/theme.ts` integration.
- **Cross-Project Path & Alias Synchronization:** Updated `/airk.config.json`, `/research-dashboard/config/dashboard.config.ts`, `/components/ObservatoryPreview.tsx`, `/scripts/run-ablation.mjs`, `/templates/AGENTS.template.md`, `/README.md`, and `/AGENTS/*.md` to reference canonical `skills/landing-page/*` and `skills/ark/*` paths while retaining backward-compatible `skillPathAliases` for historical traces.
- **Standalone Root CLI Support (`scripts/ark-config.mjs`, `scripts/sync-telemetry.mjs`):** Added automatic standalone-root vs. nested `agentic-research-kit/` host detection and guarded `distDir` self-copying during `--publish`.
- **Telemetry Manifest & Observatory Bundle (`data/skills-manifest.json`, `/public/research/`):** Re-synced all indexed skills and `19` baseline routing traces across canonical JSON/NDJSON stores and `syncedSnapshot.ts`, and rebuilt the standalone `/research` bundle.

### Security & Privacy
- Maintained strict `[PENDING_RUN]` non-fabrication (explicit `null` counters for unmeasured `usageMetadata`), isomorphic SHA-256 `prompt_hash` redaction (`logger/redactor.ts`), and `skillPathAliases` resolution without altering immutable historical prompt hashes.

---

## [1.0.0] - 2026-12-13

### Added
- **Portable Logger Core (`/logger/*`):** Zero-dependency TypeScript modules (`pricing.ts`, `redactor.ts`, `tokenAccounting.ts`, `tokenEstimator.ts`, `telemetryEmitter.ts`, `index.ts`) supporting two-phase token conservation, Gemini 2.5 Flash/Pro/Flash-Lite pricing attribution, pre-flight Option A/B/C rework-risk estimation, secret scrubbing, and kill-switch gating.
- **Standalone M3 Dark Observatory (`/research-dashboard/*`):** Path-agnostic Vite + React 19 bundle (`base: './'`) featuring `KpiStrip`, `TierArchChart`, `CandidateMatrix`, `OptionEstimatorPanel`, `RunInspector`, native inline `<svg>` charts, `> 15%` prefix-cache asymmetry confound detection, and 1-click CSV, Markdown, and LaTeX `booktabs` exports.
- **Zero-Dependency CLI & Integration Templates (`/scripts/*`, `/templates/*`):** Node.js `>= 22.0.0` CLI scripts (`ark-config.mjs`, `sync-telemetry.mjs`, `record-run.mjs`, `run-ablation.mjs`) alongside `system-instruction.xml`, `AGENTS.template.md`, `SKILL.template.md`, and integration examples for Next.js, React, Vanilla JS, and Express.
- **Baseline Multi-Project Telemetry Store (`/data/*`):** Initialized canonical `RoutingRunRecord` v1.0 `runs.jsonl`, `runs.json`, and `skills-manifest.json` artifacts with offline snapshot fallback (`syncedSnapshot.ts`) and showcase fixtures (`fixtures.ts`).
- **Companion Reference Documentation:** Published `README.md`, `AGENTIC_RESEARCH_KIT.md`, `AGENTIC_RESEARCH_README.md`, `TELEMETRY_SETUP.md`, and `/AGENTS/*.md` reference manifests.

[Unreleased]: https://github.com/xplrst/ARK/compare/v1.1.0...HEAD
[1.1.0]: https://github.com/xplrst/ARK/releases/tag/v1.1.0
[1.0.0]: https://github.com/xplrst/ARK/releases/tag/v1.0.0
