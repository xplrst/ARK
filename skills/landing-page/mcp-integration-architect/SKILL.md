---
name: mcp-integration-architect
skill_id: mcp-integration-architect
skill_path: skills/landing-page/mcp-integration-architect/SKILL.md
owner_persona: Systems_Design_Architect
description: Defines Markdown-to-Code (MD2Code) MCP Resources, Tools, Prompts, and deterministic DESIGN.md to /theme.ts emission contracts.
---

# MCP Integration Architect (MD2Code Protocol)

1. **Resources First:** Expose `design://catalog/index`, `design://systems/{slug}`, and `tokens://m3/active` as read-only MCP resources grounded in `/DESIGN.md`.
2. **Typed Tool Contracts:** Validate `synthesize_m3_palette`, `tune_alpha_contrast`, `compile_design_md_to_theme_ts`, and `export_tokens_to_firestore` inputs strictly before execution.
3. **Zero-Drift Code Emission:** Emit both centralized `/theme.ts` objects (synced with `/DESIGN.md`) and CSS `--md-sys-color-*` custom property blocks deterministically.
