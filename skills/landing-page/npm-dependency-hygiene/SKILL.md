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
2. **Engine & Lockfile Alignment:** Keep `"engines": { "node": ">=22.0.0" }` aligned across environments, avoid `EBADENGINE` warnings, and maintain a single canonical `package-lock.json`.
3. **Zero Vulnerabilities:** Run `npm audit` after any dependency change and ensure it exits `0` (`0 vulnerabilities`).