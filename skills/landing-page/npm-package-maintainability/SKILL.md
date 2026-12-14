---
name: "npm-package-maintainability"
skill_id: npm-package-maintainability
skill_path: skills/landing-page/npm-package-maintainability/SKILL.md
owner_persona: Security_Quality_Guard
description: "Guarantees zero npm EBADENGINE warnings, zero peer ERESOLVE conflicts, deterministic package-lock.json hygiene, and zero transitive vulnerabilities."
---

# npm Package Maintainability & Zero EBADENGINE Compliance

1. **Explicit Engine Alignment (`engines`):**
   - Declare `"engines": { "node": ">=22.0.0", "npm": ">=10.0.0" }` in `package.json` matching the verified runtime (`node -v`).
   - Before upgrading any dependency, inspect transitive `engines` and `peerDependencies` via `npm view <pkg> engines peerDependencies`.
2. **Zero `EBADENGINE` Warnings:**
   - Keep `firebase` on a Node `>=20.0.0`-compatible major (`^12.19.0`) whenever running on Node `22.x` (avoiding Node `>=24.12.0`-gated `firebase@13.x` subpackages).
   - Verify `npm install` emits zero `EBADENGINE` alerts across all direct and transitive `@firebase/*` packages.
3. **Zero `ERESOLVE` Peer Conflicts:**
   - Keep `typescript` within `@typescript-eslint/*` supported peer bounds (`>=4.8.4 <6.1.0`, pinned to `^6.0.3`) and align `@types/*` packages cleanly inside `devDependencies`.
   - Separate runtime/server dependencies (`dependencies`) from type/lint tooling (`devDependencies`), while keeping `server.ts` top-level imports (`vite`, `tsx`, `express`) available in runtime installs.
4. **Canonical Lockfile & Vulnerability Overrides:**
   - Maintain a single canonical `package-lock.json` (removing stale `bun.lock` files so `npm audit` and `npm ci` stay deterministic).
   - Apply targeted npm `"overrides"` (such as `"@grpc/grpc-js": "^1.14.7"`) when transitive upstream packages pin vulnerable patch ranges, verifying `npm audit` reports `0 vulnerabilities`.
