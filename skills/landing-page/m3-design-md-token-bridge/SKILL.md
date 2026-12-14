---
name: m3-design-md-token-bridge
skill_id: m3-design-md-token-bridge
skill_path: skills/landing-page/m3-design-md-token-bridge/SKILL.md
owner_persona: Systems_Design_Architect
description: Compiles /DESIGN.md specs and M3 tonal math into centralized /theme.ts contracts, semantic color/type scales, and decoupled observatory overrides.
---

# M3 & DESIGN.md → `/theme.ts` Bridge

## When to Invoke
- Translating `/DESIGN.md` updates or M3 seed palettes into centralized `/theme.ts` TypeScript objects and `--md-sys-color-*` maps.
- Extending or refactoring project theming systems across root pages and decoupled sub-bundles (`research-dashboard/`).

## Core Rules & Checklist
1. **M3 Semantic Completeness:** Maintain `primary`, `onPrimary`, `primaryContainer`, `secondary`, `tertiary`, `canvas`, `surface`, `surfaceContainerLow`, `surfaceContainer`, `surfaceContainerHigh`, `surfaceContainerHighest`, `ink`, `inkBody`, `inkSecondary`, `inkMuted`, `outline`, `outlineVariant`, and status pairs (`success`, `warning`, `error` + `Container`).
2. **Bidirectional `DESIGN.md` ↔ `/theme.ts` Sync:** Export typed theme constants (e.g., `THEME` / `ARK_THEME`), flattened `:root` variable maps (`M3_CSS_VARIABLES` / `ARK_M3_CSS_VARIABLES`), and scoped sub-app overrides (`DASHBOARD_THEME_OVERRIDES` / `ARK_DASHBOARD_THEME_OVERRIDES`) from `/theme.ts` matching `/DESIGN.md` hex values and font stacks 1:1.
3. **Mathematical & Brand Modes:** Support both mathematical seed-color harmony (`tonal`, `analogous`, `complementary`, `triadic`) and `/DESIGN.md` brand preset hydration without layout shift (`CLS = 0`).
4. **Hyper-Minimal Surface Hierarchy:** Keep generous negative space, crisp 1px hairlines (`outlineVariant`), intentional display/body/mono (`2+1`) typography scale, and restrained luminance-step elevation across any host framework.
