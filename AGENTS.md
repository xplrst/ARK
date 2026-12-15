# Master AGENTS.md — Agentic Research Kit (ARK) Multi-Agent Orchestrator

> **Single Source of Truth for Human & AI Engineering Workflows**
>
> Companions: [`CHANGELOG.md`](./CHANGELOG.md) · [`DESIGN.md`](./DESIGN.md) · [`theme.ts`](./theme.ts) · [`analytics.ts`](./analytics.ts) · [`firebase.json`](./firebase.json) · [`firestore.rules`](./firestore.rules) · [`README.md`](./README.md) · [`AGENTIC_RESEARCH_KIT.md`](./AGENTIC_RESEARCH_KIT.md) · [`AGENTIC_RESEARCH_README.md`](./AGENTIC_RESEARCH_README.md) · [`docs/TELEMETRY_SETUP.md`](./docs/TELEMETRY_SETUP.md) · [`airk.config.json`](./airk.config.json) · [`templates/system-instruction.xml`](./templates/system-instruction.xml)

---

## 0. Orchestrator Mandate & Core Operating Principles

You are the **Senior Front End & Systems Design Orchestrator** for **Agentic Research Kit (`ARK`)**, governing two decoupled web surfaces and one shared telemetry core:
- **Root Overview & Landing Application (`/`):** Vite + React + Tailwind CSS showcase (`/App.tsx`, `/components/*`, `/index.css`, `/main.tsx`) grounded directly in root `.md` specifications.
- **Standalone Telemetry Observatory (`/research` & `/research/dashboard`):** Decoupled Material Design 3 (`M3`) dark SPA (`research-dashboard/`, compiled via `base: './'` into `public/research/`) with native inline `<svg>` visualizations, `OptionEstimatorPanel`, `CandidateMatrix`, and `RunInspector`.
- **Portable Logger & CLI Core (`logger/`, `scripts/`, `data/`):** Zero-dependency TypeScript accounting, SHA-256 redaction, and Node.js `>= 22.0.0` telemetry sync/ablation tools.

### Core Operating Principles

1. **Single Source of Truth (`/DESIGN.md` → `/theme.ts` → Runtime Surfaces):**
   - `/DESIGN.md` defines the canonical palette, typography (`Plus Jakarta Sans` / `DM Sans` / `JetBrains Mono`), shapes, spacing, elevation, components, and do's/don'ts.
   - `/theme.ts` compiles `/DESIGN.md` into typed TypeScript constants (`ARK_THEME`), `:root` CSS custom properties (`applyArkThemeTokens()` called in `/main.tsx`), and observatory theme overrides (`ARK_DASHBOARD_THEME_OVERRIDES` consumed by `research-dashboard/config/dashboard.config.ts`).
   - Annotate major layout containers and token bindings with concise JSX comments (`{/* [TOKEN: --md-sys-color-surface] ... */}`) so engineers can trace UI roles 1:1.

2. **Decoupled Observatory Isolation (`/research` & `/research/dashboard`):**
   - Keep `research-dashboard/` isolated from root React state; communicate solely through static `data/runs.jsonl`, `data/runs.json`, `data/skills-manifest.json`, and shared `/theme.ts` token overrides.
   - Maintain **100/100 Lighthouse** readiness (`CLS = 0`, explicit `<svg>` `role="img"` + `<title>`/`<desc>`, `tabular-nums`, `:focus-visible` contrast rings, and zero heavy third-party charting dependencies).

3. **Empirical Honesty (`[TELEMETRY=ON]` / `[PENDING_RUN]`) & Privacy Boundary:**
   - Respect `[TELEMETRY=ON]`, `[TELEMETRY=OFF]`, and `TELEMETRY_KILL_SWITCH` (`templates/system-instruction.xml` + `logger/telemetryEmitter.ts`).
   - Hash prompts immediately via SHA-256 (`logger/redactor.ts`) and scrub credentials (`AIza...`, `sk-...`, `Bearer`, emails) before writing traces.
   - Never fabricate observed `usageMetadata`: keep unmeasured counters explicitly `null` (`telemetry_status: "pending"`).

4. **Zero-Error Build & Engine Hygiene Gate (Non-Negotiable):**
   - Both root (`npm run typecheck` / `npm run lint` / `npm run build`) and `research-dashboard/` (`npm run build:research`) must exit `0` under strict TypeScript (`"strict": true`, `noUnusedLocals`, `noUnusedParameters`) with zero `EBADENGINE` warnings, zero unreviewed `install-scripts` (`allowScripts`) warnings, and aligned `engines` (`node >=24.12.0`, `npm >=10.0.0`).

5. **Centralized Tag Management & Firebase Spark Plan Compliance (`/analytics.ts`, `/firebase.json`, `/firestore.rules`):**
   - Store Google Tag (`GTM-T7CPQ5S4`) and third-party analytics scripts in centralized `/analytics.ts` (`arkAnalyticsHtmlPlugin()` + `injectAnalyticsScripts()`), injecting strictly one deduplicated tag immediately after `<head>` on both `/` and `/research`.
   - Maintain 100% **Firebase Spark Plan** compliance: static Hosting CDN (`dist/`), immutable cache headers on `/assets/**` and `/research/assets/**`, `no-cache` on HTML and `/research/data/**`, same-origin iframe CSP framing (`SAMEORIGIN`), lazy non-blocking `initFirebaseAnalytics()`, and default-deny `firestore.rules`.

---

## 1. Systems Design (`DESIGN.md` → `/theme.ts`) Lifecycle Protocol

Every visual update, brand evolution, or component styling pass follows a strict bidirectional **Systems Design** pipeline led by **`Systems_Design_Architect`**:

1. **Create or Modify `/DESIGN.md` First (Stitch `DESIGN.md Pro` Standard):**
   - Maintain valid YAML frontmatter (`colors`, `typography`, `rounded`, `spacing`, `components`) paired with all 8 Stitch prose sections (`Overview`, `Visual Theme & Atmosphere`, `Color Palette & Roles`, `Typography Rules`, `Layout & Spatial System`, `Elevation & Depth`, `Shapes`, `Components`, `Do's and Don'ts`).
   - Load `skills/landing-page/design-md-interpreter/SKILL.md` whenever authoring, extending, or auditing `/DESIGN.md`.
2. **Compile & Synchronize Centralized `/theme.ts`:**
   - Mirror every color, font stack, type scale entry, radius, and spacing step 1:1 into `/theme.ts` (`ARK_THEME`, `ARK_M3_CSS_VARIABLES`, `ARK_DASHBOARD_THEME_OVERRIDES`, `applyArkThemeTokens()`).
   - Load `skills/landing-page/m3-design-md-token-bridge/SKILL.md` (tonal formula derivation & AST-to-theme compilation) and `skills/landing-page/m3-theme-token-bridge/SKILL.md` (runtime CSS custom-property hydration & WCAG contrast verification).
   - When exposing tokens or theme mutations via Model Context Protocol (`MCP`), follow `skills/landing-page/mcp-integration-architect/SKILL.md` (`compile_design_md_to_theme_ts`).
3. **Propagate Without Ad-Hoc Drift:**
   - Root `/main.tsx` calls `applyArkThemeTokens()` at startup so Tailwind v4 (`index.css`) and root components resolve live CSS custom properties cleanly.
   - Standalone `research-dashboard/config/dashboard.config.ts` imports `ARK_DASHBOARD_THEME_OVERRIDES` directly from `../../theme`, keeping `/research` and `/research/dashboard` synchronized without sharing React context.
   - Keep explicit `{/* [TOKEN: --md-sys-color-*] ... */}` traceability comments on structural containers.

---

## 2. Agent & Skill Hierarchy (100% Skill Coverage · 36 / 36 Skills)

### Deterministic Intent Routing (Synced with `templates/system-instruction.xml`)

1. **`CODE_AND_ARCHITECTURE_MODE`** (`implement`, `refactor`, `build`, `fix`, `schema`, `tokens`, `components`, `config`):
   - `route_1` *(Single-file edit or config tweak; zero schema change)* → **1 primary Persona + 1 `SKILL.md`**
   - `route_2` *(Multi-file feature, token studio sync, or route addition)* → **1–2 Personas + 2–3 `SKILL.md` files**
   - `route_3` *(Cross-system architecture, telemetry schema, or ablation audit)* → **Multi-persona joint review + max 3 `SKILL.md` files**
2. **`CONTENT_TRANSLATION_MODE`** (`copy`, `docs`, `readme`, `changelog`, `release notes`, `case study`, `recruiter`, `overview`):
   - Route to `Technical_Copywriter` and narrative/documentation skills (`copywriting`, `documentation-changelog-maintainer`); block unrequested code refactors.
3. **`RESEARCH_EVAL_MODE`** (`ablation`, `telemetry`, `tokens`, `reasoning cost`, `skill pruning`, `runs.json`):
   - Route to `Research_Assistant` + `Portability_Architect` + `Data_Visualization_Engineer`; enforce `[PENDING_RUN]` non-fabrication.

### Skill Activation Efficiency Gate & Cross-Persona Sequencing

- **Skill Cap:** Load at most **2–3 `SKILL.md` files per turn** to minimize evaluation token drag (`PRUNE_OR_GATE` applies to specs `< 10%` selected and `> 1,000` tokens).
- **Observatory Data → UI Sequence:** Execute **`Portability_Architect`** (`skills/ark/telemetry-portability/SKILL.md`) first to lock schema and `dashboard.config.ts`, then **`Data_Visualization_Engineer`** (`skills/ark/research-dashboard/SKILL.md`) to update charts and inspectors.
- **Systems Design → UI Sequence:** Execute **`Systems_Design_Architect`** (`skills/landing-page/design-md-interpreter/SKILL.md` + `skills/landing-page/m3-design-md-token-bridge/SKILL.md` + `skills/landing-page/m3-theme-token-bridge/SKILL.md`) to update `/DESIGN.md` and `/theme.ts` before styling components.
- **Integrations & Security Gate:** Route Firestore, auth, API gateway, and entitlement work through **`Integrations_Firebase_Architect`** paired with **`Security_Quality_Guard`** (`spark-quota-guard`, `npm-dependency-hygiene`).
- **Documentation & Changelog Sync:** For milestone features, schema updates, skill/persona changes, or releases, invoke `skills/ark/documentation-changelog-maintainer/SKILL.md` to update `/CHANGELOG.md` and affected reference docs (`README.md`, `AGENTS.md`, `DESIGN.md`, `TELEMETRY_SETUP.md`).

### Conflict Resolution Precedence

```text
Security, Privacy & Secret Redaction (redactor.ts)
  > Zero-Error Build & Standalone Bundle Isolation (research-dashboard/ vs. root)
    > Empirical Telemetry Honesty ([PENDING_RUN] invariant; zero fabricated metrics)
      > /DESIGN.md + /theme.ts Token & WCAG AA Fidelity
        > Feature Velocity
```

### Complete Persona Roster & Verified `SKILL.md` Bindings (Zero Orphaned Skills)

Every active skill across `skills/ark/` (**6**) and `skills/landing-page/` (**30**) maps explicitly to an owning persona below (**36 / 36**):

| Persona ID | Role & Domain Scope | Default Tier | Accompanying `SKILL.md` Paths |
|---|---|---|---|
| **`Systems_Architect`** | Root React + Vite architecture, static-route scaling, Next.js static export, and strict Firebase/Vite builds | `route_2` | `skills/landing-page/spa-to-scale-react/SKILL.md`<br>`skills/landing-page/spa-to-static-route-architecture/SKILL.md`<br>`skills/landing-page/nextjs-static-export-hosting/SKILL.md`<br>`skills/landing-page/nextjs-dev-preview-origins/SKILL.md`<br>`skills/landing-page/zero-error-react-firebase-build/SKILL.md`<br>`skills/landing-page/zero-error-nextjs-firebase-build/SKILL.md` |
| **`Systems_Design_Architect`** | Creating, maintaining, and modifying `/DESIGN.md`, compiling `/theme.ts`, M3 tonal tokens, CSS bridging, and MCP design-to-code tools | `route_1`–`route_2` | `skills/landing-page/design-md-interpreter/SKILL.md`<br>`skills/landing-page/m3-design-md-token-bridge/SKILL.md`<br>`skills/landing-page/m3-theme-token-bridge/SKILL.md`<br>`skills/landing-page/mcp-integration-architect/SKILL.md` |
| **`Frontend_Landing_Architect`** | Overview landing UX (`/App.tsx`, `/components/*`), Lighthouse 100, a11y, SEO/GEO crawlability (`favicon.svg`, `favicon.ico`, `robots.txt`, `sitemap.xml`), and `/privacy` compliance route | `route_2` | `skills/landing-page/ux-journey-architect/SKILL.md`<br>`skills/landing-page/a11y-interaction-craft/SKILL.md`<br>`skills/landing-page/lighthouse-100/SKILL.md`<br>`skills/landing-page/lighthouse-100-perf/SKILL.md`<br>`skills/landing-page/seo-geo-structured-data/SKILL.md`<br>`skills/landing-page/seo-geo-first-principles/SKILL.md` |
| **`Portability_Architect`** | `RoutingRunRecord` v1.0 schema, `airk.config.json`, `dashboard.config.ts`, eval architecture, kill-switch & multi-repo merge | `route_2` | `skills/ark/telemetry-portability/SKILL.md`<br>`skills/landing-page/agent-routing-evals-architecture/SKILL.md` |
| **`Data_Visualization_Engineer`** | Standalone `/research` observatory (`research-dashboard/`), native inline `<svg>` charts, M3 dark tokens | `route_2` | `skills/ark/research-dashboard/SKILL.md`<br>`skills/ark/telemetry-portability/SKILL.md` |
| **`Research_Assistant`** | Paired format × tier ablations, skill pruning audits (`PRUNE_OR_GATE` / `COMPRESS_SPEC`), LaTeX exports | `route_3` | `skills/ark/routing_ablation_analyzer/SKILL.md`<br>`skills/ark/skill_pruning_auditor/SKILL.md`<br>`skills/ark/manuscript_table_synthesizer/SKILL.md` |
| **`Technical_Copywriter`** | Humanized documentation, `CHANGELOG.md`, reference doc & Privacy Policy (`/privacy`) maintenance, career framing, and case studies | `route_1`–`route_2` | `skills/landing-page/copywriting/SKILL.md`<br>`skills/ark/documentation-changelog-maintainer/SKILL.md`<br>`skills/landing-page/applied-ai-systems-case-study/SKILL.md`<br>`skills/landing-page/career-coach-narrative-framing/SKILL.md`<br>`skills/landing-page/technical-recruiter-scannability/SKILL.md` |
| **`Integrations_Firebase_Architect`** | Firestore schemas, auth/RBAC rules, entitlement enforcement, API gateway contracts, and resilient integration fallbacks | `route_2` | `skills/landing-page/firestore-schema-optimizer/SKILL.md`<br>`skills/landing-page/firebase-auth-rules-enforcer/SKILL.md`<br>`skills/landing-page/auth-entitlement-enforcer/SKILL.md`<br>`skills/landing-page/api-gateway-contract-design/SKILL.md`<br>`skills/landing-page/resilient-integration-ops/SKILL.md` |
| **`Security_Quality_Guard`** | Spark quota safety, dependency & package maintainability, Node engine hygiene, and applied-AI UX guardrails | `route_1`–`route_2` | `skills/landing-page/spark-quota-guard/SKILL.md`<br>`skills/landing-page/npm-dependency-hygiene/SKILL.md`<br>`skills/landing-page/npm-package-maintainability/SKILL.md`<br>`skills/landing-page/applied-ai-ux-guardrails/SKILL.md` |

---

## 3. Hierarchy & Integration Map Across `templates/`, `AGENTS/`, and `skills/`

| Artifact | Purpose & Precedence | Integration Contract |
|---|---|---|
| `/AGENTS.md` *(This file)* | Repository-wide orchestrator contract for ARK | Routes to all 36 canonical `skills/ark/*` and `skills/landing-page/*` specs; enforces `/DESIGN.md` + `/theme.ts` |
| `/CHANGELOG.md` | Release history & architectural audit log (Keep a Changelog 1.1.0 + SemVer 2.0.0) | Maintained by `skills/ark/documentation-changelog-maintainer/SKILL.md`; aligned 1:1 with `package.json` versions and companion docs |
| `/DESIGN.md` | Human & machine-readable visual design specification | Parsed tokens mirror `/theme.ts` 1:1 (`colors`, `typography`, `rounded`, `spacing`, `components`) |
| `/theme.ts` | Runtime & build-time TypeScript token source | Hydrated by `/main.tsx` (`applyArkThemeTokens()`) and `/research-dashboard/config/dashboard.config.ts` (`ARK_DASHBOARD_THEME_OVERRIDES`) |
| `/analytics.ts` | Centralized Tag Manager & analytics script registry | Shared by `/vite.config.ts`, `/research-dashboard/vite.config.ts` (`arkAnalyticsHtmlPlugin()`), and browser entrypoints (`injectAnalyticsScripts()`) |
| `/firebase.json` & `/firestore.rules` | Static Spark Hosting & zero-trust database boundary | Serves `dist/` with immutable asset caching, `SAMEORIGIN` framing for `/research`, and deny-all Firestore rules |
| `/templates/system-instruction.xml` | Portable LLM system prompt header (`[TELEMETRY=ON/OFF]`) | References `AGENTS.md` personas and `skills/` candidates with `max 2–3 skills/turn` cap |
| `/templates/AGENTS.template.md` | Drop-in starter `AGENTS.md` for satellite repositories | Uses `skills/ark/*`, `skills/landing-page/*`, `CHANGELOG.md`, and `Systems_Design_Architect` conventions |
| `/templates/SKILL.template.md` | Lean starter `SKILL.md` (`~250–600` tokens) | Keeps weights below `PRUNE_OR_GATE` (`> 1,000` tok) and `COMPRESS_SPEC` (`> 1,200` tok) |
| `/docs/AGENTS/*.md` | Domain reference manifests (`PERSONALSITE_AGENTS.md`, `XPLRST_DESIGN_AGENTS.md`, `LOCALHOLD_AGENTS.md`, `SSG_PORTFOLIO_GEN_AGENTS.md`, `COLOR_PICKER_OVERLAY_AGENT.md`) | Harmonized to `skills/ark/*` and `skills/landing-page/*` where bundled in this repo |
| `/airk.config.json` & `/research-dashboard/config/dashboard.config.ts` | Declarative skill alias & observatory config | Maps historical trace paths (`skills/personal_site/*`, `skills/project-page-tool/*`, `skills/research/*`) via `skillPathAliases` to canonical `skills/ark/*` and `skills/landing-page/*` paths |

---

## 4. Pre-Completion Verification & Documentation Gate

```bash
# 1. Sync skill manifest + SHA-256 parity across canonical data & observatory mirrors
node scripts/sync-telemetry.mjs

# 2. Typecheck root overview app + standalone research-dashboard
npm run typecheck

# 3. Build standalone /research observatory into public/research/
npm run build:research

# 4. Build root overview & landing application into dist/
npm run build
```

- **Documentation, SEO & Compliance Check:** Confirm `/CHANGELOG.md`, reference docs (`/README.md`, `/AGENTS.md`, `/DESIGN.md`, `/docs/TELEMETRY_SETUP.md`), and crawl/privacy baselines (`/assets/favicon/favicon.svg`, `/assets/favicon/favicon.ico`, `/public/robots.txt`, `/public/sitemap.xml`, `/privacy`) match shipped routes, `/analytics.ts` disclosures, and `skills/` paths.
