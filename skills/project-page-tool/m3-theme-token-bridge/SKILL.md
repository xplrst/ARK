---
name: m3-theme-token-bridge
description: Enforces Material Design 3 semantic color/typography/spacing tokens from src/themes/theme.ts and /design-md specs with traceable developer markup comments.
---

# M3 Theme Token Bridge

## When to Use
- Creating or styling UI components, layouts, cards, typography scales, or light/dark theme modes.

## Rules & Checklist
1. **Single Source of Truth:** Consume CSS Custom Properties emitted by `src/themes/theme.ts` (e.g., `--md-sys-color-surface`, `--md-sys-color-on-surface`, `--md-sys-color-surface-container-low`, `--md-sys-color-primary`, `--md-sys-color-outline-variant`). Never hardcode raw hex values in components.
2. **Token Traceability Comments:** Annotate major sections and surface containers with concise developer comments (`{/* [TOKEN: --md-sys-color-surface-container-low] Case study summary card */}`) mapping UI roles to M3 tokens.
3. **Contrast & Elevation Discipline:** Pair every background container token with its corresponding `on-*` foreground token and verify WCAG contrast compliance in both light and dark schemes.