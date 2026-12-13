---
name: "zero-error-react-firebase-build"
persona: "Persona 3 — Senior React Engineer, Applied AI & ML, MCP (joint with Persona 2)"
description: "Enforces strict TypeScript, zero-warning ESLint, clean Vite/Rolldown bundle splitting, Firebase v9+ modular hygiene, Hosting config, and zero-CVE builds."
---

# Zero-Error React + TypeScript + Firebase Build

1. **Strict TypeScript & Zero-Warning ESLint Gate:**
   - Require `tsc --noEmit` with `"strict": true` across `src`, `server`, and `server.ts`.
   - Require `eslint --max-warnings 0 .` covering TypeScript, React Hooks, and `firestore.rules` (`@firebase/eslint-plugin-security-rules`).
   - Forbid `any` type escapes (`@typescript-eslint/no-explicit-any: "error"`), unused imports/variables, and unguarded hook dependencies.
2. **Production Bundler & Firebase Hosting Readiness:**
   - Ensure `npm run build` (`vite build`) completes with zero bundler or chunk-size warnings (`< 500 kB` per chunk via `React.lazy` route splitting and deterministic vendor chunks).
   - Maintain `firebase.json` with `hosting.public = "dist"`, SPA fallback rewrites (`** -> /index.html`), and `firestore.rules` wiring.
3. **Firebase v9+ Modular SDK Hygiene:**
   - Use tree-shakeable modular imports only (`firebase/app`, `firebase/auth`, `firebase/firestore`)—never legacy `firebase/compat/*` or deprecated APIs.
   - Keep secrets out of client bundles and verify `.gitignore` excludes `.env`, `.env.local`, `node_modules/`, and `dist/`.
4. **Security & Verification Sign-Off:**
   - Verify `npm audit` exits `0` with `0 vulnerabilities` before finalizing any release or dependency change.
   - Confirm `npm run lint`, `npm run build`, `npm audit`, and `npm run lint:rules` all exit `0` with zero warnings.
