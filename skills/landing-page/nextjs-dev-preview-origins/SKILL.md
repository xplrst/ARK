---
name: nextjs-dev-preview-origins
skill_id: nextjs-dev-preview-origins
skill_path: skills/landing-page/nextjs-dev-preview-origins/SKILL.md
owner_persona: Systems_Architect
description: Configures allowedDevOrigins in Next.js 16+ so reverse-proxied and cross-site preview iframes (e.g., AI Studio Cloud Run previews) can load /_next/static/* chunks and /_next/hmr without 403 Unauthorized hydration failures.
---

# Next.js Dev Preview Origins (`allowedDevOrigins`)

## When to Use
- Creating or editing `next.config.ts` / `next.config.mjs` in Next.js 15.2+ / 16+.
- Debugging broken client-side hydration, inert buttons/tabs, non-mounting `next/dynamic(..., { ssr: false })` modals, or `Blocked cross-origin request to Next.js dev resource` / `403 Unauthorized` errors in `.next/dev/logs/next-development.log`.
- Running `next dev` behind a reverse proxy (e.g., Nginx rewriting `Host` to `localhost:3000`) or inside a cross-site preview `<iframe>`.

## Why It Matters
Next.js 16's `blockCrossSiteDEV` middleware rejects `/_next/static/chunks/*` and `/_next/hmr` with `HTTP 403 Unauthorized` whenever:
1. A cross-site `<iframe>` triggers `Sec-Fetch-Mode: no-cors` + `Sec-Fetch-Site: cross-site` subresource requests whose `Referer` hostname is not listed in `allowedDevOrigins`.
2. An `Origin` header (WebSocket HMR, module preload, or fetch) does not match `localhost` or `allowedDevOrigins`.

When client JS chunks return `403`, SSR HTML (`200 OK`) and external `<a href>` links still render, but React never hydrates—breaking all `onClick` state handlers and `{ ssr: false }` dynamic components.

## Rules & Checklist
1. **Always Include `allowedDevOrigins` in `next.config.*`:**
   - Include `'localhost'`, `'127.0.0.1'`, `'*.localhost'`, `'**.localhost'`, `'*.run.app'`, and `'**.run.app'`.
   - Dynamically extract bare hostnames from `process.env.NG_ALLOWED_HOSTS` (comma-separated) and `process.env.APP_URL` using `new URL(...).hostname`.
2. **Multi-Label Wildcards (`**` vs. `*`):**
   - Next.js `isCsrfOriginAllowed` treats `*` as **one DNS label** only. Multi-label Cloud Run preview hosts (`<service>-<id>.<region>.run.app`) require `'**.run.app'` in addition to `'*.run.app'`.
3. **Hostnames Only (No Scheme, Port, or Path):**
   - Strip `http://`, `https://`, `:port`, and paths before adding entries to `allowedDevOrigins`.
4. **Static Export Compatibility:**
   - `allowedDevOrigins` only applies to `next dev` and has zero runtime or bundle impact on `output: 'export'` static HTML output in `out/` for Firebase Hosting.
5. **Verification:**
   - Confirm `next build` (`output: 'export'`) exits `0`, and verify live `next dev` requests carrying `Sec-Fetch-Site: cross-site` + `Sec-Fetch-Mode: no-cors` + `Referer: https://<preview-host>/` (and `Origin: https://<preview-host>`) return `200 OK` on `/_next/static/chunks/*` with zero `Blocked cross-origin request` entries in `.next/dev/logs/next-development.log`.
