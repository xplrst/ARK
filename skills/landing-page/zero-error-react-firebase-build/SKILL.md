---
name: "zero-error-react-firebase-build"
skill_id: zero-error-react-firebase-build
skill_path: skills/landing-page/zero-error-react-firebase-build/SKILL.md
owner_persona: Systems_Architect
description: "Enforces strict TypeScript, zero-warning ESLint, clean Vite/Rolldown bundle splitting, Firebase v9+ modular hygiene, Hosting config, and zero-CVE builds."
---

# Zero-Error React + TypeScript + Firebase Build

1. **Strict TypeScript & Zero-Warning Lint Gate:**
   - Require `tsc --noEmit` with `"strict": true` (`noUnusedLocals`, `noUnusedParameters`) across root and decoupled sub-workspaces (`research-dashboard/`).
   - Forbid `any` type escapes, unused imports/variables, and unguarded hook dependencies.
2. **Production Bundler & Firebase Hosting Readiness:**
   - Ensure `npm run build` (`vite build`) completes with zero bundler or chunk-size warnings (`< 500 kB` per JS chunk via deterministic vendor splitting: `vendor-react`, `vendor-firebase`, `vendor-icons`).
   - Maintain `firebase.json` with `hosting.public = "dist"`, SPA fallback rewrites (`** -> /index.html`), same-origin framing headers (`X-Frame-Options: SAMEORIGIN`), `firestore.rules` wiring, and verified static essentials (`assets/favicon/` SVG/ICO/PNG/WebP icons copied to `dist/assets/favicon/`, `public/robots.txt`, `public/sitemap.xml`, plus footer-linked `/privacy` route).
3. **Firebase v9+ Modular SDK Hygiene:**
   - Use tree-shakeable modular imports only (`firebase/app`, `firebase/auth`, `firebase/firestore`, lazy `isSupported()` + dynamic `import('firebase/analytics')`)—never legacy `firebase/compat/*`.
   - Keep secrets out of client bundles and verify `.gitignore` excludes `.env*`, `node_modules/`, `dist/`, and `.firebase/`.
4. **Dependency, Engine & Install-Script Hygiene (`npm-package-maintainability`):**
   - Align `"engines"` (`node`, `npm`) in root and sub-workspace `package.json` files with all direct and transitive dependencies (`>=24.12.0` for `firebase@^13.x`, or `>=22.13.0` for `firebase@^12.19.0` + Vite 8/Tailwind 4) so `npm install` emits **zero `EBADENGINE` warnings**.
   - Review all lifecycle scripts under `"allowScripts"` (e.g., `false` / `npm deny-scripts` for unneeded `postinstall` scripts such as `@firebase/util` and `protobufjs`) so `npm install` emits **zero `install-scripts` / `allowScripts` warnings** and **zero `ERESOLVE` conflicts**.
   - Keep direct dependencies current and verify `typecheck`, `lint`, `build:research`, `build` exit `0` with zero warnings and `npm audit` reports `0` critical/high vulnerabilities.
