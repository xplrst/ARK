---
name: research-dashboard
skill_id: research-dashboard
skill_path: skills/ark/research-dashboard/SKILL.md
description: Build, style, integrate, and audit the decoupled, portable /research telemetry dashboard visualizing agent-routing runs.jsonl logs with Material Design 3 dark tokens synced from /DESIGN.md and /theme.ts, zero-bloat SVG/CSS charts, and 100/100 Lighthouse compliance.
owner_persona: Data_Visualization_Engineer
supporting_persona: Portability_Architect
---

# Research Dashboard (`skills/ark/research-dashboard/SKILL.md`)

## 1. Mission & Scope
Use this skill whenever creating, modifying, porting, or auditing the `/research` (or `/case-study`) telemetry dashboard, its `runs.jsonl` ingestion adapter, its data visualization components, or its standalone static build output.

### Primary Objectives
1. **Clear, intuitive telemetry visualization:** Present agent-routing decisions (`runs.jsonl`), route tiers (`route_1`, `route_2`, `route_3`), routing architectures (`markdown`, `xml`, `persona_selection`, `skill_md`), token usage, candidate persona/`SKILL.md` match scores, rejection reasons, and kill-switch activations so patterns and anomalies stand out immediately.
2. **Portable, decoupled architecture:** Keep the dashboard decoupled from the primary site so it serves at `/research` (`mysite.com/research`) and drops into additional projects via configuration and `runs.jsonl` wiring.
3. **Strict runtime & quality standards:** Maintain **100/100 Chrome DevTools Lighthouse** scores (Performance, Accessibility, Best Practices, SEO) and stay comfortably within **Firebase Hosting Spark Tier** static hosting limits.

---

## 2. Decoupled Directory & Portability Structure
Isolate all dashboard source, configuration, styles, and fixtures in a standalone module so primary site routes and layouts remain untouched:

agentic-research-kit/research-dashboard/
├── config/
│   └── dashboard.config.ts   # Project name, basePath ("/research/dashboard"), relative "./data/..." URLs, tiers, projectLabels
├── data/
│   ├── runs.jsonl            # Telemetry log lines (one JSON object per line)
│   └── fixtures.ts           # Fallback dataset used when runs.jsonl is missing, empty, or malformed
├── lib/
│   ├── schema.ts             # TypeScript interfaces & runtime shape checks
│   └── parser.ts             # Line-by-line JSONL parser, resilient error handler, and O(n) aggregator
├── components/
│   ├── KpiStrip.tsx          # 4-card summary strip (total runs, tokens, mean match score, kill-switch rate)
│   ├── TierArchChart.tsx     # Route tier & architecture token/volume comparison (native SVG + CSS)
│   ├── CandidateMatrix.tsx   # Persona & SKILL.md match_score bars + rejection_reason frequency breakdown
│   └── RunInspector.tsx      # Filterable run table + accessible detail drawer/panel
└── styles/
    └── tokens.css            # Material Design 3 dark theme tokens (support.google.com/?dark=1 style)

### Portability Rules for New Projects
- **Single Config Source:** Read site title, `/research` mount path, `runs.jsonl` fetch URL, tier order (`route_1`, `route_2`, `route_3`), and architecture labels from `config/dashboard.config.ts`—never hardcode project-specific labels inside components.
- **Static Hosting First:** Serve `runs.jsonl` as a static asset (for example, `/research/data/runs.jsonl`) or pre-aggregated static JSON during build. Do not require server-side rendering, Cloud Functions, or live database queries to render the dashboard.
- **Graceful Fixture Fallback:** When `runs.jsonl` is unavailable or empty—or when individual lines fail JSON/schema validation—skip invalid lines with a non-blocking status notice and fall back to `data/fixtures.ts` so the dashboard remains interactive.

---

## 3. Material Design 3 (M3) Dark Theme Tokens
Style surfaces and borders after the dark-mode hierarchy of `https://support.google.com/?dark=1` using semantic `--md-sys-color-*` custom properties. Maintain WCAG AA contrast (`>= 4.5:1` for text, `>= 3:1` for chart strokes, borders, and focus rings).

/* research-dashboard/styles/tokens.css */
:root {
  /* M3 Dark Surfaces */
  --md-sys-color-background: #131314;
  --md-sys-color-surface: #131314;
  --md-sys-color-surface-container-low: #1b1b1d;
  --md-sys-color-surface-container: #1e1f20;
  --md-sys-color-surface-container-high: #282a2c;
  --md-sys-color-surface-container-highest: #333537;

  /* Text & Outlines */
  --md-sys-color-on-surface: #e3e3e3;
  --md-sys-color-on-surface-variant: #c4c7c5;
  --md-sys-color-outline: #8e918f;
  --md-sys-color-outline-variant: #444746;

  /* Data Series & Accents */
  --md-sys-color-primary: #a8c7fa;
  --md-sys-color-on-primary: #062e6f;
  --md-sys-color-primary-container: #0842a0;
  --md-sys-color-secondary: #7fcfff;
  --md-sys-color-tertiary: #6dd58c;

  /* Status & Telemetry Indicators */
  --md-sys-color-success: #6dd58c;
  --md-sys-color-warning: #fdd663;
  --md-sys-color-error: #f2b8b5;
  --md-sys-color-error-container: #8c1d18;

  /* Radii & Spacing Tokens */
  --md-sys-shape-corner-medium: 12px;
  --md-sys-shape-corner-large: 16px;
  --md-sys-shape-corner-full: 9999px;
}

.telemetry-tabular {
  font-variant-numeric: tabular-nums;
}

### Visual Clarity Guidelines
- Apply `font-variant-numeric: tabular-nums` to all counts, token totals, match scores, cost figures, and timestamps so rows align cleanly and numbers do not shift horizontally during filtering.
- Always pair color with explicit text labels or badges (`SELECTED`, `REJECTED`, `KILL_SWITCH`) so status is readable without relying on hue alone.

---

## 4. Telemetry Data Model (`runs.jsonl`)
Each newline-delimited JSON record in `runs.jsonl` represents a single agent-routing execution:

export interface EvaluatedCandidate {
  kind: "persona" | "skill";
  name: string;               // e.g., "Data_Visualization_Engineer" or "skills/ark/research-dashboard/SKILL.md"
  match_score: number;        // 0.0 to 1.0 (or 0 to 100; normalize consistently in parser.ts)
  selected: boolean;
  rejection_reason?: string;  // Present when selected === false
}

export interface RoutingRunRecord {
  run_id: string;
  timestamp: string;          // ISO-8601 timestamp
  mode: string;               // e.g., "CODE_AND_ARCHITECTURE_MODE" | "CONTENT_TRANSLATION_MODE"
  architecture: "markdown" | "xml" | "persona_selection" | "skill_md" | string;
  route_tier: "route_1" | "route_2" | "route_3" | string;
  selected_persona: string;
  selected_skill_path: string;
  candidates_evaluated: EvaluatedCandidate[];
  tokens: {
    input: number;
    output: number;
    total: number;
    estimated_cost_usd?: number;
  };
  kill_switch: {
    enabled: boolean;
    triggered: boolean;
    reason?: string;
  };
  latency_ms?: number;
}

---

## 5. Dashboard Views & Visualization Standards

1. **KPI Summary Strip (`KpiStrip.tsx`):**
   - Show 4 high-signal KPIs for the active filter set: **Total Runs**, **Total & Mean Tokens**, **Mean Winning Match Score**, and **Kill-Switch Trigger Rate**.
2. **Tier & Architecture Comparison (`TierArchChart.tsx`):**
   - Build charts with **native inline `<svg>` and CSS layout** rather than heavy third-party charting libraries (`recharts`, `chart.js`, full `d3`) to keep bundles lean and preserve 100/100 Performance.
   - Compare `route_1`, `route_2`, and `route_3` alongside `markdown`, `xml`, `persona_selection`, and `skill_md` across token totals and run counts.
3. **Persona & `SKILL.md` Evaluation Inspector (`CandidateMatrix.tsx`):**
   - Display candidate `match_score` bars and group `rejection_reason` counts for unselected personas and `SKILL.md` paths so routing rules can be refined empirically.
4. **Filterable Run Log & Detail Inspector (`RunInspector.tsx`):**
   - Support filtering by `route_tier`, `architecture`, `mode`, `selected_persona`, `kill_switch.triggered`, and text search (`run_id`, persona, or skill path).
   - Provide an accessible detail view showing the selected run's token breakdown, kill-switch status, and every evaluated candidate's `match_score` and `rejection_reason`.

---

## 6. 100/100 Lighthouse Verification Checklist
Verify all four pillars before finishing any change:

- **Performance (100):**
  - Explicit `width` and `height` or aspect ratios on `<svg>` and media elements so Cumulative Layout Shift stays at `0`.
  - Single-pass client-side filtering and aggregation (`O(n)`) with memoized selectors and zero unnecessary re-renders.
- **Accessibility (100):**
  - Every chart `<svg>` has `role="img"`, `aria-labelledby`, and descriptive `<title>` / `<desc>` elements, plus accessible text/table summaries.
  - All controls, filters, and selectable rows support keyboard navigation and visible `:focus-visible` focus indicators (`2px solid var(--md-sys-color-primary)`).
- **Best Practices (100):**
  - Safe JSON parsing per line (`try / catch`), zero `eval` or unsanitized HTML injection, and clean fallback behavior when `runs.jsonl` is empty or missing.
- **SEO (100):**
  - Valid semantic landmarks (`<main>`, `<section>`, `<header>`, `<nav>`), single `<h1>` per page, logical heading order (`<h1>`–`<h3>`), descriptive page title and meta description, and static HTML output for `/research`.

---

## 7. Drop-In Integration Workflow for Additional Projects
To integrate data logging and the `/research` dashboard into another repository:
1. Copy `research-dashboard/` into the target project and mount it at `/research` (static export or standalone route).
2. Update `config/dashboard.config.ts` with the project's `siteName`, `basePath: "/research"`, `dataUrl`, and custom tier/architecture labels.
3. Emit routing telemetry events matching `RoutingRunRecord` into `runs.jsonl` (or export from your case-study runner).
4. Run a static build and verify `runs.jsonl` loads cleanly alongside the fixture fallback and Lighthouse checks.

---

## 8. Pre-Edit Checklist
Before editing or generating code for the dashboard:
1. Confirm changes remain inside `research-dashboard/` and keep `/research` decoupled from core site pages.
2. Confirm colors and surfaces synchronize with `/DESIGN.md`, centralized `/theme.ts` (`ARK_DASHBOARD_THEME_OVERRIDES`), and `--md-sys-color-*` tokens in `research-dashboard/styles/tokens.css`.
3. Confirm visualizations use native SVG/HTML without adding heavy charting dependencies.