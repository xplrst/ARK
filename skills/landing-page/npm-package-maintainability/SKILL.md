---
name: "npm-package-maintainability"
skill_id: npm-package-maintainability
skill_path: skills/landing-page/npm-package-maintainability/SKILL.md
owner_persona: Security_Quality_Guard
description: "Guarantees zero npm EBADENGINE warnings, zero peer ERESOLVE conflicts, deterministic package-lock.json hygiene, and zero transitive vulnerabilities."
---

# npm Package Maintainability & Zero EBADENGINE Compliance

1. **Explicit Engine Alignment (`engines`):**
   - Declare `"engines": { "node": ">=24.12.0", "npm": ">=10.0.0" }` (for `firebase@^13.x`) or `"node": ">=22.13.0"` (for `firebase@^12.19.0` + Vite 8/Tailwind 4 WASM packages) consistently across root and workspace `package.json` files.
   - Before upgrading any dependency, inspect transitive `engines` and `peerDependencies` via `npm view <pkg> engines peerDependencies`.
2. **Zero `EBADENGINE` & Zero Unreviewed `install-scripts` Warnings:**
   - Align the `firebase` major with the target runtime: use current `firebase@^13.5.1` on Node `>=24.12.0`, or pin `firebase@^12.19.0` with `"overrides": { "@grpc/grpc-js": "^1.14.7" }` if constrained to Node `22.13+`.
   - Declare an explicit `"allowScripts"` policy in `package.json` for npm v11+/v12+: audit every flagged lifecycle script (`npm approve-scripts --allow-scripts-pending`), approving only required native/build scripts and explicitly denying (`false`) unnecessary `postinstall` scripts (e.g., `"@firebase/util": false`, `"protobufjs": false`).
   - Verify `npm install` emits zero `EBADENGINE` and zero `install-scripts` warnings across all direct and transitive packages.
3. **Zero `ERESOLVE` Peer Conflicts:**
   - Align `typescript` (`^7.0.2`), `vite`, `@types/react`, and `@types/react-dom` consistently across root and sub-workspaces (`research-dashboard/`), keeping `@typescript-eslint/*` within supported peer bounds when ESLint is installed.
   - Separate runtime/server dependencies (`dependencies`) from type/lint tooling (`devDependencies`), while keeping `server.ts` top-level imports (`vite`, `tsx`, `express`) available in runtime installs.
4. **Canonical Lockfile & Vulnerability Hygiene:**
   - Maintain a canonical `package-lock.json` cleanly aligned with `package.json` (avoiding mixed Bun `.bun` symlink `EUNSUPPORTEDPROTOCOL: workspace:*` states when running `npm install`).
   - Apply targeted npm `"overrides"` when transitive upstream packages pin vulnerable patch ranges, verifying `npm audit` reports `0 vulnerabilities`.
