---
name: spa-to-static-route-architecture
skill_id: spa-to-static-route-architecture
skill_path: skills/landing-page/spa-to-static-route-architecture/SKILL.md
owner_persona: Systems_Architect
description: Designs clean modular Next.js App Router component and route boundaries that start lean and scale smoothly to multi-page case studies and research archives.
---

# SPA-to-Static Route Architecture

## When to Use
- Structuring page components, shared layouts, build-time content loaders, or case-study detail routes.

## Rules & Checklist
1. **Lean Entry, Modular Growth:** Keep the home page crisp and fast while isolating domain modules (case-study cards, architecture diagrams, metric callouts, filter bars) into reusable components under `src/components/`.
2. **Build-Time Data Seams:** Store case-study and profile content in typed local TypeScript modules, Markdown/MDX, or static JSON parsed at build time (`src/data/` or `content/case-studies/`) rather than hardcoding long prose inside layout shells.
3. **Minimal Client Boundaries:** Default to Server Components so zero unnecessary JavaScript ships to the browser. Isolate interactive UI (filters, theme toggles, copy-to-clipboard buttons) in leaf Client Components (`'use client'`).
4. **Strict Component Contracts:** Export explicit TypeScript interfaces for case studies, metrics, architecture blocks, and links with zero `any` types.