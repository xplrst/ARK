# AGENT.md — Multi-Agent Orchestrator & Skill Routing Hierarchy

This repository powers **CSS Token & WCAG Contrast Studio** across a **Demo -> Free Base Install -> Paid Pro / Platform Plugins** product lifecycle while preserving strict architectural separation between the zero-dependency developer overlay and the host React + Firebase platform.

---

## 1. Product User Flow & Funnel Architecture

Every feature decision must align with the core user journey:

```text
[1. Try Live Demo] ──▶ [2. Install Free Base] ──▶ [3. Realize Value] ──▶ [4. Upgrade to Pro / Platform Plugins]
  Interactive :root      0-dep drop-in files         Live contrast fix       Pro Studio features (cloud presets,
  sandbox + floating     (theme.ts, bootstrap.ts,    & :root export          multi-brand matrices, team sync) +
  Token Inspector        ThemeTokenInspector.tsx)    on own app              WordPress / CMS / IDE plugins
```

- **Free Base Guarantee:** The core `src/dev-tools/*` + `src/theme.ts` overlay must remain **zero-dependency, dev-friendly, ultra-minimal, and 0 KB in production builds** when `enableTokenInspector` is disabled.
- **Pro & Platform Plugins Layer:** Paid entitlements, cloud preset persistence, membership billing, and platform plugin distribution (e.g., WordPress theme token bridge, Shopify/browser/IDE extensions) live **exclusively** in the Host & Backend React Architecture layer—never inside the free base overlay bundle.

---

## 2. Two-Pillar Agent & Skill Routing Hierarchy

Route every incoming request through the orchestrator to the appropriate specialized agent(s):

```text
                            ┌──────────────────────────────────────┐
                            │          Root Orchestrator           │
                            │         AGENT.md  +  SKILL.md        │
                            └──────────────────┬───────────────────┘
                                               │
             ┌─────────────────────────────────┼─────────────────────────────────┐
             ▼                                 ▼                                 ▼
┌─────────────────────────────┐  ┌─────────────────────────────┐  ┌─────────────────────────────┐
│  PILLAR 1: UI/UX & FEATURE  │  │  PILLAR 2: BACKEND REACT    │  │   CROSS-CUTTING GATE        │
│        DEVELOPMENT          │  │        ARCHITECTURE         │  │                             │
├─────────────────────────────┤  ├─────────────────────────────┤  ├─────────────────────────────┤
│ 1A. Token Inspector Agent   │  │ 2A. Core React Architecture │  │ Quality Gate Skill          │
│  Role: Google Senior App    │  │  (Hyper-Modularization,     │  │  (TS Strict, ESLint 0-warn, │
│  Engineer, UI/UX            │  │   Firestore DB, Auth, API)  │  │   Vite 0-warn, Lighthouse,  │
│  -> .agents/skills/ui-ux/   │  │  -> .agents/skills/         │  │   Firebase Hygiene,         │
│     token-inspector/        │  │     backend-react-          │  │   npm audit 0-vuln)         │
│                             │  │     architecture/           │  │  -> .agents/skills/         │
│ 1B. Landing & Design Arch   │  │     core-architecture/      │  │     quality-gate/           │
│  Role: Google Senior Front  │  │                             │  │                             │
│  End Architect              │  │ 2B. Integrations & Payments │  │                             │
│  -> .agents/skills/ui-ux/   │  │  Role: Senior App           │  │                             │
│     landing-design-         │  │  Integrations, API Engineer │  │                             │
│     architecture/           │  │  (Payments, Membership,     │  │                             │
│                             │  │   Pro & Platform Plugins)   │  │                             │
│                             │  │  -> .agents/skills/         │  │                             │
│                             │  │     backend-react-          │  │                             │
│                             │  │     architecture/           │  │                             │
│                             │  │     integrations-payments-  │  │                             │
│                             │  │     membership/             │  │                             │
└─────────────────────────────┘  └─────────────────────────────┘  └─────────────────────────────┘
```

### Routing Table

| Task Domain & Trigger | Agent Persona | Skill Path | Owned Files / Boundaries |
| :--- | :--- | :--- | :--- |
| Overlay UI/UX, 2D spectrum, WCAG 2.1 math, `:root` scanner, `MutationObserver`, Structure tab (4-value spacing/arrow-stepping & Color Row), Color Tab arrow element picker, `Escape` dismissal, header cloud-save warning overlay | **Google Senior App Engineer, UI/UX** | `.agents/skills/ui-ux/token-inspector/SKILL.md` | `src/dev-tools/ThemeTokenInspector.tsx`, `src/dev-tools/StructurePanel.tsx`, `src/dev-tools/structureEngine.ts`, `src/dev-tools/spacingEngine.ts`, `src/dev-tools/bootstrap.ts`, `src/theme.ts`. **Zero** Firebase/3P deps; communicates via `dev-inspector:*` CustomEvents only. |
| Homepage & landing architecture, Lighthouse 100/100, SEO, M3 3-tier `:root` design system, Theme Manager & Preview Modal, Semantic Token Matrix (`Custom` tab), Sample Playground token badges, Secondary OKLCH Palette & Typography Generator tab, Converter & Auth Modal UI | **Google Senior Front End Architect** | `.agents/skills/ui-ux/landing-design-architecture/SKILL.md` | `src/App.tsx`, `src/components/*` (`ThemePreviewModal.tsx`, `SamplePlaygroundSection.tsx`, `PaletteGeneratorTab.tsx`, etc.), `src/themes/*`, `src/styles/tokens.css`, `index.html`, `public/*`, `src/main.tsx`. Never imports `ThemeTokenInspector.tsx` or writes inline auth/tier checks. |
| Hyper-modular React backend services, feature flags, typed hooks/providers, M3 preset & OKLCH/CSS-to-M3 engines, Firestore DB schemas (`config/quotas`, `users/{uid}`, `users/{uid}/themes/{themeId}` with `tokens.custom`) & security rules, Firebase Auth, GA4 analytics | **Backend React Architect** | `.agents/skills/backend-react-architecture/core-architecture/SKILL.md` | `src/config/featureFlags.ts`, `src/lib/firebase-config.ts`, `src/lib/firebase.ts`, `src/utils/*` (`oklchEngine.ts`, `colorMath.ts`, `analytics.ts`), `src/services/*`, `src/hooks/*`, `src/providers/*`, `src/types/*`, `firestore.rules`, `firebase-blueprint.json`, `security_spec.md`, `firestore.rules.test.ts`. |
| Checkout/payments, subscriptions, membership tiers, quota precedence & UTC rollover (`config/quotas` vs `quotaOverrides`), Admin console (`ADMIN_UID`), WordPress/platform plugin licensing & APIs | **Senior App Integrations, API Engineer** | `.agents/skills/backend-react-architecture/integrations-payments-membership/SKILL.md` | `src/providers/EntitlementProvider.tsx`, `src/hooks/useEntitlements.ts`, `src/services/userService.ts`, `src/services/quotaService.ts`, `src/services/themeService.ts`, `src/components/AdminQuotaModal.tsx`, plugin SDK contracts. |
| TypeScript strictness, ESLint `--max-warnings 0`, Vite chunking, Spark Tier Hosting, Firebase SDK hygiene, `npm audit` | **Release Quality Gate** | `.agents/skills/quality-gate/SKILL.md` | `package.json`, `package-lock.json`, `tsconfig.json`, `eslint.config.js`, `vite.config.ts`, `firebase.json`, `.env.example`, `.gitignore`. |

### Cross-Pillar Execution Order & Surface Boundary Enforcement
1. **Strict Tool vs. Landing Page Boundary Routing:** Never bleed Landing Page / Firebase state directly into `src/dev-tools/*` or edit the wrong surface. All cross-surface sync (quota gate, active theme metadata, custom token save/removal, cloud-save trigger & result) passes strictly via `:root` custom properties and typed `dev-inspector:*` DOM `CustomEvent` bridges.
2. **Backend React Architecture (`core-architecture` + `integrations-payments-membership`)** defines centralized flags (`src/config/featureFlags.ts`), typed schemas (`config/quotas`, `users/{uid}`, `users/{uid}/themes/{themeId}` with `tokens.custom` in `firebase-blueprint.json` + `firestore.rules`), OKLCH color math (`src/utils/oklchEngine.ts`), `useEntitlements()`, and `useThemeStudio()` first.
3. **UI/UX (`landing-design-architecture` / `token-inspector`)** binds thin Landing components (`ThemeManagerBar`, `ThemePreviewModal`, `SemanticTokenMatrix`, `SamplePlaygroundSection`, `PaletteGeneratorTab`, `CssToM3ConverterModal`, `AdminQuotaModal`) strictly to `useEntitlements()` and `useThemeStudio()` and maintains Tool ergonomics (`spacingEngine.ts`, `StructurePanel.tsx`, `ThemeTokenInspector.tsx`).
4. **Quality Gate (`quality-gate`)** runs full verification (`npm run verify`), `npx eslint firestore.rules --max-warnings 0`, `firestore.rules.test.ts` assertions, and the end-to-end feature verification checklist (spacing/arrow stepping, Escape picker dismissal, Tool cloud-save warning & quota, preview modal, OKLCH/typography generation).

---

## 3. Mandatory Quality & Release Standards

Every change must pass all five gates in `.agents/skills/quality-gate/SKILL.md`:
1. **TypeScript & Linting:** `tsc --noEmit` (strict mode) and `eslint . --max-warnings 0` exit `0` with zero `any` escapes, unused imports/vars, or missing types.
2. **Build & Bundler:** `npm run build` outputs a clean static `dist/` bundle with zero Vite/Rollup warnings and valid Spark Tier Hosting rules in `firebase.json`.
3. **Firebase SDK Hygiene:** Clean Firebase v9+ modular imports (`firebase/app`, `firebase/auth`, `firebase/firestore`, `firebase/analytics`), `VITE_FIREBASE_*` env var handling (`.env.example` documented, `.env*` gitignored), zero deprecated `compat` APIs.
4. **Security & Vulnerabilities:** Focus on production dependencies first, then dev dependencies; `npm audit` exits `0` with `found 0 vulnerabilities` and Node `>=20.0.0` compatibility (`EBADENGINE`-free).
5. **Verification Reporting:** Run `npm run typecheck`, `npm run lint`, `npm run build`, and `npm audit` and verify every command exits `0`.

---

## 4. Forward-Thinking Skill Extension Protocol

To add a new capability (e.g., `wordpress-plugin-bridge`, `stripe-webhooks`, `playwright-e2e`, `inspector-mobile-ui`):
1. Place its `SKILL.md` under the matching pillar directory (`.agents/skills/ui-ux/<skill>/SKILL.md` or `.agents/skills/backend-react-architecture/<skill>/SKILL.md`).
2. Register the skill's trigger, persona, owned files, and non-goals in `/SKILL.md` and the Routing Table in `/AGENT.md`.
3. Preserve the **1.1 Centralized Design / Single Source of Truth** rule and never introduce direct dependencies from `src/dev-tools/*` into host/backend modules.
