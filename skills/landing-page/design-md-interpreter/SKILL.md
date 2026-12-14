---
name: design-md-interpreter
skill_id: design-md-interpreter
skill_path: skills/landing-page/design-md-interpreter/SKILL.md
owner_persona: Systems_Design_Architect
description: Creates, maintains, modifies, and audits Stitch-compliant /DESIGN.md specifications, synchronizing palette, typography, shape, elevation, and do/don't guardrails with centralized /theme.ts.
---

# DESIGN.md Systems Design & Maintenance

## When to Invoke
- Creating a new `/DESIGN.md` (or `/design-md/<brand>/DESIGN.md`) specification from site geometry, brand tokens, or Stitch specs.
- Modifying or auditing existing `/DESIGN.md` palettes, typography scales, shape radii, spacing, or component contracts before updating `/theme.ts`.

## Core Rules & Checklist
1. **Canonical Stitch Structure (`YAML` + 8 Sections):**
   - Author structured YAML frontmatter (`version`, `name`, `description`, `polarity`, `colors`, `typography`, `rounded`, `spacing`, `components`) followed by `Overview`, `Colors`, `Typography`, `Layout`, `Elevation & Depth`, `Shapes`, `Components`, and `Do's and Don'ts`.
2. **60-30-10 Surface & Contrast Discipline:**
   - Classify `light` vs. `dark` polarity deterministically from `canvas` / `surface` relative luminance, preserve subtle elevation steps (`<= 12%` luminance delta on dark obsidian surfaces), and enforce `>= 4.5:1` prose contrast (`>= 3:1` for UI graphics/focus).
3. **Zero-Drift `/theme.ts` Parity:**
   - Every token added, renamed, or modified in `/DESIGN.md` MUST mirror 1:1 in centralized `/theme.ts` (`ARK_THEME`, `ARK_M3_CSS_VARIABLES`, `ARK_DASHBOARD_THEME_OVERRIDES`) in the same change set.
4. **Structural Guardrails:** Preserve the project's radius ceiling, tabular numeric alignment (`tabular-nums`), hairline border discipline (`outline-variant`), and zero-pill metadata rules.
