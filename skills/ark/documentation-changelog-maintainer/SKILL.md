---
name: documentation-changelog-maintainer
skill_id: documentation-changelog-maintainer
skill_path: skills/ark/documentation-changelog-maintainer/SKILL.md
owner_persona: Technical_Copywriter
supporting_persona: Portability_Architect
description: Maintain root CHANGELOG.md using Keep a Changelog + SemVer 2.0.0 standards and keep reference documentation (README.md, AGENTS.md, DESIGN.md, docs/TELEMETRY_SETUP.md), crawl files (robots.txt, sitemap.xml, favicon.ico/svg), and Privacy Policy disclosures synchronized after code, route, analytics, or skill changes.
---

# Documentation & Changelog Maintainer (`skills/ark/documentation-changelog-maintainer/SKILL.md`)

## 1. Trigger Conditions (When to Select)
- Activate whenever adding, modifying, renaming, or removing features, `SKILL.md` files, `AGENTS.md` personas, `/DESIGN.md` or `/theme.ts` tokens, telemetry schemas, or releasing a version bump in `package.json`.
- Reject with `"Scoped UI/code fix with zero changelog or reference-doc impact"` only on isolated internal refactors that neither alter public behavior nor touch governance/docs.

---

## 2. `CHANGELOG.md` Standards (`Keep a Changelog 1.1.0` + `SemVer 2.0.0`)

1. **Required Structure:**
   - Keep `## [Unreleased]` at the top above dated release headings formatted as `## [X.Y.Z] - YYYY-MM-DD`.
   - Group entries strictly under standard subsections: `Added`, `Changed`, `Deprecated`, `Removed`, `Fixed`, and `Security` (or `Security & Privacy`).
   - Synchronize the latest release version (`X.Y.Z`) 1:1 with root `package.json` (and `research-dashboard/package.json` when observatory UI/configs change).
2. **Empirical Honesty & Clarity:**
   - Document only verified changes present in the workspace; never fabricate performance numbers, test runs, or `usageMetadata`.
   - Lead each bullet with the **subsystem and artifact path** in bold followed by the concrete user or architectural impact.
3. **Comparison Links:**
   - Maintain bottom `[Unreleased]` and version reference links cleanly at the end of `/CHANGELOG.md`.

---

## 3. Reference Documentation Sync Matrix

Whenever the matching trigger changes, verify and update the corresponding companion files in the same change batch:

| Change Trigger | Required Reference Docs to Sync |
|---|---|
| Feature, CLI script, or architecture milestone | `/CHANGELOG.md` (`[Unreleased]` or bumped release), `/README.md` |
| Persona roster, skill path, or routing tier change | `/AGENTS.md`, `/templates/AGENTS.template.md`, `/CHANGELOG.md` |
| `/DESIGN.md` or `/theme.ts` token / visual update | `/DESIGN.md`, `/theme.ts`, `/AGENTS.md` (if protocol changes), `/CHANGELOG.md` |
| `/analytics.ts` Tag Manager, Firebase Hosting, or security rules change | `/README.md`, `/AGENTS.md`, `/AGENTIC_RESEARCH_KIT.md`, Privacy Policy (`/privacy`), `/CHANGELOG.md` |
| Public routes, domain, or SEO / crawl essentials change | `/assets/favicon/` (`favicon.svg`, `favicon.ico`, PNG/WebP sizes), `/public/robots.txt`, `/public/sitemap.xml`, `/privacy`, `/CHANGELOG.md` |
| `RoutingRunRecord` schema, `airk.config.json`, or host adapter change | `/AGENTIC_RESEARCH_KIT.md`, `/docs/TELEMETRY_SETUP.md`, `/CHANGELOG.md` |
| Empirical study rule or ablation metric change | `/AGENTIC_RESEARCH_README.md`, `/CHANGELOG.md` |

---

## 4. Pre-Completion Verification
- Confirm `/CHANGELOG.md` links, headings, ISO dates (`YYYY-MM-DD`), and `package.json` versions match.
- Confirm `/assets/favicon/` (`favicon.svg`, `favicon.ico`, PNG/WebP sizes), `/public/robots.txt`, `/public/sitemap.xml`, and `/privacy` Privacy Policy disclosures reflect current routes and `/analytics.ts` behavior.
- Confirm every `SKILL.md` path referenced across docs resolves on disk and run `node scripts/sync-telemetry.mjs` (or `node agentic-research-kit/scripts/sync-telemetry.mjs`) so `skills-manifest.json` and `runs.jsonl` stay synchronized across all targets.
