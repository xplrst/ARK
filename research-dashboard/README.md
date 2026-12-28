# Research Dashboard (`research-dashboard/`)

Standalone, **drag-and-drop** Material Design 3 (`M3`) dark telemetry observatory for inspecting agent-routing traces (`runs.jsonl` / `runs.json`), skill token budgets, reasoning-cost breakdowns, pruning audits, and pre-flight Option A/B/C estimators.

Designed to compile with relative asset paths (`base: './'`) and **zero parent-directory dependencies**, so you can copy this single directory into any Vite, React, Next.js static export, Express, or static hosting repository.

---

## Key Capabilities

- **Zero Coupling & Path-Agnostic Build:** Uses only `react` and `react-dom` at runtime with native inline `<svg>` visualizations—no Tailwind, Firebase, charting libraries, or parent-repo imports required.
- **Resilient Data Ingestion:** Parses NDJSON (`runs.jsonl`), JSON arrays (`runs.json`), and legacy `trace_id` payloads line-by-line with non-blocking error reporting, offline build-time snapshot fallback (`data/syncedSnapshot.ts`), built-in showcase fixtures (`data/fixtures.ts`), and local file upload.
- **Empirical Honesty:** Keeps unmeasured token counters explicitly `null` (`telemetry_status: "pending"`). Computes itemized USD spend and reasoning (`thoughts`) share only for observed traces via `lib/pricing.ts`.
- **Interactive Analytics Views:**
  - `KpiStrip` — Total runs, observed vs. pending token totals, mean winning match score, reasoning share, and kill-switch rate.
  - `TierArchChart` — Route tier (`route_1` / `route_2` / `route_3`) and architecture (`markdown`, `skill_md`, `persona_selection`, `xml`) comparisons using accessible inline `<svg>`.
  - `CandidateMatrix` — Persona & `SKILL.md` match-score bars, wasted evaluation token weights, `PRUNE_OR_GATE` / `COMPRESS_SPEC` flags, and rejection-reason frequencies.
  - `RunInspector` — Multi-facet filtering (`project_tag`, tier, architecture, mode, persona, model, kill-switch, text search), expandable detail drawer, and 1-click **CSV**, **Markdown**, and **LaTeX (`booktabs`)** exports.
  - `OptionEstimatorPanel` — Pre-flight Option A/B/C token & rework-risk estimator powered by `lib/tokenEstimator.ts`.
- **Opt-In Analytics & Canonical SEO:** Zero third-party scripts or hardcoded host URLs are emitted by default. Set `VITE_ARK_GTM_ID` or `VITE_ARK_CANONICAL_URL` only when your host project requires them.
- **100/100 Lighthouse & Spark Plan Friendly:** Static HTML/JS/CSS output, `tabular-nums`, semantic landmarks, `<svg role="img">` + `<title>`/`<desc>`, `:focus-visible` outlines, and zero runtime compute.

---

## Directory Layout

```text
research-dashboard/
├── .env.example                 # Optional VITE_ARK_* & ARK_OUT_DIR build overrides
├── INSTALL.md                   # Manual integration guides + copy-paste AI Agent Install Prompt
├── README.md                    # This file
├── package.json                 # Standalone scripts (dev, preview, typecheck, build)
├── tsconfig.json                # Self-contained strict TypeScript config
├── vite.config.ts               # Relative `base: './'`, defaults output to `./dist`
├── index.html                   # Clean HTML shell (no hardcoded canonical URL or GTM ID)
├── config/
│   └── dashboard.config.ts      # Single config source (titles, labels, theme overrides)
├── lib/
│   ├── schema.ts                # RoutingRunRecord v1.0 & legacy trace normalizer
│   ├── parser.ts                # JSONL/JSON parser, O(n) aggregator, CSV/MD/LaTeX exporters
│   ├── pricing.ts               # Gemini 2.5 Flash/Pro/Flash-Lite USD & reasoning-cost math
│   ├── tokenEstimator.ts        # Pre-flight Option A/B/C heuristic & calibration error math
│   ├── firestoreAdapter.ts      # Zero-dep multi-project Firestore REST adapter (T1 Direct / T3 Hub)
│   └── analytics.ts             # Opt-in GTM & canonical <link> HTML helper (OFF by default)
├── components/
│   ├── KpiStrip.tsx
│   ├── TierArchChart.tsx
│   ├── CandidateMatrix.tsx
│   ├── RunInspector.tsx
│   ├── OptionEstimatorPanel.tsx
│   └── FirestoreSourcesPanel.tsx # Multi-project connections drawer (T1 ↔ T3 toggle & delta sync)
├── data/
│   ├── fixtures.ts              # Synthetic Showcase Fixtures (explicitly labeled fallback)
│   └── syncedSnapshot.ts        # Optional build-time offline snapshot (replaceable)
├── public/
│   ├── favicon.svg              # Self-contained SVG icon
│   ├── favicon.ico              # Self-contained multi-resolution ICO
│   └── data/
│       ├── runs.jsonl           # Static NDJSON trace log fetched via `./data/runs.jsonl`
│       ├── runs.json            # Static JSON array fallback
│       └── skills-manifest.json # Optional skill catalog (token weights, SHA-256, aliases)
├── src/
│   ├── main.tsx                 # React 19 entry point + opt-in analytics hydration
│   └── App.tsx                  # Source switcher, filters, layout shell
└── styles/
    └── tokens.css               # Material Design 3 dark theme CSS custom properties
```

---

## Requirements

- **Node.js** `>= 24.12.0` (configured in `package.json` `"engines"`)
- **npm** `>= 10.0.0` (or compatible package manager)

---

## Quick Start (Standalone)

```bash
cd research-dashboard
npm install
npm run typecheck
npm run build       # outputs static bundle to ./dist
npm run preview     # previews ./dist locally
```

To build directly into a host repository's static folder (for example `../public/research`):

```bash
ARK_OUT_DIR=../public/research npm run build
```

For full framework integration steps (Vite, Next.js static export, React SPA, Express, Firebase Hosting) and a copy-paste AI Agent installation prompt, see **[`INSTALL.md`](./INSTALL.md)**.

---

## Configuration Reference

Edit `config/dashboard.config.ts` or pass build-time environment variables (see `.env.example`):

| Env Variable | Config Key | Default | Notes |
|---|---|---|---|
| `ARK_OUT_DIR` | Vite `build.outDir` | `dist` | Relative to `research-dashboard/` |
| `VITE_ARK_TITLE` | `projectTitle` | `Agentic Research Kit (ARK) · Routing Observatory` | Main `<h1>` heading |
| `VITE_ARK_SUBTITLE` | `projectSubtitle` | Generic observatory subtitle | Header description |
| `VITE_ARK_HOME_URL` | `siteHomeUrl` | `/` | Breadcrumb link back to host app |
| `VITE_ARK_HOME_LABEL` | `siteHomeLabel` | `← Return to App` | Breadcrumb label |
| `VITE_ARK_BASE_PATH` | `basePath` | `/research` | Logical mount path reference |
| `VITE_ARK_DATA_URL` | `dataUrl` | `./data/runs.jsonl` | Keep `./` prefix for subpath portability |
| `VITE_ARK_MANIFEST_URL` | `manifestUrl` | `./data/skills-manifest.json` | Optional skill manifest URL |
| `VITE_ARK_FIXTURE_FALLBACK` | `enableFixtureFallback` | `true` | Set `'false'` to disable synthetic fallback |
| `VITE_ARK_GTM_ID` | *(HTML plugin + runtime)* | *(empty / OFF)* | Opt-in Google Tag Manager container ID |
| `VITE_ARK_ANALYTICS_ENABLED` | *(HTML plugin + runtime)* | `true` when `VITE_ARK_GTM_ID` set | Set `'false'` to force off |
| `VITE_ARK_CANONICAL_URL` | *(HTML plugin)* | *(empty / omitted)* | Opt-in `<link rel="canonical">` URL |

Legacy `VITE_RESEARCH_*` equivalents (`TITLE`, `HOME_URL`, `HOME_LABEL`, `BASE_PATH`, `DATA_URL`, `MANIFEST_URL`) are also recognized.

---

## Telemetry Schema (`runs.jsonl` v1.0)

Each line in `public/data/runs.jsonl` is a JSON object matching `RoutingRunRecord`:

```json
{
  "schema_version": "1.0",
  "run_id": "trace_20261228_example_01",
  "timestamp": "2026-12-28T18:00:00.000Z",
  "mode": "CODE_AND_ARCHITECTURE_MODE",
  "architecture": "skill_md",
  "route_tier": "route_2",
  "model_id": "gemini-2.5-flash",
  "selected_persona": "Systems_Architect",
  "selected_skill_path": "skills/my-skill/SKILL.md",
  "project_tag": "my-project",
  "prompt_hash": "<sha256-hex-never-raw-prompt>",
  "candidates_evaluated": [
    { "kind": "persona", "name": "Systems_Architect", "match_score": 0.96, "selected": true },
    { "kind": "skill", "name": "skills/my-skill/SKILL.md", "token_weight": 540, "match_score": 0.95, "selected": true }
  ],
  "tokens": {
    "input": null,
    "output": null,
    "thoughts": null,
    "cached": null,
    "total": null,
    "pre_flight_estimate": 2400,
    "telemetry_status": "pending"
  },
  "kill_switch": { "enabled": true, "triggered": false },
  "latency_ms": null
}
```

- **Privacy rule:** Always hash user prompts with SHA-256 (`prompt_hash`) and redact secrets/emails before writing traces.
- **Empirical honesty rule:** Keep `input`, `output`, `thoughts`, `cached`, `total`, and `cost_usd` set to `null` with `"telemetry_status": "pending"` unless measured from real model `usageMetadata`.

---

## Theme Customization

All surfaces, text contrast ratios, radii, and status badges live in `styles/tokens.css` as Material Design 3 `--md-sys-color-*` custom properties. Override accent colors or fonts directly in `config/dashboard.config.ts` (`themeOverrides`) or edit `styles/tokens.css`.
