# Installing `research-dashboard` in Any Project

This directory is completely self-contained and builds with relative asset paths (`base: './'`). Drop it into any repository and serve the compiled static output at `/research`, `/research/dashboard`, `/case-study`, or its own domain root `/`.

---

## Option 1: Guided AI Agent Installation (Recommended)

Copy and paste the prompt below into your AI coding agent (inside the **target repository** after copying `research-dashboard/` into it):

````markdown
You are integrating the standalone, drag-and-drop `research-dashboard/` module into this repository.

Follow every step in order without inventing telemetry, breaking existing host routes, or leaking another project's configuration:

### 1. Inspect the Host Repository First
- Detect:
  - Package manager (`npm`, `pnpm`, `yarn`, or `bun`) and Node.js version (`research-dashboard/package.json` specifies `>=24.12.0`).
  - Framework & static output directory (e.g., Vite `public/`, Next.js `public/` with `output: 'export'`, React CRA/SPA `public/`, Express static folder, or standalone static site root).
  - Existing workspace setup (`package.json` `"workspaces"` field, lockfile, tsconfig excludes so root `tsc` doesn't accidentally compile `research-dashboard/` with incompatible settings).
  - Hosting & headers config (`firebase.json`, `vercel.json`, `netlify.toml`, `nginx.conf`, or Express middleware).
  - Whether this project has an existing design token source (`theme.ts`, `DESIGN.md`, Tailwind tokens), analytics/GTM container ID, canonical domain, or existing `skills/` + `runs.jsonl` files.

### 2. Verify Isolation & Plan Changes
- Confirm `research-dashboard/` has zero parent-directory imports (`../`) inside `src/`, `components/`, `config/`, `lib/`, `data/`, `tsconfig.json`, and `vite.config.ts`.
- Keep `research-dashboard/` completely decoupled from the host app's runtime JS bundle (do NOT import `research-dashboard/src/*` into host React/Next pages).
- Present a concise file-change plan before modifying host files if the host repo requires confirmation.

### 3. Configure Branding, Data & Optional Overrides
- Update `research-dashboard/config/dashboard.config.ts` (or create `research-dashboard/.env.local` based on `.env.example`):
  - Set `projectTitle`, `projectSubtitle`, `siteHomeUrl`, and `siteHomeLabel` for this host project.
  - Set `projectLabels` for this project's `project_tag` (and any archived multi-project tags).
  - Keep `dataUrl: './data/runs.jsonl'` and `manifestUrl: './data/skills-manifest.json'` relative so any subpath works.
  - Only set `VITE_ARK_GTM_ID` if the host project explicitly wants Google Tag Manager on the dashboard (leave blank by default).
  - Only set `VITE_ARK_CANONICAL_URL` if the host project has a known canonical production URL for `/research/`.
  - Optionally align `themeOverrides` in `config/dashboard.config.ts` (or `styles/tokens.css`) to match the host project's brand accent colors while keeping WCAG AA contrast (`>= 4.5:1`).
- Decide how to handle existing seed data:
  - **Fresh start (default for unrelated repos):** Empty `research-dashboard/public/data/runs.jsonl` (0 bytes), write `[]` to `runs.json`, remove or empty `skills-manifest.json` (or generate one for this repo's skills), and replace `research-dashboard/data/syncedSnapshot.ts` with:
    ```ts
    import type { SkillsManifest } from '../lib/schema';
    export const SYNCED_RUNS_SHA256 = 'empty';
    export const SYNCED_RUNS_JSONL = '';
    export const SYNCED_SKILLS_MANIFEST: SkillsManifest = {
      schema_version: '1.0',
      generated_at: new Date().toISOString(),
      skill_count: 0,
      aliases: {},
      skills: [],
    };
    ```
    so the dashboard cleanly falls back to the clearly labeled `Showcase Fixtures` until real `runs.jsonl` traces are recorded.
  - **Multi-project archive:** Keep existing traces in `public/data/runs.jsonl` and append new host runs using a unique `project_tag`.

### 4. Wire Build Scripts & Host Exclusions
- Add a script to the host root `package.json` (adjusting `ARK_OUT_DIR` to match the host static folder, e.g., `../public/research`):
  ```json
  "build:research": "ARK_OUT_DIR=../public/research npm --prefix research-dashboard run build",
  "typecheck:research": "npm --prefix research-dashboard run typecheck"
  ```
- Ensure the host root `tsconfig.json` excludes `"research-dashboard"` if root TypeScript settings differ (e.g. Next.js or JSX transform differences).
- Do NOT auto-overwrite the host's main `public/` root — always target a dedicated subpath folder like `../public/research` (or deploy `research-dashboard/dist` separately).

### 5. Configure Hosting Routing & Cache Headers
- Make sure the host serves `<mount>/index.html`, `<mount>/assets/*`, and `<mount>/data/*` directly without SPA catch-all rewrites swallowing `/research/data/runs.jsonl` or `/research/assets/*`.
- Recommended HTTP headers:
  - `/research/index.html` and `/research/data/**`: `Cache-Control: no-cache, must-revalidate`
  - `/research/assets/**` and icon files: `Cache-Control: public, max-age=31536000, immutable`
  - Security headers matching the host (`X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `SAMEORIGIN` framing if embedding).
- If using Firebase Hosting (`firebase.json`), keep everything 100% static (Spark Plan compliant — zero Cloud Functions/App Hosting).
- If using Next.js (`output: 'export'`), verify `public/research/` is copied into `out/research/` and works via `trailingSlash` or direct `/research/index.html` link.
- Add a link to `/research` in the host app only if requested; otherwise leave host UI untouched.
- If the host maintains `sitemap.xml`, `robots.txt`, `CHANGELOG.md`, or a Privacy Policy page, note the new `/research` route (and disclose GTM only if enabled).

### 6. Privacy & Data Integrity Guardrails
- Never log raw user prompts, API keys, bearer tokens, or emails into `runs.jsonl` — store SHA-256 `prompt_hash` digests only.
- Never fabricate observed token counts or USD costs — leave unmeasured counters `null` with `"telemetry_status": "pending"`.

### 7. Verify Everything Before Finishing
1. Run `npm --prefix research-dashboard install` (only if not using host workspaces).
2. Run `npm --prefix research-dashboard run typecheck` — must exit `0`.
3. Run `npm run build:research` — confirm `<outDir>/index.html`, `<outDir>/assets/*`, `<outDir>/data/runs.jsonl`, `<outDir>/favicon.svg`, and `<outDir>/favicon.ico` exist.
4. Run the host project's own typecheck, lint, and production build — confirm zero regressions.
5. Verify HTTP `200` on `<mount>/`, `<mount>/data/runs.jsonl` (not an HTML 404/fallback page!), and `<mount>/favicon.svg`.
6. Report exact files modified, where `runs.jsonl` should be written for future runs, whether fixture fallback or live traces are active, and any remaining manual steps (like setting `VITE_ARK_GTM_ID`).
````

---

## Option 2: Manual Installation

### 1. Copy the Directory

Copy `research-dashboard/` into the root of your target repository:

```text
your-project/
├── research-dashboard/
└── package.json
```

### 2. Install Dependencies

```bash
cd research-dashboard
npm install
```

*(Alternatively, add `"research-dashboard"` to your root `package.json` `"workspaces"` array and run install once from the root.)*

### 3. Reset or Connect Your Telemetry Data

- **Starting fresh:** Empty `public/data/runs.jsonl`, set `public/data/runs.json` to `[]`, and clear `data/syncedSnapshot.ts` (see the empty template in Step 3 of the AI prompt above). Until real traces are written, the UI displays the clearly labeled **Showcase Fixtures**.
- **Using existing traces:** Drop your NDJSON log into `research-dashboard/public/data/runs.jsonl` (schema documented in [`README.md`](./README.md)). You can also click **Load .jsonl / .json** inside the dashboard at runtime without rebuilding.

### 4. Customize Config (Optional)

Copy `.env.example` to `.env.local` (or edit `config/dashboard.config.ts`) to customize titles, home link URL, theme accents, optional GTM (`VITE_ARK_GTM_ID`), and optional canonical URL (`VITE_ARK_CANONICAL_URL`).

### 5. Build for Your Host Stack

#### A. Vite / React SPA (`public/research/`)

Add to root `package.json`:

```json
{
  "scripts": {
    "typecheck:research": "npm --prefix research-dashboard run typecheck",
    "build:research": "ARK_OUT_DIR=../public/research npm --prefix research-dashboard run build"
  }
}
```

Run `npm run build:research`. Vite automatically copies `public/research/` into `dist/research/` during your host build.

#### B. Next.js Static Export (`out/research/`)

1. Run `ARK_OUT_DIR=../public/research npm --prefix research-dashboard run build`.
2. Add `"research-dashboard"` to `"exclude"` in your root `tsconfig.json`.
3. Link directly to `/research/index.html` (or `/research/` when `trailingSlash: true`).

#### C. Express Static Subpath

```ts
import path from 'node:path';
import express from 'express';

app.use(
  '/research',
  express.static(path.resolve('research-dashboard/dist'), {
    setHeaders(res, filePath) {
      if (filePath.endsWith('index.html') || filePath.includes(`${path.sep}data${path.sep}`)) {
        res.setHeader('Cache-Control', 'no-cache, must-revalidate');
      } else if (filePath.includes(`${path.sep}assets${path.sep}`)) {
        res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
      }
    },
  }),
);
```

#### D. Firebase Hosting (Spark Plan Static Headers)

Add these header rules inside `firebase.json` -> `"hosting.headers"`:

```json
{
  "source": "/research/index.html",
  "headers": [{ "key": "Cache-Control", "value": "no-cache, must-revalidate" }]
},
{
  "source": "/research/data/**",
  "headers": [{ "key": "Cache-Control", "value": "no-cache, must-revalidate" }]
},
{
  "source": "/research/assets/**",
  "headers": [{ "key": "Cache-Control", "value": "public, max-age=31536000, immutable" }]
}
```

#### E. Standalone Deployment (Own Origin)

```bash
cd research-dashboard
npm run build      # outputs self-contained ./dist
npm run preview    # verify locally at http://localhost:4173
```

Deploy `research-dashboard/dist/` directly to Firebase Hosting, Netlify, Vercel, Cloudflare Pages, or GitHub Pages.

---

## Multi-Project Firestore Integration (Optional — Zero SDK Dependency)

`research-dashboard` includes a built-in, zero-dependency Firestore REST v1 adapter (`lib/firestoreAdapter.ts`) that stays Spark Plan safe: **1 metadata read per unchanged project on Refresh**, bounded `limit: 250` delta queries (`updated_at > cursor`), zero polling, and zero live listeners.

> **Spark Plan Prerequisite (Single-DB Rule & Avoiding CLI HTTP `403`):** Spark allows **only 1 Firestore database per project**. Standard edition defaults to **`(default)`** (with parentheses), while **Enterprise edition** commonly uses **`default`** (no parentheses) or a custom ID—these are **distinct database IDs** in Firestore. When running `firebase deploy --only firestore`, if `firebase.json`'s `"database"` doesn't match your real DB ID, the CLI gets `404` and tries to auto-create a second `(default)` database via the billing-gated `databases.create` API (`HTTP Error: 403, This API method requires billing to be enabled`). Run `firebase firestore:databases:list --project <project-id>` to confirm:
> - **0 databases:** Create one **Standard edition** `(default)` database in the **Firebase Console** (`Build → Firestore Database → Create database`), then re-run `firebase deploy --only firestore:rules`.
> - **1 existing database (e.g., Enterprise `default` without parentheses):** Set `"database": "<exact-id>"` (plus `"location"` and `"edition"` if Enterprise) in `firebase.json`, pass `--database-id <exact-id>` to `scripts/export-to-firestore.mjs`, and enter that exact ID in the dashboard's `Database ID` field. On Enterprise edition, deploy `firestore.indexes.json` too so the `updated_at ASC` index avoids full collection scans (Enterprise does not auto-create single-field indexes).

### Topology 1 — Direct Project DB (`direct`, Default)

Add these read-only rules to each satellite project's `firestore.rules` (only for sanitized `prompt_hash` telemetry — never raw prompts or PII):

```rules
function isValidId(id) {
  return id is string && id.size() >= 1 && id.size() <= 128 && id.matches('^[a-zA-Z0-9_\\-]+$');
}

match /ark_meta/{docId} {
  allow get: if docId in ['sync_state', 'skills_manifest'];
  allow list, write: if false;
}

match /ark_runs/{runId} {
  allow get: if isValidId(runId);
  allow list: if request.query.limit <= 250;
  allow write: if false;
}
```

Then open **Projects** inside the dashboard, select **Topology 1 · Direct Project DB**, enter the satellite project's `projectId` (and optional `databaseId` / public `apiKey`), and click **Refresh**.

### Topology 3 — Central Hub-and-Spoke (`hub`, Optional Pairing / Switch)

To mirror satellite logs into one central Hub Firestore (using the exact same schema under `projects/{projectTag}/ark_meta/*` and `projects/{projectTag}/ark_runs/*`):

1. Export/upload a satellite project's `runs.jsonl` into the Hub using `node scripts/export-to-firestore.mjs --topology hub --project <tag> --project-id <hub-id> --upload` (with `FIRESTORE_ACCESS_TOKEN`).
2. Set `VITE_ARK_HUB_PROJECT_ID=<hub-id>` (optional) or click **Switch to Hub** on any row in the **Projects** drawer.
3. For private Google-Auth-only Hub reads, lock `canReadTelemetry()` in the Hub's `firestore.rules` to `isHubAdmin()` and call `registerFirestoreAuthProvider()` from your host app.

---

## Troubleshooting

- **Dashboard shows "HTML document instead of NDJSON/JSON telemetry":** Your host SPA catch-all rewrite is intercepting `./data/runs.jsonl`. Ensure the static file exists at `<mount>/data/runs.jsonl` and is served before fallback rewrites.
- **Root `tsc` reports errors inside `research-dashboard/`:** Add `"research-dashboard"` to `"exclude"` in the host repository's root `tsconfig.json` and typecheck it via `npm --prefix research-dashboard run typecheck`.
- **No analytics scripts firing:** Analytics are intentionally **off by default**. Set `VITE_ARK_GTM_ID=GTM-XXXXXXX` at build time to opt in.
- **Outdated traces still appear after editing `runs.jsonl`:** Confirm your server sends `Cache-Control: no-cache, must-revalidate` for `/data/**`, and verify you updated the deployed `<outDir>/data/runs.jsonl` (not only a source copy).
