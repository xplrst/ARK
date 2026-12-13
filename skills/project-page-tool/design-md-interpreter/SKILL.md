---
name: "design-md-interpreter"
persona: "Persona 1 — Google Senior UI/UX Engineer"
description: "Extracts mood, density, surface hierarchy, typography scale, and do/don't guardrails from /design-md/*/DESIGN.md files."
---

# DESIGN.md Interpreter

1. **Structured Extraction:** Parse YAML frontmatter (`colors`, `typography`, `rounded`, `spacing`, `components`) first, falling back gracefully to Markdown palette lists and hierarchy tables when frontmatter is absent.
2. **Polarity Detection:** Compute relative luminance of `canvas` / `background` tokens to classify `light` vs `dark` surface polarity deterministically.
3. **Do/Don't Fidelity:** Preserve each brand's structural constraints (radius ceiling, display weight ceiling, accent scarcity) when prototyping landing sections.
