---
name: lighthouse-100-performance
skill_id: lighthouse-100
skill_path: skills/landing-page/lighthouse-100/SKILL.md
owner_persona: Frontend_Landing_Architect
description: Protects 100/100 Lighthouse scores across Performance, Accessibility, Best Practices, and SEO on a statically exported Next.js site.
---

# Lighthouse 100/100 Performance & Quality

## When to Use
- Adding scripts, styles, fonts, third-party widgets, images, or interactive UI components.

## Rules & Checklist
1. **Core Web Vitals (`CLS = 0`, fast `LCP`, minimal `TBT`):** Reserve explicit dimensions on images, diagrams, and embeds; use `next/font` or system font stacks to prevent layout shifts; avoid heavy client JS bundles on initial load.
2. **Accessibility (A11y 100):** Maintain WCAG AA/AAA contrast ratios across all M3 surface/text pairs, ensure visible `:focus-visible` outlines, use descriptive link/button labels (never bare "Read more" without `aria-label` or context), and verify keyboard navigation.
3. **Best Practices & SEO (100/100):** Ensure zero console errors (including no 404s for `/assets/favicon/favicon.svg` or `/assets/favicon/favicon.ico`), proper `lang` attribute on `<html>`, valid viewport meta tag, `rel="noopener noreferrer"` on external links, crawlable `robots.txt` + `sitemap.xml`, footer-linked `/privacy` Privacy Policy page, and `<a href="...">` navigation.