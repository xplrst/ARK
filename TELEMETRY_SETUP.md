# Agentic Research Kit (`ARK`) — Complete Telemetry & Multi-Project Setup Guide

> **Document Purpose:** End-to-end, copy-paste setup manual for integrating **`agentic-research-kit/` (`ARK`)** into any codebase (**Next.js**, **React + Vite**, **Vanilla JS**, or **Node/Express**), including a complete worked setup for **Design Token Studio / `xplrst-design-md`** and full templates for System Instructions (`<routing_telemetry_on>`, `<intent_routing>`), `AGENTS.md` Personas, and `SKILL.md` files.

---

## Table of Contents
1. [Step 1 — Clone `agentic-research-kit/` into Your Project](#step-1--clone-agentic-research-kit-into-your-project)
2. [Step 2 — Configure `airk.config.json` & Dashboard Settings](#step-2--configure-airkconfigjson--dashboard-settings)
3. [Step 3 — Framework Integration Guides (Non-Next.js & Next.js)](#step-3--framework-integration-guides-non-nextjs--nextjs)
4. [Step 4 — Worked Integration: Design Token Studio (`xplrst-design-md`)](#step-4--worked-integration-design-token-studio-xplrst-design-md)
5. [Step 5 — Central `/research` & `/research/dashboard` Aggregation](#step-5--central-research--researchdashboard-aggregation)
6. [Step 6 — Required Governance Examples (System Instructions, `AGENTS.md`, `SKILL.md`)](#step-6--required-governance-examples-system-instructions-agentsmd-skillmd)
7. [Step 7 — Verification & Troubleshooting Checklist](#step-7--verification--troubleshooting-checklist)

---

## Step 1 — Clone `agentic-research-kit/` into Your Project

Copy the self-contained `agentic-research-kit/` folder into the root of your target repository:

```bash
# From the parent workspace directory:
cp -r path/to/central-repo/agentic-research-kit ./agentic-research-kit

# Clear any central-repo runs if starting a fresh satellite log (optional; keep Showcase Fixtures intact):
: > agentic-research-kit/data/runs.jsonl
printf "[]\n" > agentic-research-kit/data/runs.json

# Install standalone dashboard build dependencies inside ARK (isolated from host package.json):
npm --prefix agentic-research-kit/research-dashboard install
```

Add optional ignore rules to your host `.gitignore` (if you keep scratch traces local) while deciding whether `agentic-research-kit/data/runs.json` is committed for shared telemetry:

```gitignore
# Optional: ignore local-only experimental scratch files
agentic-research-kit/data/*.local.jsonl
agentic-research-kit/research-dashboard/node_modules/
```

---

## Step 2 — Configure `airk.config.json` & Dashboard Settings

Edit **`agentic-research-kit/airk.config.json`** to declare your project identifier (`projectTag`), where your repo stores `SKILL.md` files (`skillsDirs`), and where static dashboard builds should publish (`hostPublishDirs`):

```json
{
  "kitName": "Agentic Research Kit (ARK)",
  "schemaVersion": "1.0",
  "projectTag": "xplrst-design-md",
  "skillsDirs": ["skills"],
  "canonicalDataDir": "agentic-research-kit/data",
  "importsDir": "agentic-research-kit/data/imports",
  "dashboardDir": "agentic-research-kit/research-dashboard",
  "distDir": "agentic-research-kit/dist",
  "snapshotTsPath": "agentic-research-kit/research-dashboard/data/syncedSnapshot.ts",
  "hostPublishDirs": ["public/research"],
  "extraDataMirrors": [],
  "skillPathAliases": {}
}
```

Customize dashboard UI titles/labels in `agentic-research-kit/research-dashboard/config/dashboard.config.ts` (or via build-time env vars `VITE_ARK_TITLE`, `VITE_ARK_HOME_URL`, `VITE_ARK_HOME_LABEL`):

```ts
export const DASHBOARD_CONFIG = {
  projectTitle: 'xplrst-design-md · ARK Telemetry Observatory',
  siteHomeUrl: '/',
  siteHomeLabel: '← Back to Design Token Studio',
  dataUrl: './data/runs.jsonl', // Relative `./` works at ANY subpath!
  manifestUrl: './data/skills-manifest.json',
  projectLabels: {
    'xplrst-design-md': 'Design Token Studio (xplrst-design-md)',
    'personal-site': 'Personal Site (Central Hub)',
  },
  // ...
};
```

> **Note:** Because `vite.config.ts` uses `base: './'`, you do **not** need to hardcode `/research/` vs. `/research/dashboard/` in Vite when building `agentic-research-kit/dist/`.

---

## Step 3 — Framework Integration Guides (Non-Next.js & Next.js)

### Option A: React + Vite SPA (e.g., Design Token Studio, SaaS SPAs)

1. Build & publish the standalone ARK bundle into your React app's static `public/` directory:

```bash
npm --prefix agentic-research-kit/research-dashboard run build
node agentic-research-kit/scripts/sync-telemetry.mjs --publish
```

2. Mount `agentic-research-kit/templates/integration-examples/react-mount.tsx` inside your router at `/research` or `/research/dashboard`:

```tsx
import { ArkResearchDashboard } from './ArkResearchDashboard';

// Inside React Router / TanStack Router / custom switch:
<Route
  path="/research/dashboard"
  element={<ArkResearchDashboard src="/research/index.html" />}
/>
```

*(Bonus: Ensure Vite / TypeScript in your root repo ignores `agentic-research-kit/research-dashboard/node_modules` in ESLint if running root `eslint .`.)*

---

### Option B: Vanilla JS / Static HTML / Static Site Generators (Zero Bundler Host)

1. Serve `agentic-research-kit/dist/` directly under `/research/` or `/research/dashboard/` (or inspect `agentic-research-kit/templates/integration-examples/vanilla-js-mount.html`).
2. Emit identical `RoutingRunRecord` v1.0 traces directly from pure browser JavaScript using Web Crypto API SHA-256:

```html
<iframe src="/research/index.html" style="width:100%;height:100vh;border:0;" title="ARK"></iframe>

<script type="module">
  async function emitVanillaTrace(promptText) {
    const hashBuf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(promptText));
    const promptHash = Array.from(new Uint8Array(hashBuf))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');

    return {
      schema_version: '1.0',
      run_id: `trace_${Date.now().toString(36)}`,
      timestamp: new Date().toISOString(),
      mode: 'CODE_AND_ARCHITECTURE_MODE',
      architecture: 'skill_md',
      route_tier: 'route_2',
      model_id: 'gemini-2.5-flash',
      selected_persona: 'Design_Token_Architect',
      selected_skill_path: 'skills/design-tokens/SKILL.md',
      experiment_cohort: 'routing_ablation_v1',
      project_tag: 'xplrst-design-md',
      prompt_hash: promptHash,
      candidates_evaluated: [
        { kind: 'persona', name: 'Design_Token_Architect', match_score: 0.96, selected: true },
        { kind: 'skill', name: 'skills/design-tokens/SKILL.md', match_score: 0.95, selected: true },
      ],
      tokens: {
        input: null,
        output: null,
        thoughts: null,
        cached: null,
        total: null,
        pre_flight_estimate: 2600,
        telemetry_status: 'pending',
      },
      kill_switch: { enabled: true, triggered: false },
      latency_ms: null,
    };
  }
</script>
```

You can also use the ARK TypeScript library (`agentic-research-kit/logger/index.ts`) directly with esbuild/Vite/tsx:

```ts
import { formatRoutingRunLine } from './agentic-research-kit/logger/index.ts';

const { line, record } = await formatRoutingRunLine({
  run_id: `trace_${Date.now()}`,
  mode: 'CODE_AND_ARCHITECTURE_MODE',
  architecture: 'skill_md',
  route_tier: 'route_2',
  model_id: 'gemini-2.5-flash',
  selected_persona: 'Design_Token_Architect',
  selected_skill_path: 'skills/design-tokens/SKILL.md',
  project_tag: 'xplrst-design-md',
  raw_prompt_for_hash: 'Export M3 tonal CSS variables and validate WCAG AA contrast',
  candidates_evaluated: [
    { kind: 'persona', name: 'Design_Token_Architect', match_score: 0.96, selected: true },
    { kind: 'skill', name: 'skills/design-tokens/SKILL.md', match_score: 0.95, selected: true },
  ],
  tokens: { input: null, output: null, total: null, telemetry_status: 'pending' },
  kill_switch: { enabled: true, triggered: false },
});
```

---

### Option C: Node.js / Express Backend Server

Use `agentic-research-kit/templates/integration-examples/node-express-server.mjs`:
- Serves `agentic-research-kit/dist/` at both `/research` and `/research/dashboard`.
- Serves `agentic-research-kit/data/` at `/research/data` & `/research/dashboard/data` with `Cache-Control: no-cache`.
- Exposes an optional `POST /api/telemetry` collector that enforces `TELEMETRY_KILL_SWITCH` and runs `sync-telemetry.mjs` automatically.

---

### Option D: Next.js App Router (including `output: 'export'`)

1. Add `app/research/page.tsx` and `app/research/dashboard/page.tsx` using `agentic-research-kit/templates/integration-examples/nextjs-research-route.tsx`.
2. Add convenience scripts to your root `package.json`:

```json
{
  "scripts": {
    "prebuild:research": "node agentic-research-kit/scripts/sync-telemetry.mjs",
    "build:research": "npm --prefix agentic-research-kit/research-dashboard run build && node agentic-research-kit/scripts/sync-telemetry.mjs --publish",
    "typecheck:research": "npm --prefix agentic-research-kit/research-dashboard run typecheck",
    "telemetry:sync": "node agentic-research-kit/scripts/sync-telemetry.mjs",
    "telemetry:merge": "node agentic-research-kit/scripts/sync-telemetry.mjs --merge-imports --publish",
    "telemetry:record": "node agentic-research-kit/scripts/record-run.mjs",
    "telemetry:ablate": "node agentic-research-kit/scripts/run-ablation.mjs"
  }
}
```

3. Exclude `agentic-research-kit/research-dashboard` in root `tsconfig.json` and ignore `agentic-research-kit/research-dashboard/node_modules/**` in `eslint.config.mjs`.

---

## Step 4 — Worked Integration: Design Token Studio (`xplrst-design-md`)

This exact setup plugs **ARK** into **Design Token Studio / `xplrst-design-md`** with an identical `runs.json` / `runs.jsonl` output:

1. **Copy `agentic-research-kit/`** into the `xplrst-design-md` root directory.
2. **Set `projectTag` in `xplrst-design-md/agentic-research-kit/airk.config.json`:**
   - `"projectTag": "xplrst-design-md"`
   - Set `"hostPublishDirs": ["public/research"]` (or `"static/research"` if using a static framework).
3. **Add `xplrst-design-md` `SKILL.md` files** under `skills/design-tokens/SKILL.md` (see Section 6C below).
4. **Record routing runs during development:**

```bash
node agentic-research-kit/scripts/record-run.mjs \
  --project xplrst-design-md \
  --mode CODE_AND_ARCHITECTURE_MODE \
  --tier route_2 \
  --arch skill_md \
  --persona Design_Token_Architect \
  --skills skills/design-tokens/SKILL.md \
  --rejected-skills "skills/marketing-copy/SKILL.md|Token parser task; zero marketing copy" \
  --prompt "Generate DESIGN.md tonal ramp & WCAG contrast check"
```

5. **Result:**
   - `xplrst-design-md/agentic-research-kit/data/runs.json` and `public/research/data/runs.json` are generated with the **exact same `RoutingRunRecord` v1.0 schema** and `"project_tag": "xplrst-design-md"`.
   - `xplrst-design-md` renders its local dashboard at `/research` or `/research/dashboard`.

---

## Step 5 — Central `/research` & `/research/dashboard` Aggregation

To view **every project together** inside your central `/research/dashboard` observatory:

### Method 1: CLI Merge via `data/imports/` (Recommended for Git/CI)
1. Copy `xplrst-design-md`'s `runs.json` (or `runs.jsonl`) into the central repo's imports folder:

```bash
cp ../xplrst-design-md/agentic-research-kit/data/runs.json \
   agentic-research-kit/data/imports/xplrst-design-md.runs.json
```

2. Run the merge + publish sync:

```bash
node agentic-research-kit/scripts/sync-telemetry.mjs --merge-imports --publish
```

Or import an arbitrary file directly from anywhere on disk:

```bash
node agentic-research-kit/scripts/sync-telemetry.mjs \
  --import ../xplrst-design-md/agentic-research-kit/data/runs.json \
  --project xplrst-design-md \
  --publish
```

`sync-telemetry.mjs` automatically:
- Deduplicates traces by `run_id`
- Stamps missing `project_tag` values
- Verifies SHA-256 parity across `agentic-research-kit/data/runs.json`, `agentic-research-kit/data/runs.jsonl`, and `public/research/data/`
- Enables the **Project / Repo** filter dropdown inside `RunInspector.tsx` and the `project_tag` column in CSV exports!

### Method 2: Instant Browser Inspection (Zero CLI)
Open your central `/research/dashboard`, click **Load .jsonl / .json**, and select `xplrst-design-md`'s `runs.json` directly in the browser to inspect charts and export LaTeX/CSV tables immediately.

---

## Step 6 — Required Governance Examples (System Instructions, `AGENTS.md`, `SKILL.md`)

Ready-to-copy templates also live inside [`agentic-research-kit/templates/`](./templates/).

### 6A. System Instruction Example (`<routing_telemetry_on>` & `<intent_routing>`)

Paste this XML block into AI Studio **System Instructions** or your agent orchestrator prompt header (`templates/system-instruction.xml`):

```xml
<system_instruction version="ark-1.0">
  <role>
    You are a Senior Systems Architect &amp; Multi-Agent Orchestrator governed by this
    repository's AGENTS.md roster and Agentic Research Kit (ARK) telemetry protocol.
  </role>

  <routing_telemetry_on trigger="[TELEMETRY=ON]" env_guard="CASE_STUDY_LOGGING=true &amp;&amp; TELEMETRY_KILL_SWITCH!=true">
    1. Perform deterministic intent classification BEFORE reading skill bodies or writing code.
    2. Evaluate candidate Personas and `SKILL.md` files; assign normalized match scores (0.00–1.00)
       and explicit `rejection_reason` strings for unselected candidates (skill cap: max 2–3 skills/turn).
    3. Estimate pre-flight token footprint (`pre_flight_estimate`) across candidate options (A / B / C).
    4. At task completion, emit a sanitized `RoutingRunRecord` v1.0 entry to canonical `runs.jsonl` / `runs.json`
       with `project_tag` (e.g., "xplrst-design-md" or "personal-site"), `prompt_hash` (SHA-256 only),
       and observed `usageMetadata` (or `"telemetry_status": "pending"` with `null` counters when unmeasured).
    5. Run `node agentic-research-kit/scripts/sync-telemetry.mjs` so `runs.jsonl`, `runs.json`, and
       `skills-manifest.json` remain SHA-256-identical across all host targets.
  </routing_telemetry_on>

  <routing_telemetry_off trigger="[TELEMETRY=OFF]" env_guard="TELEMETRY_KILL_SWITCH=true || CASE_STUDY_LOGGING=false">
    1. Halt full telemetry payload capture immediately.
    2. Emit zero extra routing telemetry blocks or disk appends (or record a minimal kill-switch stub).
    3. Proceed with normal task execution under `intent_routing` rules.
  </routing_telemetry_off>

  <intent_routing>
    <mode id="CODE_AND_ARCHITECTURE_MODE" triggers="implement,refactor,build,fix,schema,tokens,components,config">
      <route_tier id="route_1" condition="Single-file edit or config tweak; zero schema change">
        Activate 1 primary Persona + 1 targeted SKILL.md (low thinking budget).
      </route_tier>
      <route_tier id="route_2" condition="Multi-file feature, token studio rule, or route addition">
        Activate 1–2 Personas + 2–3 SKILL.md files (balanced thinking budget).
      </route_tier>
      <route_tier id="route_3" condition="Cross-system architecture, telemetry schema, or ablation audit">
        Activate multi-persona pipeline (Systems + Portability + Research/Viz) + max 3 SKILL.md files.
      </route_tier>
    </mode>

    <mode id="CONTENT_TRANSLATION_MODE" triggers="copy,docs,readme,case study,recruiter,overview">
      Route to narrative/documentation Persona and technical copywriting SKILL.md files; block unrequested code refactors.
    </mode>

    <mode id="RESEARCH_EVAL_MODE" triggers="ablation,telemetry,tokens,reasoning cost,skill pruning,runs.json">
      Route to Research_Assistant + Portability_Architect + Data_Visualization_Engineer;
      enforce `[PENDING_RUN]` discipline (never fabricate observed `usageMetadata`).
    </mode>

    <privacy_and_hygiene>
      - Never log raw user prompts, API keys (`AIza...`, `sk-...`), Bearer tokens, or email PII.
      - Never interpolate or guess observed token counts when post-execution `usageMetadata` was not captured.
    </privacy_and_hygiene>
  </intent_routing>
</system_instruction>
```

---

### 6B. `AGENTS.md` Persona Roster Example (`templates/AGENTS.template.md`)

```markdown
# AGENTS.md — xplrst-design-md Orchestrator & ARK Spec

## 1. Persona Roster & Accompanying Skills

| Persona | Domain Responsibility | Route Tier | Skill Paths |
|---|---|---|---|
| `Design_Token_Architect` | Token schema AST, `DESIGN.md` parser, M3 palette math, CSS custom-property emitter | `route_1`–`route_2` | `skills/design-tokens/SKILL.md` |
| `Research_Assistant` | Paired routing ablations, skill pruning audits, `[PENDING_RUN]` discipline | `route_3` | `skills/ark/routing_ablation_analyzer/SKILL.md` |
| `Portability_Architect` | `runs.json` / `runs.jsonl` v1.0 contract, `airk.config.json`, cross-repo merge & kill-switch | `route_2` | `skills/ark/telemetry-portability/SKILL.md` |
| `Data_Visualization_Engineer` | ARK dashboard UI (`research-dashboard/`), M3 dark tokens (`/theme.ts` + `styles/tokens.css`), native SVG charts | `route_2` | `skills/ark/research-dashboard/SKILL.md` |
| `Security_Quality_Guard` | Zero-error TypeScript/lint, dependency hygiene, secret redaction | `route_1` | `skills/security-quality/SKILL.md` |

## 2. Routing Precedence & Skill Cap
- Load **max 2–3 `SKILL.md` files** per turn (`Skill Activation Efficiency Gate`).
- Precedence: `Security & Privacy > Build Integrity > Empirical [PENDING_RUN] Honesty > Performance & A11y > Velocity`.
```

---

### 6C. `SKILL.md` Example (`skills/design-tokens/SKILL.md`)

```markdown
---
name: design-tokens
skill_id: design-tokens
description: Parse DESIGN.md specifications, enforce Material Design 3 tonal token roles, validate WCAG 2.1 AA contrast ratios, and emit CSS Custom Properties cleanly.
owner_persona: Design_Token_Architect
supporting_persona: Data_Visualization_Engineer
---

# Design Token Architecture (`skills/design-tokens/SKILL.md`)

## 1. Trigger Conditions
- Activate when editing `DESIGN.md` parsers, CSS custom-property generators, M3 tonal palettes, or WCAG contrast evaluators.
- Reject with `"Out of design-token scope"` on routing, documentation-only, or build-script changes.

## 2. Non-Negotiable Rules
1. Never hardcode ad-hoc hex colors in UI components; consume `--md-sys-color-*` variables only.
2. Enforce WCAG AA (`>= 4.5:1` body text, `>= 3.0:1` UI borders/chart strokes) programmatically.
3. Keep `SKILL.md` concise (~250–500 tokens) so ARK Skill Pruning Audits classify this skill as `RETAIN`.

## 3. Telemetry Hook
When `[TELEMETRY=ON]` is active, record candidate evaluation via:
`node agentic-research-kit/scripts/record-run.mjs --project xplrst-design-md --skills skills/design-tokens/SKILL.md ...`
```

---

## Step 7 — Verification & Troubleshooting Checklist

Run these four checks after integrating `agentic-research-kit/` into any repository:

1. **Typecheck ARK:** `npm --prefix agentic-research-kit/research-dashboard run typecheck` (or `npm run typecheck` at standalone root) -> exits `0`.
2. **Build Standalone Bundle:** `npm --prefix agentic-research-kit/research-dashboard run build` -> outputs `index.html` with relative `./assets/*` references (and centralized `/analytics.ts` head tags when wired via `arkAnalyticsHtmlPlugin()`).
3. **Sync & Verify Byte-Identical `runs.json` / `runs.jsonl`:** `node scripts/sync-telemetry.mjs --merge-imports --publish` -> confirms SHA-256 parity across `data/`, `public/research/data/`, `research-dashboard/public/data/`, and `dist/research/data/`.
4. **Live Smoke Check & Spark Cache Headers:** Open `/research` and `/research/dashboard`, confirm zero console errors, toggle `Live runs` vs. `Showcase Fixtures`, filter by **Project / Repo**, and verify `firebase.json` serves `no-cache` on HTML / `/research/data/**` with `immutable` caching on hashed assets.
