---
name: zero-error-nextjs-firebase-build
skill_id: zero-error-nextjs-firebase-build
skill_path: skills/landing-page/zero-error-nextjs-firebase-build/SKILL.md
owner_persona: Systems_Architect
description: Enforces strict TypeScript compilation, zero-warning ESLint rules, and clean Next.js static export builds ready for Firebase Hosting deployment.
---

# Zero-Error Next.js & Firebase Build

## When to Use
- Modifying TypeScript configs, ESLint configs, Next.js build settings, or verifying production readiness before deployment.

## Rules & Checklist
1. **TypeScript Strictness:** `npx tsc --noEmit` with `"strict": true` MUST exit `0` with zero `any` casts, `@ts-ignore` suppressions, or unused variables/imports.
2. **Zero-Warning Lint:** `npx eslint --max-warnings 0 .` MUST exit `0` across all `.ts`, `.tsx`, and `.mjs` files, including React Hooks and Next.js Core Web Vitals lint rules.
3. **Clean Static Export:** `npm run build` MUST emit `out/` without dynamic-server usage errors (`DYNAMIC_SERVER_USAGE`), missing `generateStaticParams`, or oversized client chunks.
4. **Deployment Dry-Run Readiness:** Verify `out/index.html`, `out/404.html`, `out/favicon.ico`, `out/favicon.svg`, `out/sitemap.xml`, `out/robots.txt`, footer-linked `/privacy`, and `firebase.json` are aligned before deploying.
5. **Dev Server Preview Origins (`allowedDevOrigins`):** Ensure `next.config.*` includes `allowedDevOrigins` (`'**.run.app'`, `'**.localhost'`, `'localhost'`, and `NG_ALLOWED_HOSTS` / `APP_URL` hostnames) and confirm `.next/dev/logs/next-development.log` reports zero `Blocked cross-origin request to Next.js dev resource` errors (see `skills/landing-page/nextjs-dev-preview-origins/SKILL.md`).
6. **Zero `EBADENGINE` & `install-scripts` Hygiene:** Align `"engines"` (`node`, `npm`) with all transitive packages (`>=24.12.0` for `firebase@^13.x` or `>=22.13.0` for `firebase@^12.19.0`), review lifecycle scripts under `"allowScripts"` (`deny` / `false` unneeded `postinstall` hooks), keep dependencies current, and verify `npm install` and `npm audit` emit zero `EBADENGINE`, `install-scripts`, `ERESOLVE`, or vulnerability warnings (see `skills/landing-page/npm-package-maintainability/SKILL.md`).