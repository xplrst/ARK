# Agentic Research Kit (`ARK`) — Architecture & Portability Overview

> **Bundle ID:** `agentic-research-kit/` (`ARK`)
> **Companion Docs:** [`CHANGELOG.md`](./CHANGELOG.md) · [`AGENTIC_RESEARCH_README.md`](./AGENTIC_RESEARCH_README.md) (Study Intent & Methodology) · [`TELEMETRY_SETUP.md`](./TELEMETRY_SETUP.md) (Drop-In Setup & Governance Templates)

**Agentic Research Kit (`ARK`)** is a standalone, zero-lock-in telemetry collection engine and Material Design 3 (`M3`) dark observatory built to drop into **any repository**—Next.js, React + Vite, Vanilla JS / static HTML, Astro, or Node/Express—while feeding identical `runs.json` / `runs.jsonl` traces into a central multi-project `/research/dashboard` observatory.

---

## 1. Core Architectural Guarantees

1. **Zero Host-Framework Coupling:**
   - `logger/` is pure TypeScript + Web Crypto API with zero Next.js or React imports.
   - `scripts/` uses zero external npm dependencies (built strictly on Node.js `>= 22.0.0` built-ins: `node:fs`, `node:path`, `node:crypto`, `node:child_process`) and enforces secret/email scrubbing in both `logger/redactor.ts` and `scripts/record-run.mjs`.
   - `research-dashboard/` compiles with Vite `base: './'` into `public/research/` (or `agentic-research-kit/dist/`) so the UI resolves `./data/runs.jsonl`, `./data/runs.json`, and `./assets/*` relatively—whether mounted at `/research`, `/research/dashboard`, `/case-study`, or served at `/` on a standalone host or Firebase Spark Hosting.
2. **Identical Multi-Project Data Contract (`runs.json` & `runs.jsonl`):**
   - Every trace follows `RoutingRunRecord` v1.0 (`schema_version: "1.0"`) tagged with `project_tag` (e.g., `"personal-site"`, `"xplrst-design-md"`).
   - `sync-telemetry.mjs` emits byte-identical `runs.jsonl` (NDJSON) and `runs.json` (JSON array) plus a post-write SHA-256 parity check across canonical `data/`, `public/research/data/`, `research-dashboard/public/data/`, `dist/research/data/` (when present), and `syncedSnapshot.ts`.
3. **Central Observatory + Satellite Project Topology:**
   - **Satellite Repositories** (such as **Design Token Studio / `xplrst-design-md`**) drop in `agentic-research-kit/`, set `"projectTag": "xplrst-design-md"` in `airk.config.json`, run their own local dashboard, and export identical `runs.json` / `runs.jsonl`.
   - **Central Observatory** (mounted at `/research` and `/research/dashboard`) aggregates satellite exports via `data/imports/` or `--import` so you can filter, compare, and export LaTeX/Markdown/CSV tables across every project in one view.
   - **Optional Shared Host Modules (`/theme.ts`, `/analytics.ts`, `/firebase.json`):** Consuming hosts can pair ARK with centralized `/theme.ts` token overrides, centralized `/analytics.ts` Tag Manager injection (`arkAnalyticsHtmlPlugin()`), and static Firebase Spark Plan hosting (`firestore.rules` deny-all default).

---

## 2. Directory Map

```text
agentic-research-kit/
├── airk.config.json                      # Single declarative config (projectTag, skillsDirs, publish targets)
├── AGENTIC_RESEARCH_KIT.md               # This overview & integration contract
├── AGENTIC_RESEARCH_README.md            # Study intent, hypotheses, token math & privacy protocol
├── TELEMETRY_SETUP.md                    # Step-by-step setup (Next.js, React, Vanilla JS, xplrst-design-md)
│
├── data/                                 # Canonical ARK data store
│   ├── runs.jsonl                        # Authoritative NDJSON telemetry log
│   ├── runs.json                         # Byte-aligned JSON array export (identical records)
│   ├── skills-manifest.json              # Auto-indexed repo skills catalog (bytes, token_weight, sha256)
│   └── imports/                          # Drop external `*.runs.json` / `*.jsonl` exports here for central merge
│
├── logger/                               # Framework-agnostic TypeScript library (Node + Browser)
│   ├── index.ts                          # Public barrel exports
│   ├── pricing.ts                        # Gemini 2.5 Flash / Pro / Flash-Lite pricing + reasoning USD math
│   ├── redactor.ts                       # API-key/Bearer/email scrubbing + isomorphic SHA-256 prompt_hash
│   ├── tokenAccounting.ts                # Two-phase post-execution usageMetadata accounting
│   ├── tokenEstimator.ts                 # Pre-flight countTokens + Option A/B/C rework-risk estimator
│   └── telemetryEmitter.ts               # Kill-switch-gated RoutingRunRecord v1.0 formatter
│
├── scripts/                              # Zero-dependency Node >= 22 CLI tools
│   ├── ark-config.mjs                    # Relative path & airk.config.json loader
│   ├── sync-telemetry.mjs                # Skill scanner, runs.json/jsonl hydrator, --import/--merge-imports, --publish
│   ├── record-run.mjs                    # Trace recorder (--project, --rejected-*, --live-gemini)
│   └── run-ablation.mjs                  # Paired routing ablation runner (--dry-run / --execute)
│
├── templates/                            # Copy-paste governance & runtime adapters
│   ├── system-instruction.xml            # <routing_telemetry_on>, <routing_telemetry_off>, <intent_routing>
│   ├── AGENTS.template.md                # Multi-agent Persona Roster & Skill Gate template
│   ├── SKILL.template.md                 # Token-calibrated SKILL.md starter template
│   └── integration-examples/
│       ├── nextjs-research-route.tsx     # App Router static shell (/research & /research/dashboard)
│       ├── react-mount.tsx               # Generic React / Vite router wrapper
│       ├── vanilla-js-mount.html         # Pure HTML/ESM dashboard mount + client trace emitter
│       └── node-express-server.mjs       # Express static host + POST /api/telemetry collector
│
├── research-dashboard/                   # Standalone Vite + React 19 UI (builds to ../dist with base: './')
│   ├── config/dashboard.config.ts        # Branding, projectLabels, relative ./data defaults, VITE_ARK_* vars
│   ├── lib/{schema,parser}.ts            # Dual-schema parser, O(n) aggregator, CSV/MD/LaTeX exports
│   ├── data/{fixtures,syncedSnapshot}.ts # Showcase fixtures + auto-synced fallback snapshot
│   ├── components/                       # KpiStrip, TierArchChart, CandidateMatrix, RunInspector, OptionEstimatorPanel
│   └── styles/tokens.css                 # Material Design 3 Dark theme tokens (#131314)
│
└── dist/                                 # Built portable static bundle (copied via `--publish` to host public dirs)
```

---

## 3. Data & Sync Lifecycle

```text
  [Satellite Repo: xplrst-design-md]                 [Central Repo: Personal Site]
   record-run.mjs --project xplrst-design-md          record-run.mjs --project personal-site
                   │                                                  │
                   ▼                                                  ▼
     agentic-research-kit/data/runs.json ──(drop into imports/)──▶ data/imports/xplrst-design-md.runs.json
                                                                      │
                                       sync-telemetry.mjs --merge-imports --publish
                                                                      ▼
                                              Identical runs.json + runs.jsonl + dist/
                                                     │                    │
                                                     ▼                    ▼
                                              /research          /research/dashboard
```

---

## 4. Compatibility Matrix

| Host Environment | Integration Path | Telemetry Recording Mode | Dashboard Mount Route |
|---|---|---|---|
| **Next.js (Static Export / App Router)** | Copy `agentic-research-kit/`, run `sync --publish`, add route shell (`nextjs-research-route.tsx`) | CLI (`record-run.mjs`) or Node script | `/research` & `/research/dashboard` |
| **React + Vite / SPA** | Run `build:research` + `sync-telemetry.mjs --publish` to `public/research/`, render `react-mount.tsx`, optionally wire `/theme.ts`, `/analytics.ts`, and `firebase.json` | CLI (`record-run.mjs`) or browser JSON download / API | `/research` or `/research/dashboard` |
| **Vanilla JS / Static HTML** | Copy `dist/` to static folder, embed or serve directly (`vanilla-js-mount.html`) | Web Crypto browser helper → `runs.json` upload / import | Any static path (`/research/dashboard/`) |
| **Node / Express Backend** | Mount `dist/` and `data/` with `express.static` (`node-express-server.mjs`) | `POST /api/telemetry` + `telemetryEmitter.ts` | `/research` & `/research/dashboard` |

---

## 5. Quick Start (60 Seconds)

```bash
# 1. Install standalone dashboard dependencies inside the kit (once per clone)
npm --prefix agentic-research-kit/research-dashboard install

# 2. Scan repo skills, hydrate canonical runs.json & runs.jsonl, and build portable dist/
npm --prefix agentic-research-kit/research-dashboard run build
node agentic-research-kit/scripts/sync-telemetry.mjs --publish

# 3. Record a new trace tagged to your project
node agentic-research-kit/scripts/record-run.mjs \
  --project xplrst-design-md \
  --tier route_2 --arch skill_md \
  --persona Design_Token_Architect \
  --skills skills/design-tokens/SKILL.md \
  --prompt "Audit M3 color contrast & export CSS variables"
```

Next, read [`AGENTIC_RESEARCH_README.md`](./AGENTIC_RESEARCH_README.md) for the empirical methodology or jump straight to [`TELEMETRY_SETUP.md`](./TELEMETRY_SETUP.md) for copy-paste System Instructions, `AGENTS.md`, `SKILL.md`, and **Design Token Studio / `xplrst-design-md`** wiring.
