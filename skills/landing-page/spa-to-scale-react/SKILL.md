---
name: "spa-to-scale-react"
skill_id: spa-to-scale-react
skill_path: skills/landing-page/spa-to-scale-react/SKILL.md
owner_persona: Systems_Architect
description: "Structures modular React hooks, single-source-of-truth /theme.ts state, error boundaries, and clean routing seams."
---

# SPA-to-Scale React Architecture

1. **Centralized Theme & Script State:** Keep `/theme.ts` (synced with `/DESIGN.md`) and `/analytics.ts` (centralized Tag Manager & analytics script registry) as project-wide single sources of truth; expose idempotent helpers (`applyThemeTokens()` / `applyArkThemeTokens()`, `injectAnalyticsScripts()`) without coupling presentational components.
2. **Developer-Friendly Markup:** Annotate key sections, token bindings, and architectural boundaries with concise JSX comments (`{/* [SECTION: ...] [TOKEN: ...] */}`) for rapid cross-project onboarding.
3. **Clean Separation of Concerns:** Isolate color/token math engines, Vite HTML head plugins, MCP adapters, and persistence layers from UI components and decoupled sub-apps (`research-dashboard/`).
