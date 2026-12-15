# Agentic Research Kit (`ARK`)

> **A Portable Empirical Telemetry Observatory, Token-Economics Engine, and Multi-Agent Routing Governance Template**

[![Schema](https://img.shields.io/badge/schema-RoutingRunRecord%20v1.0-78A9FF?style=flat-square)](#3-architecture-security-boundary--repository-anatomy)
[![Node](https://img.shields.io/badge/node-%3E%3D22.0.0-3DDBD9?style=flat-square)](#6-quick-start-configuration--cli-reference)
[![Dashboard](https://img.shields.io/badge/observatory-React%2019%20%2B%20Vite%208%20(base%3A%20'.%2F')-BE95FF?style=flat-square)](#4-observatory-tour-features--honest-trade-offs)
[![Zero Lock-In](https://img.shields.io/badge/lock--in-Zero%20Host%20Coupling-42BE65?style=flat-square)](#3-architecture-security-boundary--repository-anatomy)
[![Discipline](https://img.shields.io/badge/integrity-%5BPENDING__RUN%5D%20Enforced-FFB784?style=flat-square)](#2-why-agentic-research-kit-exists)

**Agentic Research Kit (`ARK`)** turns ad-hoc AI coding sessions into **reproducible systems science**. Built to serve both as a **standalone GitHub Project Template** and as a **drop-in folder (`agentic-research-kit/`)**, ARK instruments multi-agent skill routing, enforces strict prompt-privacy and token-budgeting mathematics, and compiles a lightweight Material Design 3 (`M3`) dark observatory (`/research` and `/research/dashboard`) that runs on **Next.js**, **React + Vite**, **Vanilla HTML/JS**, **Node/Express**, or any static CDN with zero server compute.

---

## Table of Contents

1. [Executive Summary & Target Audience](#1-executive-summary--target-audience)
2. [Why Agentic Research Kit Exists](#2-why-agentic-research-kit-exists)
3. [Architecture, Security Boundary & Repository Anatomy](#3-architecture-security-boundary--repository-anatomy)
4. [Observatory Tour, Features & Honest Trade-Offs](#4-observatory-tour-features--honest-trade-offs)
5. [Mathematical Foundations & Cost Accounting Models](#5-mathematical-foundations--cost-accounting-models)
6. [Quick Start, Configuration & CLI Reference](#6-quick-start-configuration--cli-reference)
7. [AGENT Instructions: Initial Project Setup Prompt](#7-agent-instructions-initial-project-setup-prompt)
8. [Companion Documentation & Extensibility Guide](#8-companion-documentation--extensibility-guide)
9. [Assumptions, Limitations & Forecasted Roadmap](#9-assumptions-limitations--forecasted-roadmap)

---

## 1. Executive Summary & Target Audience

Software teams building with LLM agents face a measurement blind spot: **routing decisions and prompt engineering happen without instrumentation**. Engineers guess which `SKILL.md` files help, silently pay for hidden extended reasoning (`thoughts`) tokens, and compare prompt architectures without controlling for prefix-cache asymmetry.

`ARK` solves this in one self-contained template package tailored for three primary audiences:

* **AI & Platform Engineers:** Instrument multi-agent skill routing, inspect token attribution per turn, and eliminate wasted context drag across repositories.
* **Tech Leads & Engineering Managers:** Compare pre-flight Option A / B / C architectural estimates against realized spend, prevent false-economy retry loops, and enforce strict secret/PII redaction before committing telemetry.
* **Empirical AI Researchers:** Run paired format $\times$ tier ablations, audit prefix-cache asymmetry confounds, and export publication-ready **CSV**, **Markdown**, and **`booktabs` LaTeX tables** directly from the UI.

### Core Capabilities at a Glance

* **Measure Before & After Every Turn:** Compare pre-flight Option A / B / C estimates (including rework-risk probability) against observed `usageMetadata` without ever fabricating missing numbers (`[PENDING_RUN]` invariant).
* **Audit Skill Bloat Empirically:** Quantify exact on-disk token drag (`chars / 3.8`) and flag unused oversized specs via deterministic `PRUNE_OR_GATE` and `COMPRESS_SPEC` rules.
* **Aggregate Across Repositories:** Tag runs with `project_tag` (e.g., `personal-site`, `xplrst-design-md`) and merge byte-identical `runs.json` / `runs.jsonl` files into a single central `/research/dashboard` observatory.
* **Export Publication Artifacts Directly:** Generate **CSV**, **Markdown tables**, and **`booktabs`-ready LaTeX tables** straight from the dashboard UI—complete with automated `> 15%` cache-asymmetry confound footnotes.

---

## 2. Why Agentic Research Kit Exists

Modern AI-assisted development suffers from four compounding inefficiencies that standard LLM billing dashboards hide:

1. **Context Stuffing & Skill Evaluation Drag:** Loading every rule, persona, and `SKILL.md` file into every prompt inflates input token volume quadratically across multi-turn sessions while diluting instruction adherence.
2. **Opaque Extended Reasoning Billing:** Modern reasoning models bill internal `thoughtsTokenCount` at full **output token rates** (often $8\times$ to $10\times$ higher than uncached input rates). Aggregate billing screens obscure whether spend went to useful code generation or runaway chain-of-thought overhead.
3. **Confounded Comparisons (Prefix Caching & False Economy):** Comparing a warm-cached `xml` prompt against an uncached `markdown` baseline overstates format efficiency unless cache hit rates are measured and isolated. Similarly, choosing a "minimal" plan that skips verification often costs **more** tokens once compile/lint retry loops trigger.
4. **Telemetry Fragmentation Across Projects:** Teams maintain separate dashboards or incompatible JSON schemas per repository—making cross-project empirical synthesis impossible without brittle ETL scripts.

`ARK` exists to replace folklore with **auditable, cross-repository engineering evidence** while preserving zero-cost static deployability and strict SHA-256 prompt privacy.

---

## 3. Architecture, Security Boundary & Repository Anatomy

### Template Repository Topology

When cloned from the standalone GitHub template repository into a fresh workspace or AI Studio project, the repository ships with **four integrated layers**:

```text
<your-new-repo>/
├── AGENTS.md                              # Master Multi-Agent Orchestrator & Persona Roster (36 / 36 skills)
├── CHANGELOG.md                           # Keep a Changelog + SemVer Release History
├── DESIGN.md                              # Stitch Design System Spec (compiled to /theme.ts)
├── theme.ts                               # Centralized TypeScript & M3 CSS Custom-Property Tokens
├── analytics.ts                           # Centralized Tag Manager (GTM-T7CPQ5S4) & Analytics Script Engine
├── firebase.json                          # Firebase Spark Plan Static Hosting (dist/) & Cache Headers
├── firebase-config.json / .ts             # Public Web Config & Lazy Non-Blocking Firebase Analytics
├── firestore.rules                        # Default-Deny Zero-Trust Firestore Security Rules
├── assets/                                # Brand & Media Assets
│   ├── favicon/                           # Multi-size SVG, ICO, PNG & Lossless WebP Favicons
│   └── images/                            # Hero & Multi-Repo Topology Visuals
├── public/                                # Static Crawl Essentials (robots.txt, sitemap.xml) & Standalone /research
├── components/PrivacyPolicy.tsx           # Footer-linked /privacy Compliance & Analytics Disclosure Route
├── skills/                                # Full Curated SKILL.md Library (36 / 36 mapped)
│   ├── ark/                               # Core telemetry portability, research dashboard, changelog & ablation specs
│   └── landing-page/                      # Systems design (DESIGN.md -> theme.ts), UI, Firebase & SEO/GEO skills
│
└── agentic-research-kit/                  # Portable Core Kit (zero host-framework coupling)
    ├── README.md                          # Overview, math spec, & AI Studio setup prompt
    ├── AGENTIC_RESEARCH_KIT.md            # Portability guarantees & system contract
    ├── AGENTIC_RESEARCH_README.md         # Formal research questions & methodology
    ├── docs/TELEMETRY_SETUP.md            # Copy-paste guides (Next.js, React, Vanilla, xplrst-design-md)
    ├── airk.config.json                   # Single declarative config (projectTag, skillsDirs, mirrors)
    │
    ├── logger/                            # Pure TypeScript + Web Crypto library (Node + Browser)
    │   ├── index.ts                       # Barrel exports
    │   ├── pricing.ts                     # Model pricing & reasoning USD attribution
    │   ├── redactor.ts                    # Secret/PII scrubbing & SHA-256 prompt_hash
    │   ├── tokenAccounting.ts             # Two-phase routing vs. execution accounting
    │   ├── tokenEstimator.ts            # countTokens + Option A/B/C rework-risk estimator
    │   └── telemetryEmitter.ts            # Kill-switch-gated RoutingRunRecord v1.0 emitter
    │
    ├── scripts/                           # Zero-dependency Node.js >= 22 CLI toolchain
    │   ├── ark-config.mjs                 # Relative path & airk.config.json resolver
    │   ├── sync-telemetry.mjs             # Skill indexer, hydrator, --merge-imports, SHA-256 verify
    │   ├── record-run.mjs                 # CLI trace logger (--project, --live-gemini, --rejected-*)
    │   └── run-ablation.mjs               # Paired format × tier ablation harness (--dry-run / --execute)
    │
    ├── templates/                         # Governance & Host Runtime Adapters
    │   ├── system-instruction.xml         # <routing_telemetry_on>, <routing_telemetry_off>, <intent_routing>
    │   ├── AGENTS.template.md             # Domain-adaptable Persona Roster template
    │   ├── SKILL.template.md              # Lean token-calibrated SKILL.md starter
    │   └── integration-examples/          # nextjs-research-route.tsx, react-mount.tsx,
    │                                      # vanilla-js-mount.html, node-express-server.mjs
    │
    ├── research-dashboard/                # Standalone React 19 + Vite 8 M3 Dark Observatory
    │   ├── config/dashboard.config.ts     # Branding, projectLabels, relative ./data defaults
    │   ├── lib/{schema,parser}.ts         # Dual NDJSON/JSON parser, aggregator, CSV/MD/LaTeX export
    │   ├── data/{fixtures,syncedSnapshot}.ts
    │   ├── components/                    # KpiStrip, TierArchChart, CandidateMatrix, RunInspector, Estimator
    │   └── styles/tokens.css              # Material Design 3 Dark CSS variables (#131314)
    │
    ├── data/                              # Canonical logs + cross-repo imports/ dropbox
    └── dist/                              # Portable static build (Vite base: './')
```

### Multi-Repository Hub-and-Spoke Data Flow

```text
  [Satellite Repo: e.g. xplrst-design-md]          [Central Observatory Repo]
   record-run.mjs --project xplrst-design-md        record-run.mjs --project central-hub
                   │                                                │
                   ▼                                                ▼
   agentic-research-kit/data/runs.json ──(drop)──▶ data/imports/xplrst-design-md.runs.json
                                                                    │
                                   sync-telemetry.mjs --merge-imports --publish
                                                                    ▼
                                        SHA-256 Verified runs.json + runs.jsonl + dist/
                                                      │                   │
                                                      ▼                   ▼
                                                /research        /research/dashboard
```

### Privacy, Kill-Switch & Resilience Guardrails

* **Privacy Boundary (`redactor.ts`):** Raw prompts are hashed immediately via Web Crypto SHA-256 (`prompt_hash`) and scrubbed of API keys (`AIza...`, `sk-...`), `Bearer` tokens, and email addresses before touching disk. Raw prompt text is never written to `runs.json` or `runs.jsonl`.
* **Deterministic Kill-Switch (`system-instruction.xml` & `telemetryEmitter.ts`):** Prefixing a turn with `[TELEMETRY=OFF]` (or setting `ARK_TELEMETRY=off`) short-circuits emission cleanly without throwing errors or mutating log stores.
* **Offline & Proxy Fallback (`syncedSnapshot.ts`):** When static hosts or corporate proxies block relative `./data/runs.jsonl` fetches, the dashboard falls back transparently to its compile-time SHA-256-verified TypeScript snapshot.

---

## 4. Observatory Tour, Features & Honest Trade-Offs

### At-a-Glance Observatory View Tour

> `[TODO: Insert full-width dark-mode screenshot of /research/dashboard showing KpiStrip, TierArchChart, and CandidateMatrix]`

| Observatory View / Panel | Primary Engineering Question Answered | Key Metrics & Visuals | Actionable Decision Triggered |
|---|---|---|---|
| **`KpiStrip` & Confound Banner** | *"What is our aggregate token spend, reasoning overhead, and data integrity status across selected projects?"* | Observed USD spend, routing overhead $\Omega_{\text{route}}$, reasoning share $\rho_{\text{reason}}$, `[PENDING_RUN]` count, and `> 15%` cache-asymmetry alert | Filter by `project_tag` or halt invalid format comparisons when $\Delta h > 15\%$ |
| **`TierArchChart`** | *"Which routing tier (e.g., `route_1`–`route_3`) and prompt format (e.g., `skill_md`, `xml`, `markdown`) delivers the lowest token/USD cost?"* | Inline `<svg>` grouped comparison of uncached input, cached input, output, and reasoning tokens per arm | Promote winning prompt architecture or tighten tier routing thresholds |
| **`CandidateMatrix`** | *"Which `SKILL.md` files earn their context weight vs. creating silent evaluation drag?"* | Selection efficiency $\sigma_k$, disk token weight $\bar{w}_k$, wasted evaluation tokens $W_k$, and governance badge | Execute `PRUNE_OR_GATE` on low-hit heavy skills or `COMPRESS_SPEC` on bloated core skills |
| **`Estimator` (Option A / B / C)** | *"Will a cheap minimal patch actually cost more tokens once lint/compile retry loops are factored in?"* | Expected tokens $E[T_{\text{opt}}]$, rework buffer $R_{\text{buf}}$, and historical calibration drift $\varepsilon_{\text{cal}}$ | Select the risk-adjusted lowest expected-token engineering plan before editing code |
| **`RunInspector` & Export Bar** | *"What happened on a specific turn, and how do I export tables for a PR or paper?"* | Per-run phase breakdown ($r$ vs. $e$), rejected skills + reasons, and 1-click **CSV / Markdown / LaTeX `booktabs`** export | Audit individual routing decisions or paste publication-ready tables into manuscripts |

### Features, Benefits & Honest Trade-Offs

| Feature | Core Mechanism | Engineering & Research Benefit | Explicit Trade-Off & Mitigation |
|---|---|---|---|
| **Zero-Lock-In Standalone Observatory** | Vite `base: './'` build (`dist/`) consuming relative `./data/runs.jsonl` & inline `<svg>` + CSS | Runs identically at `/`, `/research`, `/research/dashboard`, or `/case-study` with zero charting bloat and 100/100 Lighthouse scores. | Static iframe/subpath isolation prevents sharing live React Context with the host app. *Mitigation:* Exchange state cleanly via `runs.json`, build-time `VITE_ARK_*` env vars, or `postMessage`. |
| **Dual-Format Byte-Identical Store** | `sync-telemetry.mjs` writes `runs.jsonl`, `runs.json`, `syncedSnapshot.ts` + post-write SHA-256 check | Supports append-only NDJSON CLI logs, standard JSON array fetches, and offline snapshot fallback when proxies intercept `fetch()`. | Maintaining both `.jsonl` and `.json` mirrors duplicates serialized storage (~2x bytes) and requires running `sync-telemetry.mjs` after manual log edits. |
| **Strict `[PENDING_RUN]` Honesty** | Missing API `usageMetadata` sets `telemetry_status: "pending"` and explicit `null` token/USD fields | Guarantees **zero fabricated numbers** in KPI strips, regression plots, and exported LaTeX manuscripts. | Interactive coding turns logged without `--live-gemini` show `PENDING` in observed cost columns until live model instrumentation is run. |
| **Privacy-First Redaction (`redactor.ts`)** | Web Crypto SHA-256 `prompt_hash` + regex scrubbing for `AIza...`, `sk-...`, `Bearer`, and emails | Safe to commit `runs.json` and publish static `/research/data/` bundles on public CDNs without exposing secrets or raw user PII. | One-way cryptographic hashing prevents reconstructing exact prompt wording from `runs.json` alone; keep a private local prompt index if exact string replay is needed. |
| **Cross-Project Aggregation (`project_tag`)** | Canonical `data/imports/` + `--import <file> --project <tag>` deduplication by `run_id` | Compares routing behavior across heterogeneous repos (e.g., Next.js apps vs. Design Token Studio `xplrst-design-md`) inside one UI filter. | Relies on static Git/CI file imports rather than a live multi-tenant cloud database in order to preserve zero server cost and Firebase Spark free-tier survival. |
| **Pre-Flight Rework Estimator** | `tokenEstimator.ts` combines content-profile divisors with rework risk $P_{\text{rework}}$ | Exposes false-economy traps where naive minimal patches cost more tokens after retry loops. | Heuristic character ratios (`3.1`–`3.8` chars/token) approximate tokenization until calibrated against exact `ai.models.countTokens` calls. |

---

## 5. Mathematical Foundations & Cost Accounting Models

All calculations below are implemented verbatim across [`agentic-research-kit/logger/tokenAccounting.ts`](./agentic-research-kit/logger/tokenAccounting.ts), [`agentic-research-kit/logger/pricing.ts`](./agentic-research-kit/logger/pricing.ts), [`agentic-research-kit/logger/tokenEstimator.ts`](./agentic-research-kit/logger/tokenEstimator.ts), and [`agentic-research-kit/research-dashboard/lib/parser.ts`](./agentic-research-kit/research-dashboard/lib/parser.ts).

---

### 5.1 Two-Phase Token Conservation & Routing Overhead

**Intuition:** Every instrumented turn separates intent/skill routing overhead ($r$) from main artifact generation ($e$), partitioning input tokens cleanly into uncached vs. prefix-cached counts without double-counting.

$$I_u^{(p)} = \max\!\left(0,\; I^{(p)} - I_c^{(p)}\right), \qquad I_c^{(p)} = \min\!\left(I^{(p)},\; C^{(p)}\right)$$

$$T^{(p)} = \max\!\left(I^{(p)} + O^{(p)} + \Theta^{(p)},\; T_{\text{reported}}^{(p)}\right)$$

$$T_{\text{grand}} = T^{(r)} + T^{(e)}, \qquad \Omega_{\text{route}} = \frac{T^{(r)}}{T_{\text{grand}}} \times 100\%, \qquad \Delta T_{\text{saved}} = T_{\max} - T_{\text{grand}}$$

**Symbol & Unit Legend:**

| Symbol | Unit | Meaning |
|---|---|---|
| $p \in \{r, e\}$ | categorical | Turn phase: $r$ = routing/classification phase, $e$ = execution/generation phase |
| $I^{(p)},\; C^{(p)}$ | tokens | Raw prompt input tokens and reported cached content tokens (`cachedContentTokenCount`) in phase $p$ |
| $I_u^{(p)},\; I_c^{(p)}$ | tokens | Clamped uncached input tokens and effective prefix-cached input tokens in phase $p$ |
| $O^{(p)},\; \Theta^{(p)}$ | tokens | Visible candidate output tokens (`candidatesTokenCount`) and internal reasoning tokens (`thoughtsTokenCount`) |
| $T_{\text{reported}}^{(p)},\; T^{(p)}$ | tokens | Provider-reported `totalTokenCount` and conservation-reconciled total tokens for phase $p$ |
| $T_{\text{grand}},\; T_{\max}$ | tokens | Combined turn total tokens and counterfactual un-gated max-tier baseline (e.g., `route_3` full context) |
| $\Omega_{\text{route}},\; \Delta T_{\text{saved}}$ | $\%$, tokens | Percentage of turn tokens spent on routing overhead and net tokens saved vs. $T_{\max}$ |

**Edge Cases & Invariants:**
* If neither $r$ nor $e$ returns numeric `usageMetadata`, ARK sets `telemetry_status = "pending"` and assigns `null` across all observed counters—never `0`.
* When $T_{\text{grand}} = 0$ (or `null`), $\Omega_{\text{route}}$ evaluates to `null` (`N/A` in UI exports) rather than dividing by zero.

---

### 5.2 Itemized USD Cost & Extended Reasoning Share

**Intuition:** Because extended reasoning (`thoughts`) tokens are billed at full output rates rather than cheap input rates, ARK tracks turn-level itemized spend ($\text{Cost}_{\text{USD}}$), prefix-cache dollar savings, and the exact percentage of turn spend consumed by hidden chain-of-thought reasoning.

$$\text{Cost}_{\text{USD}} = \frac{I_u \cdot r_{\text{in}} + I_c \cdot r_{\text{cache}} + O \cdot r_{\text{out}} + \Theta \cdot r_{\text{reason}}}{10^6}$$

$$S_{\text{cache}} = \frac{I_c \cdot \left(r_{\text{in}} - r_{\text{cache}}\right)}{10^6}$$

$$\rho_{\text{reason}} = \begin{cases}
\dfrac{\Theta \cdot r_{\text{reason}}}{10^6 \cdot \text{Cost}_{\text{USD}}} \times 100\%, & \text{if } \text{Cost}_{\text{USD}} > 0 \\
0\%, & \text{otherwise}
\end{cases}$$

**Symbol & Unit Legend:**

| Symbol | Unit | Meaning |
|---|---|---|
| $I_u,\; I_c,\; O,\; \Theta$ | tokens | Turn-level summed tokens across phases ($X = X^{(r)} + X^{(e)}$ for $X \in \{I_u, I_c, O, \Theta\}$) |
| $r_{\text{in}},\; r_{\text{cache}}$ | $\text{USD} / 10^6\text{ tok}$ | Model unit price per million uncached input tokens and prefix-cached input tokens |
| $r_{\text{out}},\; r_{\text{reason}}$ | $\text{USD} / 10^6\text{ tok}$ | Model unit price per million visible output tokens and internal reasoning (`thoughts`) tokens |
| $\text{Cost}_{\text{USD}},\; S_{\text{cache}}$ | $\text{USD}$ | Turn-level itemized spend and gross USD saved via prefix cache hits |
| $\rho_{\text{reason}}$ | $\%$ | Share of turn-level USD spend attributable to extended reasoning tokens |

#### Built-In Pricing Profiles (`logger/pricing.ts`)

| `model_id` | Uncached Input ($r_{\text{in}}$ / 1M) | Cached Input ($r_{\text{cache}}$ / 1M) | Visible Output ($r_{\text{out}}$ / 1M) | Reasoning `thoughts` ($r_{\text{reason}}$ / 1M) |
|---|---:|---:|---:|---:|
| `gemini-2.5-flash` *(Anchor)* | `$0.30` | `$0.03` | `$2.50` | `$2.50` |
| `gemini-2.5-flash-lite` | `$0.10` | `$0.01` | `$0.40` | `$0.40` |
| `gemini-2.5-pro` ($\le 200\text{k}$) | `$1.25` | `$0.125` | `$10.00` | `$10.00` |
| `gemini-2.5-pro-long` ($> 200\text{k}$) | `$2.50` | `$0.25` | `$15.00` | `$15.00` |

**Edge Cases & Invariants:**
* Unknown `model_id` strings fall back to the `gemini-2.5-flash` anchor profile and emit a schema warning flag so cost rows never silently evaluate to `NaN`.

---

### 5.3 Pre-Flight Option Estimator & Rework-Risk Expected Value

**Intuition:** Before running expensive multi-file edits, ARK estimates expected token consumption for competing plans (Option A / B / C) by adding a rework risk buffer $R_{\text{buf}}$ so fragile "quick hacks" that trigger retry loops are penalized fairly.

**1. Content-Profile Character-to-Token Divisor**

```math
\delta(\text{profile}) = \begin{cases}
3.8, & \text{if } \text{profile} = \text{markdown} \\
3.2, & \text{if } \text{profile} = \text{code} \\
3.1, & \text{if } \text{profile} = \text{json\_xml}
\end{cases}
```

**2. Base & Framing-Adjusted Input Tokens**

```math
I_{\text{base}} = \sum_{s \in \mathcal{S}_{\text{ctx}}} \left\lceil \frac{\text{chars}(s)}{\delta(\text{profile}(s))} \right\rceil + \sum_{k \in \mathcal{S}_{\text{sel}}} w_k
```

```math
I_{\text{tot}} = I_{\text{base}} + \text{round}\!\left(\alpha \cdot I_{\text{base}}\right)
```

**3. Rework Risk Buffer & Expected Total Option Tokens**

```math
R_{\text{buf}} = \text{round}\!\left( P_{\text{rework}} \cdot \left( 2200 + 0.35 \cdot I_{\text{tot}} \right) \right)
```

```math
E[T_{\text{opt}}] = I_{\text{tot}} + \text{round}\!\left(\gamma \cdot O_{\text{band}}\right) + R_{\text{buf}}
```

**4. Post-Run Calibration Drift Error**

```math
\varepsilon_{\text{cal}} = \begin{cases}
\dfrac{T_{\text{obs}} - E[T_{\text{opt}}]}{E[T_{\text{opt}}]} \times 100\%, & \text{if } E[T_{\text{opt}}] > 0 \;\land\; T_{\text{obs}} \neq \text{null} \\
\text{null}, & \text{otherwise}
\end{cases}
```

**Symbol & Unit Legend:**

| Symbol | Unit | Meaning |
|---|---|---|
| $\delta(\text{profile})$ | $\text{chars} / \text{token}$ | Empirical character-to-token divisor by content syntax (`markdown`, `code`, `json_xml`) |
| $\mathcal{S}_{\text{ctx}},\; \mathcal{S}_{\text{sel}}$ | sets | Context segments included in the prompt and candidate `SKILL.md` specs selected for injection |
| $w_k,\; \alpha$ | tokens, ratio | Pre-indexed token weight of skill $k$ and structural schema/system framing overhead ($\alpha = 0.12$) |
| $I_{\text{base}},\; I_{\text{tot}}$ | tokens | Raw estimated input tokens and framing-adjusted total input tokens |
| $\gamma,\; O_{\text{band}}$ | scalar, tokens | Reasoning multiplier ($\gamma = 1.45$ when thinking is enabled, else $1.0$) and output band ($\{900, 2400, 5200\}$) |
| $P_{\text{rework}},\; R_{\text{buf}}$ | probability, tokens | Estimated probability ($[0, 1]$) of a compile/lint retry loop and expected rework token buffer |
| $E[T_{\text{opt}}],\; T_{\text{obs}}$ | tokens | Pre-flight expected total tokens for the option and realized observed tokens (`usageMetadata`) |
| $\varepsilon_{\text{cal}}$ | $\%$ | Signed calibration drift error between realized and predicted tokens |

**Edge Cases & Invariants:**
* $P_{\text{rework}}$ is clamped to $[0, 1]$; $\varepsilon_{\text{cal}}$ remains `null` while a run is in `[PENDING_RUN]` state.

---

### 5.4 Skill Pruning Audit & Wasted Evaluation Drag

**Intuition:** Every candidate `SKILL.md` considered by the router but rejected still incurs routing/evaluation context overhead; ARK flags heavy skills that are rarely selected (`PRUNE_OR_GATE`) or frequently selected yet overly verbose (`COMPRESS_SPEC`).

**1. Wasted Evaluation Tokens**

```math
W_k = \bar{w}_k \cdot \left( n_{\text{eval}, k} - n_{\text{sel}, k} \right)
```

**2. Skill Selection Efficiency Rate**

```math
\sigma_k = \begin{cases}
\dfrac{n_{\text{sel}, k}}{n_{\text{eval}, k}} \times 100\%, & \text{if } n_{\text{eval}, k} > 0 \\
0\%, & \text{otherwise}
\end{cases}
```

**3. Deterministic Pruning & Compression Rule**

```math
\text{Action}(k) = \begin{cases}
\text{PRUNE\_OR\_GATE}, & \text{if } n_{\text{eval}, k} > 0 \;\land\; \sigma_k < 10\% \;\land\; \bar{w}_k > 1000 \\
\text{COMPRESS\_SPEC}, & \text{if } n_{\text{eval}, k} > 0 \;\land\; \sigma_k \ge 25\% \;\land\; \bar{w}_k > 1200 \\
\text{RETAIN}, & \text{otherwise}
\end{cases}
```

**Symbol & Unit Legend:**

| Symbol | Unit | Meaning |
|---|---|---|
| $\bar{w}_k$ | tokens | Mean disk token weight of skill $k$, computed as $\left\lceil \text{chars}_k / 3.8 \right\rceil$ |
| $n_{\text{eval}, k},\; n_{\text{sel}, k}$ | runs | Number of runs where skill $k$ appeared in the candidate pool vs. was actually selected ($0 \le n_{\text{sel}, k} \le n_{\text{eval}, k}$) |
| $\sigma_k,\; W_k$ | $\%$, tokens | Selection efficiency rate and cumulative wasted evaluation tokens across non-selected runs |
| $\text{Action}(k)$ | enum | Deterministic governance recommendation rendered in `CandidateMatrix` |

**Edge Cases & Invariants:**
* Skills with $n_{\text{eval}, k} = 0$ (indexed on disk but never yet evaluated in a logged run) default to `RETAIN` with $\sigma_k = 0\%$ and $W_k = 0$ so newly added skills are not prematurely flagged for deletion.

---

### 5.5 Cache-Hit Asymmetry Confound Bound (`> 15%`)

**Intuition:** If one prompt architecture or routing tier benefits from warm prefix caching while a baseline runs cold, raw cost comparisons are confounded; ARK detects and flags any spread exceeding $15$ percentage points.

$$h_b = \begin{cases}
\dfrac{\sum_{i \in b} I_{c, i}}{\sum_{i \in b} \left(I_{u, i} + I_{c, i}\right)} \times 100\%, & \text{if } \sum_{i \in b} \left(I_{u, i} + I_{c, i}\right) > 0 \\
0\%, & \text{otherwise}
\end{cases}$$

$$\Delta h = \max\!\left(\, \max_{b \in \mathcal{B}_{\text{tier}}} h_b - \min_{b \in \mathcal{B}_{\text{tier}}} h_b,\;\; \max_{b \in \mathcal{B}_{\text{arch}}} h_b - \min_{b \in \mathcal{B}_{\text{arch}}} h_b \,\right)$$

**Symbol & Unit Legend:**

| Symbol | Unit | Meaning |
|---|---|---|
| $b,\; \mathcal{B}_{\text{tier}},\; \mathcal{B}_{\text{arch}}$ | buckets | An experimental arm $b$ within the observed routing-tier arms (e.g., `route_1`–`route_3`) or architecture arms (e.g., `skill_md`, `xml`, `markdown`) |
| $I_{u, i},\; I_{c, i}$ | tokens | Uncached input tokens and prefix-cached input tokens on observed run $i \in b$ |
| $h_b$ | $\%$ | Aggregate prefix-cache hit rate for arm $b$ across all observed runs in that arm |
| $\Delta h$ | percentage points | Maximum cache hit-rate spread across observed tier arms or architecture arms |

**Edge Cases & Invariants:**
* Only buckets with at least one observed run ($\sum_{i \in b} (I_{u, i} + I_{c, i}) > 0$) enter $\min / \max$ bounds; if fewer than two non-empty buckets exist, $\Delta h = 0\%$ and `cacheAsymmetryDetected = false`.
* Whenever $\Delta h > 15\%$, ARK sets `cacheAsymmetryDetected = true` across the KPI banner, Markdown export, and LaTeX `booktabs` `% Note:` header.

---

## 6. Quick Start, Configuration & CLI Reference

### Prerequisites

* **Node.js `>= 22.0.0`** (uses built-in `node:crypto`, `node:fs`, and native `fetch` with zero third-party CLI dependencies).
* **Optional:** `GEMINI_API_KEY` environment variable if running live instrumented turns (`--live-gemini` or `run-ablation.mjs --execute`).

### Configuration & Environment Reference

| Setting / Variable | Location | Default | Purpose |
|---|---|---|---|
| `projectTag` | `agentic-research-kit/airk.config.json` | `"default-project"` | Canonical kebab-case identifier attached to new runs and multi-repo imports |
| `skillsDirs` | `agentic-research-kit/airk.config.json` | `["../skills"]` | Relative directories scanned by `sync-telemetry.mjs` to index `SKILL.md` token weights |
| `publishTargets` | `agentic-research-kit/airk.config.json` | `["../public/research"]` | Static host folders populated when `--publish` is passed |
| `GEMINI_API_KEY` | Process env (`.env.local` / shell) | *Unset* | Enables live `usageMetadata` capture in `record-run.mjs --live-gemini` and `run-ablation.mjs --execute` |
| `ARK_TELEMETRY` | Process env (`on` / `off`) | `"on"` | Runtime kill-switch overriding emitter behavior without modifying code |
| `VITE_ARK_DEFAULT_PROJECT` | Build-time Vite env | `"all"` | Pre-selects a specific `project_tag` filter when `/research/dashboard` loads |
| `VITE_GTM_ID` | `/analytics.ts` / Vite env | `"GTM-T7CPQ5S4"` | Centralized Google Tag container ID injected once immediately after `<head>` |
| `VITE_ANALYTICS_ENABLED` | `/analytics.ts` / Vite env | `"true"` | Global kill-switch for centralized Tag Manager & analytics injection |

### 6-Step CLI Workflow

```bash
# 1. Install standalone dashboard dependencies inside ARK (once per clone)
npm --prefix agentic-research-kit/research-dashboard install

# 2. Scan skills/, hydrate runs.json & runs.jsonl, and update syncedSnapshot.ts
node agentic-research-kit/scripts/sync-telemetry.mjs

# 3. Build portable Vite bundle (outputs to agentic-research-kit/dist/) & publish to public/research/
npm --prefix agentic-research-kit/research-dashboard run build
node agentic-research-kit/scripts/sync-telemetry.mjs --publish

# 4. Record a new sanitized routing trace tagged to your repository
node agentic-research-kit/scripts/record-run.mjs \
  --project your-project-tag \
  --mode CODE_AND_ARCHITECTURE_MODE \
  --tier route_2 \
  --arch skill_md \
  --persona Systems_Architect \
  --skills skills/your-skill/SKILL.md \
  --rejected-skills "skills/other/SKILL.md|Out of domain scope" \
  --prompt "Describe task here (hashed immediately via SHA-256; never saved in raw form)"

# 5. Aggregate traces from another project into this central observatory
node agentic-research-kit/scripts/sync-telemetry.mjs \
  --import ../xplrst-design-md/agentic-research-kit/data/runs.json \
  --project xplrst-design-md \
  --publish

# 6. Run paired format x tier ablation pre-flight matrix (add --execute with GEMINI_API_KEY)
node agentic-research-kit/scripts/run-ablation.mjs
```

### Firebase Spark Plan Static Hosting Deployment

This workspace includes root [`firebase.json`](./firebase.json), [`firebase-config.json`](./firebase-config.json), [`firebase-config.ts`](./firebase-config.ts), [`.firebaserc`](./.firebaserc), and default-deny [`firestore.rules`](./firestore.rules) configured for **100% Firebase Spark Plan compliance** (static CDN hosting only, zero Blaze-only Cloud Functions or App Hosting compute, zero unrequested Firestore reads/writes):

```bash
# 1. Build standalone /research observatory + root overview bundle into dist/
npm run build:research
npm run build

# 2. Deploy static Hosting bundle & default-deny Firestore rules (Spark Plan)
firebase deploy --only hosting,firestore:rules
```

---

## 7. AGENT Instructions: Initial Project Setup Prompt

When you pull this template repository into a **new Google AI Studio project** (or clone it into an existing codebase), configure your coding agent on **Turn 1**:

1. **Wire System Instructions:** Copy [`agentic-research-kit/templates/system-instruction.xml`](./agentic-research-kit/templates/system-instruction.xml) into your AI Studio **System Instructions** so `[TELEMETRY=ON]` / `[TELEMETRY=OFF]` directives deterministically route intents (`CODE_AND_ARCHITECTURE_MODE`, `CONTENT_TRANSLATION_MODE`, `RESEARCH_EVAL_MODE`), enforce the `max 2-3 skills/turn` cap, and trigger `record-run.mjs` + `sync-telemetry.mjs`.
2. **Customize & Paste the Turn-1 Prompt:** Expand the prompt block below, replace `[PROJECT_NAME]`, `[PROJECT_TAG]`, `[HOST_MODE]`, and `[PRIMARY_PURPOSE]`, and submit it as your first message.

<details>
<summary><strong>Expand Turn-1 AI Studio / Coding Agent Initialization Prompt</strong></summary>

```markdown
[TELEMETRY=ON]

You are initializing a new project bootstrapped from the **Agentic Research Kit (`ARK`) GitHub Template Repository**.

### Repository Context
This workspace already contains:
- `agentic-research-kit/`: The standalone, framework-agnostic ARK package (`airk.config.json`, `logger/`, zero-dependency `scripts/`, `templates/`, `research-dashboard/`, and canonical `data/`).
- `skills/`: The starter `SKILL.md` library (`telemetry-portability`, `research-dashboard`, `research/*`, and domain reference skills).
- `AGENTS.md`: The Multi-Agent Orchestrator, Persona Roster, and Skill Activation Efficiency Gate (`max 2-3 skills/turn`).
- `agentic-research-kit/templates/system-instruction.xml`: XML rules for `<routing_telemetry_on>`, `<routing_telemetry_off>`, and `<intent_routing>`.

### Target Project Configuration
- **Project Name:** `[PROJECT_NAME]`
- **Canonical `project_tag`:** `[PROJECT_TAG]` (kebab-case slug, e.g., `xplrst-design-md` or `my-app`)
- **Host Mode:** `[SELECT ONE: NEW_TEMPLATE_PROJECT | INTEGRATE_EXISTING_NEXTJS | INTEGRATE_EXISTING_REACT_VITE | INTEGRATE_EXISTING_VANILLA_OR_EXPRESS]`
- **Primary App Purpose:** `[PRIMARY_PURPOSE]`

### Mandatory Execution Checklist

1. **Read Governance & Contracts First:**
   - Inspect `AGENTS.md`, `DESIGN.md`, `theme.ts`, `agentic-research-kit/airk.config.json`, `agentic-research-kit/AGENTIC_RESEARCH_KIT.md`, `agentic-research-kit/TELEMETRY_SETUP.md`, and `skills/ark/telemetry-portability/SKILL.md`.
   - Do NOT invent metrics or fabricate `usageMetadata`; preserve `[PENDING_RUN]` (`telemetry_status: "pending"` with `null` counters) whenever live API `usageMetadata` is absent.

2. **Configure Project Identity & Telemetry Store:**
   - Set `"projectTag": "[PROJECT_TAG]"` inside `agentic-research-kit/airk.config.json`.
   - Update `agentic-research-kit/research-dashboard/config/dashboard.config.ts` (`projectTitle`, `siteHomeUrl`, `siteHomeLabel`, and `projectLabels["[PROJECT_TAG]"]`).
   - If starting a fresh project log, confirm whether historical baseline traces in `agentic-research-kit/data/runs.jsonl` should be cleared (`runs.jsonl` empty, `runs.json` = `[]`) or preserved for multi-project comparison; ensure `projectLabels` maps all active `project_tag` values.
   - Update `AGENTS.md` (adapting the Persona Roster and `skills/` directory to `[PRIMARY_PURPOSE]` while preserving `Portability_Architect`, `Data_Visualization_Engineer`, and `Research_Assistant`).

3. **Build & Mount the Standalone `/research` Observatory:**
   - Install ARK dashboard dependencies: `npm --prefix agentic-research-kit/research-dashboard install`
   - Run `node agentic-research-kit/scripts/sync-telemetry.mjs` FIRST so `syncedSnapshot.ts` and `skills-manifest.json` exist before TypeScript/Vite compilation.
   - Typecheck and build the standalone observatory:
     `npm --prefix agentic-research-kit/research-dashboard run typecheck`
     `npm --prefix agentic-research-kit/research-dashboard run build`
   - Publish `agentic-research-kit/dist/` to static host targets (`node agentic-research-kit/scripts/sync-telemetry.mjs --publish`).
   - Wire both `/research` and `/research/dashboard` routes using the matching adapter in `agentic-research-kit/templates/integration-examples/` (`nextjs-research-route.tsx`, `react-mount.tsx`, `vanilla-js-mount.html`, or `node-express-server.mjs`), and ensure root `tsconfig.json` / `eslint.config.mjs` ignore `agentic-research-kit/research-dashboard/node_modules`.

4. **CRITICAL — If Creating a New Project from This Template (`NEW_TEMPLATE_PROJECT`):**
   - Create a clean, responsive, accessible **React-based static HTML landing/overview page** (rendered at `/`) for `[PROJECT_NAME]` that:
     1. Introduces the **Agentic Research Kit (`ARK`)** architecture, why empirical agent routing telemetry exists, and the active `[PROJECT_TAG]` workspace configuration.
     2. Displays quick-start developer cards (Telemetry Logger, `SKILL.md` Catalog, Multi-Option Estimator, Multi-Project Aggregation).
     3. Includes a **clear, prominent working link (`<a href="/research">`) to the `/research` dashboard** (plus optional secondary link to `/research/dashboard`).
     4. Compiles cleanly as static HTML (`output: 'export'` for Next.js or `vite build` static `dist/` for React + Vite) with zero runtime backend dependencies.

5. **Record Setup Trace & Verify End-to-End Parity:**
   - Record the initialization run with `node agentic-research-kit/scripts/record-run.mjs --project "[PROJECT_TAG]" --tier route_2 --arch skill_md ...` and re-publish `dist/` + `public/research/` so the bundled snapshot matches `runs.json` SHA-256 byte-for-byte.
   - Run typecheck, zero-warning lint, and production static build.
   - Verify HTTP `200` responses for `/`, `/research`, `/research/dashboard`, `/research/index.html`, and `/research/data/runs.json`.
```

</details>

---

## 8. Companion Documentation & Extensibility Guide

### Companion Documentation Map

| Resource | Path | Purpose |
|---|---|---|
| **Governance & Release History** | [`CHANGELOG.md`](./CHANGELOG.md) · [`AGENTS.md`](./AGENTS.md) | SemVer release notes (Keep a Changelog) and full 36-skill Persona Roster |
| **Design, Analytics & Hosting** | [`DESIGN.md`](./DESIGN.md) · [`theme.ts`](./theme.ts) · [`analytics.ts`](./analytics.ts) · [`firebase.json`](./firebase.json) | Stitch design system, centralized M3 tokens, single-tag GTM registry, and Spark Plan hosting |
| **Architecture & Portability Contract** | [`agentic-research-kit/AGENTIC_RESEARCH_KIT.md`](./agentic-research-kit/AGENTIC_RESEARCH_KIT.md) | Core isolation guarantees, compatibility matrix, and directory map |
| **Empirical Study & Methodology** | [`agentic-research-kit/AGENTIC_RESEARCH_README.md`](./agentic-research-kit/AGENTIC_RESEARCH_README.md) | Four research questions, `[PENDING_RUN]` rules, privacy & kill-switch protocol |
| **Drop-In Setup & Walkthroughs** | [`agentic-research-kit/TELEMETRY_SETUP.md`](./agentic-research-kit/TELEMETRY_SETUP.md) | Next.js, React + Vite, Vanilla JS, Express, and `xplrst-design-md` integration |
| **Template System Instruction** | [`agentic-research-kit/templates/system-instruction.xml`](./agentic-research-kit/templates/system-instruction.xml) | `<routing_telemetry_on>`, `<routing_telemetry_off>`, `<intent_routing>` |
| **Template Governance Files** | [`agentic-research-kit/templates/AGENTS.template.md`](./agentic-research-kit/templates/AGENTS.template.md) · [`SKILL.template.md`](./agentic-research-kit/templates/SKILL.template.md) | Starter multi-agent Persona Roster and lean `SKILL.md` frontmatter blueprint |
| **Framework Adapters** | [`agentic-research-kit/templates/integration-examples/`](./agentic-research-kit/templates/integration-examples/) | Copy-paste wrappers for Next.js, React, Vanilla JS, and Express |
| **Curated Skill Library** | [`skills/`](./skills/) | Pre-indexed core, research, changelog, and reference domain skills |

### Extending ARK (Skills, Pricing & Observatory Views)

* **Adding a Domain `SKILL.md`:** Copy `agentic-research-kit/templates/SKILL.template.md` into `skills/<your-domain>/SKILL.md`, keep total length under `1,000` estimated tokens (`~3,800` characters) to avoid `COMPRESS_SPEC` flags, and run `node agentic-research-kit/scripts/sync-telemetry.mjs` to update `skills-manifest.json`.
* **Adding a Custom Model Pricing Profile:** Append a new `model_id` entry to `MODEL_PRICING` in `agentic-research-kit/logger/pricing.ts` with `(r_in, r_cache, r_out, r_reason)` rates per $10^6$ tokens.
* **Adding an Observatory Panel:** Add derived rollups in `agentic-research-kit/research-dashboard/lib/parser.ts`, render an inline `<svg>` component in `research-dashboard/components/` using `styles/tokens.css` variables, and re-run `npm --prefix agentic-research-kit/research-dashboard run build`.

---

## 9. Assumptions, Limitations & Forecasted Roadmap

### Current Methodological Assumptions & Caveats

* **Tokenizer Approximation:** Pre-flight estimates use calibrated character-per-token ratios ($\delta \in \{3.1, 3.2, 3.8\}$) rather than local BPE/SentencePiece binaries so the CLI remains zero-dependency; exact token counts require live `usageMetadata` or `ai.models.countTokens`.
* **Static Sync Cadence:** Because ARK runs with zero backend database, cross-repo telemetry updates appear in `/research/dashboard` after `sync-telemetry.mjs --merge-imports --publish` is executed and deployed.
* **Sample Size & Cache Warmth:** Small ablation cohorts ($n < 10$ per arm) are sensitive to prefix-cache warmup; always inspect the $\Delta h > 15\%$ confound indicator before generalizing format efficiency claims.

### Forecasted Roadmap & Planned Improvements

#### Near-Term (`v1.2` — Developer Experience & Statistical Rigor)
* **Zero-Config Bootstrap CLI (`ark init` & `ark doctor`):** Interactive single-command scaffold that auto-detects host framework (Next.js, Vite, Astro, Express), patches `tsconfig`/`eslint` exclusions, configures `airk.config.json`, and checks SHA-256 sync health.
* **Paired Bootstrap Confidence Intervals ($95\%\text{ CI}$) & Significance Tests:** Upgrade `TierArchChart` and `exportSummaryToLatex` with non-parametric Wilcoxon signed-rank $p$-values and $B = 1000$ bootstrap confidence intervals across paired ablation arms.
* **One-Click Central Sync Action (`GitHub Actions`):** Reusable `.github/workflows/ark-telemetry-sync.yml` template that validates `runs.json` schema parity on pull requests and opens automated central observatory import PRs from satellite repositories.

#### Mid-Term (`v1.5` — Multi-Model & Semantic Skill Intelligence)
* **Multi-Provider `usageMetadata` Adapters:** First-class `tokenAccounting.ts` mappers and pricing tables for Anthropic (`cache_read_input_tokens`, `thinking_tokens`), OpenAI (`reasoning_tokens`, `cached_tokens`), and self-hosted OpenRouter / vLLM / Ollama endpoints.
* **Semantic Overlap & Trigger Conflict Detector:** Extend `skill_pruning_auditor` with lightweight cosine similarity checks over skill descriptions and trigger keywords to flag redundant `SKILL.md` candidates before context drag accumulates.
* **Token-Savings Waterfall Chart:** Native `<svg>` chart visualizing cumulative counterfactual USD and token savings (`tokens_saved_vs_max_route`) over project lifecycle cohorts.

#### Long-Term Research Horizon (`v2.0` — Adaptive Routing & Closed-Loop Calibration)
* **Empirical Calibration Regression (`tokenEstimator` v2):** Automatically fit empirical $\delta(\text{profile})$ and $P_{\text{rework}}$ coefficients from historical `observed` vs. `pre_flight_estimate` residuals inside each repository.
* **Live Telemetry Collector Edge Adapter:** Optional Cloudflare Worker / Firebase App Hosting static-plus-edge adapter enabling multi-contributor telemetry submission with GitHub OAuth sign-off while retaining Spark-free archival reads.
* **Interactive Ablation Replay Sandbox:** Export anonymized `prompt_hash` trace bundles + `skills-manifest.json` snapshots so external researchers can reproduce paired routing ablations independently.
