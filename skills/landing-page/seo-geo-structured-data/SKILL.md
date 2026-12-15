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
2. **Static Metadata, Icons & Crawlability:** Configure unique `<title>`, meta description, canonical URL, OpenGraph, Twitter card, `<link rel="icon" href="/assets/favicon/favicon.svg" type="image/svg+xml" />`, and `<link rel="icon" href="/assets/favicon/favicon.ico" sizes="any" />`. Always include and maintain `/assets/favicon/` (`favicon.svg`, multi-resolution `favicon.ico`, PNG/WebP sizes), `/public/robots.txt`, and `/public/sitemap.xml`, updating `sitemap.xml` `loc`/`lastmod` entries whenever routes change.
3. **Privacy Policy Compliance Page (`/privacy`):** Always provide and link a dedicated Privacy Policy route (`/privacy`) from `<footer>`, accurately disclosing static/client behavior, centralized analytics/tag-manager scripts (`/analytics.ts`), telemetry hashing (`prompt_hash`), opt-out controls, and effective dates—updating it whenever tracking or data handling changes.
4. **GEO-Ready Factual Blocks:** Include concise, self-contained definitions, summary tables/cards, and explicit entity relationships (person, role, project, stack, outcome) that LLMs and answer engines can quote verbatim without ambiguity.
5. **JSON-LD Validity:** Output clean, accurate `Person`, `WebSite`, `WebApplication`, `Dataset`, and `Article` / `TechArticle` structured data matching visible on-page content.