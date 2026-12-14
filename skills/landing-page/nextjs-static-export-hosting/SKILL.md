---
name: nextjs-static-export-hosting
skill_id: nextjs-static-export-hosting
skill_path: skills/landing-page/nextjs-static-export-hosting/SKILL.md
owner_persona: Systems_Architect
description: Configures and validates Next.js static HTML export (output: 'export') for Firebase Hosting with clean routes, zero server runtime dependencies, and Spark-friendly static assets.
---

# Next.js Static Export & Firebase Hosting

## When to Use
- Setting up or modifying `next.config.ts` / `next.config.mjs` or `firebase.json`.
- Adding new pages, dynamic routes (`generateStaticParams`), or static assets for Firebase Hosting.

## Rules & Checklist
1. **Static Export Only:** Ensure `output: 'export'` is set so `next build` emits self-contained static HTML/CSS/JS into `out/`. Never introduce API routes (`route.ts`), server actions, or middleware that require a Node server runtime.
2. **Dynamic Routes Pre-rendered:** Every dynamic segment (such as `/case-studies/[slug]`) MUST implement `generateStaticParams()` returning all valid slugs at build time.
3. **Static Image & Asset Handling:** Configure `images: { unoptimized: true }` when using `next/image` in static export mode, or serve pre-sized modern assets (`.webp` / `.avif` / inline `<svg>`) from `public/` with explicit `width` and `height`.
4. **Firebase Hosting Alignment:** Map `firebase.json` hosting `"public"` to `"out"`, set `"cleanUrls": true` or `"trailingSlash"` consistently with `next.config.*`, configure a custom `404.html`, and apply long-lived `Cache-Control` headers (`max-age=31536000,immutable`) for `/_next/static/**`.
5. **Dev Preview Origins (`allowedDevOrigins`):** Always configure `allowedDevOrigins` in `next.config.*` (`'localhost'`, `'127.0.0.1'`, `'*.localhost'`, `'**.localhost'`, `'*.run.app'`, `'**.run.app'`, plus bare hostnames parsed from `NG_ALLOWED_HOSTS` and `APP_URL`) so `next dev` never blocks `/_next/static/*` or `/_next/hmr` with `403 Unauthorized` in reverse-proxied or cross-site preview iframes (see `skills/landing-page/nextjs-dev-preview-origins/SKILL.md`).
6. **Build Verification:** Confirm `npx tsc --noEmit`, `npm run lint`, and `npm run build` succeed cleanly and output expected `.html` files in `out/`.