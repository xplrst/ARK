---
name: "spa-to-scale-react"
persona: "Persona 3 — Senior React Engineer, Applied AI & ML, MCP"
description: "Structures modular React hooks, single-source-of-truth theme state, error boundaries, and clean routing seams."
---

# SPA-to-Scale React Architecture

1. **Centralized Mutable Theme State:** Keep `src/themes/theme.ts` as the single source of truth; expose clean React hooks (`useThemeTokens`) that mutate CSS custom properties without component re-architecture.
2. **Developer-Friendly Markup:** Annotate key sections, token bindings, and architectural boundaries with concise JSX comments (`{/* [SECTION: ...] [TOKEN: ...] */}`) for rapid developer onboarding.
3. **Clean Separation of Concerns:** Isolate mathematical color synthesis (`src/utils/m3ColorEngine.ts`), MCP protocol adapters, and Firestore persistence from presentational components.
