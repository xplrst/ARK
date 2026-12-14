---
name: "a11y-interaction-craft"
skill_id: a11y-interaction-craft
skill_path: skills/landing-page/a11y-interaction-craft/SKILL.md
owner_persona: Frontend_Landing_Architect
description: "Enforces WCAG AA/AAA contrast, keyboard focus rings, ARIA semantics, 44px touch targets, and prefers-reduced-motion parity."
---

# Accessibility & Interaction Craft

1. **Contrast Guarantees:** Enforce $\ge 4.5:1$ contrast for body text and $\ge 3.0:1$ for large text/UI boundaries across both light and dark M3 polarities, including alpha-composited overlays.
2. **Keyboard & Focus Discipline:** Every interactive button, slider, tab, and card trigger must expose a visible `focus-visible` ring using `--md-sys-color-primary`.
3. **Motion Safety:** Honor `@media (prefers-reduced-motion: reduce)` and restrict animations strictly to compositor properties (`transform`, `opacity`).
