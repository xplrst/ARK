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

---

## 1. Persona Roster & Accompanying Skills

| Persona ID | Role & Domain Scope | Default Route Tier | Accompanying `SKILL.md` Paths |
|---|---|---|---|
| `Domain_Architect` | Core product architecture, modules, and build stability (e.g., Design Token engine / compiler) | `route_2` | `skills/core/architecture/SKILL.md` |
| `Design_Token_Specialist` *(Example for `xplrst-design-md`)* | `DESIGN.md` parsing, Material 3 / CSS custom-property bridging, WCAG contrast verification | `route_1`–`route_2` | `skills/design-tokens/SKILL.md` |
| `Research_Assistant` | Paired routing ablations (`markdown` vs. `xml` vs. `skill_md`), reasoning cost isolation, `[PENDING_RUN]` hygiene | `route_3` | `skills/research/routing_ablation_analyzer/SKILL.md`<br>`skills/research/skill_pruning_auditor/SKILL.md` |
| `Portability_Architect` | `runs.json` / `runs.jsonl` v1.0 schema integrity, `airk.config.json`, cross-repo merge & kill-switch compliance | `route_2` | `skills/telemetry-portability/SKILL.md` |
| `Data_Visualization_Engineer` | Standalone ARK dashboard (`agentic-research-kit/research-dashboard/`), M3 dark tokens, native SVG charts | `route_2` | `skills/research-dashboard/SKILL.md` |
| `Security_Quality_Guard` | Zero-error TypeScript/lint, dependency hygiene, secret redaction | `route_1`–`route_2` | `skills/security-quality/SKILL.md` |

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
  --persona Design_Token_Specialist \
  --skills skills/design-tokens/SKILL.md \
  --prompt "Describe task intent (hashed to SHA-256; raw prompt never stored)"

# 2. Rebuild & publish standalone static dashboard -> public/research (or your host public dir)
npm --prefix agentic-research-kit/research-dashboard run build
node agentic-research-kit/scripts/sync-telemetry.mjs --publish
```
