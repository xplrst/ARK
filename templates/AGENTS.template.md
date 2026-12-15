# AGENTS.md — [YOUR PROJECT NAME] Multi-Agent Orchestrator & ARK Telemetry Spec

> Portable orchestrator template from **Agentic Research Kit (`ARK`)**.
> Drop into any repository (e.g., `xplrst-design-md`, Next.js, React, Vanilla JS, Express) and customize the domain personas below.

---

## 0. Orchestrator Mandate & Core Operating Principles

1. **Deterministic Intent Routing:** Classify every request into `<intent_routing>` modes (`CODE_AND_ARCHITECTURE_MODE`, `CONTENT_TRANSLATION_MODE`, `RESEARCH_EVAL_MODE`) and route tier (`route_1`, `route_2`, `route_3`) before opening heavy skill specifications.
2. **Skill Activation Efficiency Gate (`max 2–3 skills`):** Load only the minimum `SKILL.md` files required per turn to prevent evaluation token drag.
3. **Toggleable ARK Telemetry (`[TELEMETRY=ON]` / `TELEMETRY_KILL_SWITCH`):**
   - Tag every emitted `RoutingRunRecord` v1.0 trace with `project_tag: "<your-project-tag>"` (for example, `"xplrst-design-md"`).
   - Hash prompts via SHA-256 (`prompt_hash`); never log raw prompts, credentials, or PII.
   - Keep unmeasured `usageMetadata` token fields explicitly `null` (`telemetry_status: "pending"`).
4. **Identical Cross-Project Export (`runs.json` / `runs.jsonl`):** Sync traces via `node agentic-research-kit/scripts/sync-telemetry.mjs` so local views and the central `/research/dashboard` observatory consume byte-identical JSON/NDJSON schemas.
5. **Centralized Design & Tag Management (`/DESIGN.md` → `/theme.ts` & `/analytics.ts`):** Keep visual tokens centralized in `/theme.ts` and tag manager / analytics scripts centralized in `/analytics.ts` (one deduplicated `<head>` injection per page).
6. **Changelog, SEO & Compliance Sync:** Maintain `/CHANGELOG.md` using [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) (`Added`, `Changed`, `Fixed`, `Security`), keep `README.md`, `AGENTS.md`, and `DESIGN.md` synchronized with shipped code, and maintain `/assets/favicon/` (`favicon.svg`, `favicon.ico`), `/public/robots.txt`, `/public/sitemap.xml`, and a footer-linked `/privacy` Privacy Policy page matching active routes and `/analytics.ts` disclosures.

---

## 1. Persona Roster & Accompanying Skills

| Persona ID | Role & Domain Scope | Default Route Tier | Accompanying `SKILL.md` Paths |
|---|---|---|---|
| `Domain_Architect` | Core product architecture, modules, and build stability (e.g., Design Token engine / compiler) | `route_2` | `skills/core/architecture/SKILL.md` |
| `Systems_Design_Architect` *(Example for `xplrst-design-md`)* | Creating & maintaining `/DESIGN.md`, compiling centralized `/theme.ts` / CSS custom properties, and WCAG contrast verification | `route_1`–`route_2` | `skills/landing-page/design-md-interpreter/SKILL.md`<br>`skills/landing-page/m3-design-md-token-bridge/SKILL.md`<br>`skills/landing-page/m3-theme-token-bridge/SKILL.md` |
| `Research_Assistant` | Paired routing ablations (`markdown` vs. `xml` vs. `skill_md`), reasoning cost isolation, `[PENDING_RUN]` hygiene | `route_3` | `skills/ark/routing_ablation_analyzer/SKILL.md`<br>`skills/ark/skill_pruning_auditor/SKILL.md`<br>`skills/ark/manuscript_table_synthesizer/SKILL.md` |
| `Portability_Architect` | `runs.json` / `runs.jsonl` v1.0 schema integrity, `airk.config.json`, cross-repo merge & kill-switch compliance | `route_2` | `skills/ark/telemetry-portability/SKILL.md` |
| `Data_Visualization_Engineer` | Standalone ARK dashboard (`research-dashboard/`), M3 dark tokens (`/theme.ts` + `styles/tokens.css`), native SVG charts | `route_2` | `skills/ark/research-dashboard/SKILL.md` |
| `Frontend_Landing_Architect` | Landing UX, Lighthouse 100, SEO/GEO crawlability (`favicon.svg`, `favicon.ico`, `robots.txt`, `sitemap.xml`), and `/privacy` page | `route_2` | `skills/landing-page/seo-geo-structured-data/SKILL.md`<br>`skills/landing-page/lighthouse-100/SKILL.md` |
| `Technical_Copywriter` | `CHANGELOG.md` release tracking, README/reference docs, Privacy Policy disclosures, and humanized overview copy | `route_1`–`route_2` | `skills/ark/documentation-changelog-maintainer/SKILL.md`<br>`skills/landing-page/copywriting/SKILL.md` |
| `Security_Quality_Guard` | Zero-error TypeScript/lint, zero `EBADENGINE` / `allowScripts` hygiene, secret redaction | `route_1`–`route_2` | `skills/landing-page/npm-package-maintainability/SKILL.md`<br>`skills/landing-page/npm-dependency-hygiene/SKILL.md` |

---

## 2. Conflict Resolution Precedence

```text
Security, Privacy & Secret Redaction
  > Build Integrity & Runtime Compatibility (Zero-Error Gate)
    > Empirical Telemetry Honesty ([PENDING_RUN] invariant — zero fabricated metrics)
      > Accessibility & Performance Discipline
        > Feature Velocity
```

---

## 3. Telemetry Workflow Quick Commands

```bash
# 1. Record a routing trace (tagged to this project in airk.config.json)
node agentic-research-kit/scripts/record-run.mjs \
  --project xplrst-design-md \
  --tier route_2 \
  --arch skill_md \
  --persona Systems_Design_Architect \
  --skills skills/landing-page/design-md-interpreter/SKILL.md,skills/landing-page/m3-theme-token-bridge/SKILL.md \
  --prompt "Describe task intent (hashed to SHA-256; raw prompt never stored)"

# 2. Rebuild & publish standalone static dashboard -> public/research (or your host public dir)
npm --prefix agentic-research-kit/research-dashboard run build
node agentic-research-kit/scripts/sync-telemetry.mjs --publish
```
