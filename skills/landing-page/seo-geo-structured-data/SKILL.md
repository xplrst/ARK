---
name: seo-geo-structured-data
skill_id: seo-geo-structured-data
skill_path: skills/landing-page/seo-geo-structured-data/SKILL.md
owner_persona: Frontend_Landing_Architect
description: Implements semantic HTML, Next.js static metadata, JSON-LD structured data, and Generative Engine Optimization (GEO) answer blocks for search and AI retrieval.
---

# SEO, GEO & Structured Data

## When to Use
- Adding pages, case studies, metadata exports, JSON-LD schemas, sitemaps, or factual summary sections.

## Rules & Checklist
1. **Semantic HTML & Headings:** Use `<header>`, `<nav>`, `<main>`, `<article>`, `<section>`, and `<footer>` properly, with a single `<h1>` per page and logical `<h2>`/`<h3>` nesting.
2. **Static Metadata & Crawlability:** Export static `metadata` / `generateMetadata` (unique `<title>`, meta description, canonical URL, OpenGraph, Twitter card) and generate `robots.txt` and `sitemap.xml` at build time for static export.
3. **GEO-Ready Factual Blocks:** Include concise, self-contained definitions, summary tables/cards, and explicit entity relationships (person, role, project, stack, outcome) that LLMs and answer engines can quote verbatim without ambiguity.
4. **JSON-LD Validity:** Output clean, accurate `Person`, `WebSite`, and `Article` / `TechArticle` structured data matching visible on-page content.