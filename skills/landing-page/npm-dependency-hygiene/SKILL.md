---
name: npm-dependency-hygiene
skill_id: npm-dependency-hygiene
skill_path: skills/landing-page/npm-dependency-hygiene/SKILL.md
owner_persona: Security_Quality_Guard
description: Maintains clean package dependencies, Node >=22 engine alignment, canonical lockfile integrity, and zero npm audit vulnerabilities.
---

# NPM Dependency Hygiene

## When to Use
- Adding, upgrading, or removing packages in `package.json`, or auditing build/runtime security.

## Rules & Checklist
1. **Minimal Dependency Footprint:** Prefer built-in Web/Next.js capabilities over heavy third-party libraries that inflate client bundles or introduce transitive vulnerabilities.
2. **Engine, `allowScripts` & Lockfile Alignment:** Match `"engines"` (`>=24.12.0` for `firebase@^13.x` or `>=22.13.0` for `firebase@^12.19.0` + WASM toolchains, plus `npm >=10.0.0`) across root and workspace `package.json` files so `npm install` emits zero `EBADENGINE` warnings. Explicitly review lifecycle scripts via `"allowScripts"` (`npm approve-scripts` / `npm deny-scripts`) and maintain a canonical `package-lock.json`.
3. **Zero Vulnerabilities:** Keep dependencies current and run `npm audit` after any dependency change, ensuring it exits `0` (`0 vulnerabilities`).