---
name: telemetry-portability
skill_id: telemetry-portability
skill_path: skills/ark/telemetry-portability/SKILL.md
description: Standardize the drop-in integration contract for routing telemetry logging (runs.jsonl) and mounting the decoupled /research or /case-study dashboard across multiple repositories and static hosting environments.
owner_persona: Portability_Architect
supporting_persona: Data_Visualization_Engineer
---

# Telemetry Portability (`skills/ark/telemetry-portability/SKILL.md`)

## 1. Mission & Scope
Use this skill whenever wiring agent-routing telemetry capture into a new or existing repository, configuring the `runs.jsonl` export contract, mounting `/research` or `/case-study` as a decoupled route or static bundle, or verifying cross-project portability on Firebase Hosting Spark Tier.

### Core Portability Goals
1. **Zero-Coupling Drop-In:** Allow any web or AI-agent project to adopt telemetry logging and the `/research` dashboard by copying a self-contained folder, setting one config file, and appending newline-delimited JSON (`runs.jsonl`).
2. **Schema Stability & Forward Compatibility:** Guarantee that old and new `runs.jsonl` logs parse cleanly across projects without breaking the dashboard when optional fields are omitted or custom project tiers/modes are introduced.
3. **Static-First Delivery:** Ensure logging adapters and dashboard builds operate cleanly on static hosting (Firebase Hosting Spark Tier, GitHub Pages, static Next.js exports) with zero mandatory backend databases or runtime servers.

---

## 2. Canonical Cross-Project Integration Contract

### Portable Package Structure
Every consuming repository integrates two clean boundaries—a **telemetry emitter** (writes `runs.jsonl`) and the **dashboard viewer** (reads `runs.jsonl`):

agentic-research-kit/ (ARK)
├── airk.config.json                    # Single declarative kit config (projectTag, skillsDirs, publish targets)
├── AGENTIC_RESEARCH_KIT.md             # Overview & architecture
├── AGENTIC_RESEARCH_README.md          # Study intent & empirical methodology
├── TELEMETRY_SETUP.md                  # Next.js, React, Vanilla JS & xplrst-design-md integration guide
├── data/                               # Canonical runs.jsonl, runs.json, skills-manifest.json & imports/
├── logger/                             # Framework-agnostic TS modules (pricing, redactor, accounting, estimator, emitter)
├── scripts/                            # Node CLI tools (sync-telemetry.mjs, record-run.mjs, run-ablation.mjs)
├── templates/                          # System instruction XML, AGENTS.template.md, SKILL.template.md & adapters
└── research-dashboard/                 # Standalone Vite bundle (`base: './'`) -> ../dist
    ├── config/dashboard.config.ts
    ├── data/{fixtures,syncedSnapshot}.ts
    ├── lib/{schema,parser}.ts
    ├── components/
    └── styles/tokens.css

### Environment & Config Override Contract (`dashboard.config.ts` & `airk.config.json`)
Projects customize behavior strictly through `airk.config.json` and `dashboard.config.ts` (or `VITE_ARK_*` / `VITE_RESEARCH_*` build-time env vars):

export interface ResearchDashboardConfig {
  projectTitle: string;              // e.g., "Agentic Research Kit (ARK) · Routing Observatory"
  siteHomeUrl: string;
  siteHomeLabel: string;             // e.g., "← Return to App"
  basePath: string;                  // Default: "/research/dashboard"
  dataUrl: string;                   // Default: "./data/runs.jsonl" (relative `./` works in any subpath)
  manifestUrl: string;               // Default: "./data/skills-manifest.json"
  enableFixtureFallback: boolean;    // Default: true when runs.jsonl is empty/missing
  tierOrder: string[];               // Default: ["route_1", "route_2", "route_3"]
  architectureLabels: Record<string, string>;
  modeLabels: Record<string, string>;
  projectLabels: Record<string, string>;
  themeOverrides?: Partial<Record<string, string>>; // Wired to ARK_DASHBOARD_THEME_OVERRIDES from /theme.ts (synced with /DESIGN.md)
}

---

## 3. Canonical `runs.jsonl` Event Specification & Versioning

### Required vs. Optional Fields
To ensure portability across different agent stacks, parsers must treat core routing keys as required and domain-specific metadata as optional with safe defaults:

- **Required Keys:**
  - `schema_version` (`string`, e.g., `"1.0"`)
  - `run_id` (`string`, unique execution identifier)
  - `timestamp` (`string`, ISO-8601 UTC)
  - `architecture` (`string`, e.g., `"markdown"`, `"xml"`, `"persona_selection"`, `"skill_md"`)
  - `route_tier` (`string`, e.g., `"route_1"`, `"route_2"`, `"route_3"`)
  - `selected_persona` (`string`)
  - `selected_skill_path` (`string`)
  - `tokens` (`{ input: number; output: number; total: number; estimated_cost_usd?: number }`)
  - `kill_switch` (`{ enabled: boolean; triggered: boolean; reason?: string }`)
- **Optional / Extensible Keys:**
  - `mode` (`string`, defaults to `"DEFAULT_MODE"`)
  - `candidates_evaluated` (`Array<{ kind: "persona" | "skill"; name: string; match_score: number; selected: boolean; rejection_reason?: string }>`, defaults to `[]`)
  - `latency_ms` (`number`)
  - `project_tag` (`string`, useful when merging logs from multiple repositories)
  - `meta` (`Record<string, string | number | boolean>`, safe primitive map)

### Score & Unit Normalization Rules
- Normalize `match_score` to `0.0–1.0` at write time (if an upstream scorer emits `0–100`, divide by `100` in `parser.ts` when `match_score > 1`).
- Always record `tokens.total = tokens.input + tokens.output` explicitly so downstream aggregations remain `O(n)` and deterministic.

---

## 4. Kill-Switch & Privacy Guardrails

1. **Toggleable Kill-Switch (`TELEMETRY_KILL_SWITCH`):**
   - When `enabled === true` and `triggered === true`, halt full payload logging immediately, emit a minimal stub event (or suppress disk writes per project policy), and surface the exact `kill_switch.reason` in the dashboard KPI strip and run inspector.
2. **Zero PII / Secret Persistence:**
   - Never write raw user prompts, API keys, auth tokens, or personal emails into `runs.jsonl`. Log only structural routing metadata (`run_id`, `mode`, `architecture`, `route_tier`, candidate names, `match_score`, `rejection_reason`, token counts, and kill-switch state).

---

## 5. Mounting `/research` Across Host Architectures

### Pattern A: Static Subpath Export (Recommended for Next.js + Firebase Hosting Spark Tier)
- Build `research-dashboard` into static assets (`index.html`, hashed JS/CSS, `data/runs.jsonl`) and output to `public/research/` (or `out/research/`).
- In `firebase.json`, ensure clean URL resolution and cache headers:
  - Set `Cache-Control: no-cache` on `/research/data/runs.jsonl` so updated telemetry logs appear immediately on refresh.
  - Set `Cache-Control: public, max-age=31536000, immutable` on hashed JS/CSS assets to preserve 100/100 Lighthouse caching audits.
- Keep `/research` free of heavy parent-app bundles so primary site pages and `/research` do not inflate each other's First Load JS.

### Pattern B: Multi-Project Log Aggregation
- Drop external exports (e.g., `xplrst-design-md.runs.json`) into `agentic-research-kit/data/imports/` and run `node agentic-research-kit/scripts/sync-telemetry.mjs --merge-imports --publish` (or pass `--import <path> --project <tag>`). Filter across repositories via the Project selector in `RunInspector.tsx`.

---

## 6. 5-Minute Drop-In Checklist for a New Repository
1. **Copy Module:** Copy `agentic-research-kit/` into the target repository root (Next.js, React, Vanilla JS, or Express).
2. **Configure Mount:** Set `projectTag` in `airk.config.json` and customize `projectTitle` / `projectLabels` in `research-dashboard/config/dashboard.config.ts`.
3. **Wire Emitter:** Use `record-run.mjs --project <tag>` or `logger/telemetryEmitter.ts` (`formatRoutingRunLine`), and publish via `sync-telemetry.mjs --publish`.
4. **Verify Offline / Empty State:** Load `/research` or `/research/dashboard` before generating real runs to confirm `data/fixtures.ts` renders cleanly with zero console errors.
5. **Run Lighthouse Audit:** Verify `/research` and `/research/dashboard` achieve **100/100** across Performance, Accessibility, Best Practices, and SEO on static hosting.

---

## 7. Pre-Edit Verification Protocol
Before modifying portability adapters, schemas, or hosting configs:
1. Verify backward compatibility with existing `runs.jsonl` lines (`schema_version: "1.0"`).
2. Confirm zero server-only dependencies or paid Firebase services are introduced.
3. Confirm no sensitive prompt text or secrets can pass through `telemetryEmitter.ts`.