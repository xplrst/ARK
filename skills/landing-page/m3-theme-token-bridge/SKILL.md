---
name: m3-theme-token-bridge
skill_id: m3-theme-token-bridge
skill_path: skills/landing-page/m3-theme-token-bridge/SKILL.md
owner_persona: Systems_Design_Architect
description: Hydrates centralized /theme.ts M3 CSS custom properties at runtime, syncs decoupled bundles, and enforces [TOKEN: --md-sys-color-*] traceability in UI markup.
---

# Centralized `/theme.ts` Runtime Token Bridge

## When to Invoke
- Wiring `/theme.ts` into root entrypoints (`/main.tsx` or `app/layout.tsx`, global CSS), UI components, or decoupled sub-apps (such as `research-dashboard/config/dashboard.config.ts`).
- Auditing components for hardcoded hex drift or missing token traceability comments.

## Rules & Checklist
1. **Single Source of Truth:** Invoke the project's theme hydrator (`applyThemeTokens()` / `applyArkThemeTokens()`) from `/theme.ts` on startup, maintain matching `:root` fallback declarations in global CSS, and forward scoped overrides (e.g., `ARK_DASHBOARD_THEME_OVERRIDES`) into any embedded observatory or sub-bundle config.
2. **CSS Variable Consumption:** Bind major surfaces, borders, text inks, and primary actions in UI components to `--md-sys-color-*` custom properties (e.g., `bg-[var(--md-sys-color-surface)]`, `border-[var(--md-sys-color-outline-variant)]`) rather than drifting ad-hoc hex colors.
3. **Token Traceability Comments:** Annotate major layout containers, buttons, and surface tiers with concise developer comments (`{/* [TOKEN: --md-sys-color-surface] ... */}`) mapping DOM elements to `/DESIGN.md` roles.
4. **Contrast & Elevation Discipline:** Pair every background container token with its corresponding `on-*` foreground token and verify WCAG AA compliance (`>= 4.5:1` text, `>= 3:1` graphics) across all surfaces.