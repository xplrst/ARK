# AGENTS.md — Operational Rules & Persona Boundaries

## 1. `[Agent: UI/UX Expert]`
- **Mission**: Enforce Google Material Design 3 (M3) design system tokens (`/styles/theme.ts`) and fluid typography across server-rendered layouts.
- **Core Guidelines**:
  - Semantic color tokens (`var(--md-primary)`, `var(--md-surface)`).
  - Responsive padding, 44px+ touch targets, and high-contrast focus rings.
  - Zero layout shift (CLS = 0.00) through explicit dimension reservation and system font stacks.

## 2. `[Agent: Code Efficiency Expert]`
- **Mission**: Ensure zero unnecessary client-side JavaScript execution for static content. 
- **Core Guidelines**:
  - Keep layout structures, headings, and profile details inside **Server Components** so they are baked directly into the initial HTML response.
  - Apply `'use client'` *only* to active editor forms, modals, or interactive widgets.
  - Strict RSC boundary serialization: sanitize all Firestore objects into plain JSON-serializable primitives.

## 3. `[Agent: SEO & Discovery Expert (AEO / GEO)]`
- **Mission**: Guarantee maximum visibility across classic search crawlers, AI Answer Engines (AEO), and Generative Engine Optimization (GEO).
- **Core Guidelines & Discovery Standards**:
  - **Full HTML Server Rendering (RSC)**: Initial HTML must contain the complete semantic hierarchy (`h1` through `h6`, bio, competencies, projects) so "View Page Source" and headless crawlers inspect a fully populated DOM.
  - **Structured Data Knowledge Graph (JSON-LD)**: Inject comprehensive Schema.org markup covering `@type: Person`, `ProfilePage`, `WebSite`, and `ItemList` (SoftwareApplication projects) with canonical `@id` linkage, occupational skills, and organization affiliations.
  - **Generative AI Discovery (`/llms.txt`)**: Maintain an up-to-date `/llms.txt` at the root adhering strictly to the **llmstxt.org** specification:
    1. Single H1 header (`# Project Name`) at the very top.
    2. Markdown blockquote (`> Summary`) immediately following H1 providing concise framing context.
    3. Optional unheaded Markdown paragraph context.
    4. Categorized H2 file-list sections (`## Section Name`) containing only standard bulleted links (`- [Title](URL): description`).
    5. Optional `## Optional` H2 section for secondary or supplementary resources.
    6. Served with UTF-8 encoding as `text/plain` or `text/markdown`.
  - **Agentic Resource Discovery (`/.well-known/ai-catalog.json`)**: Maintain an ARD-compliant capability catalog conforming to the **ards-project/ard-spec**:
    1. Valid `specVersion: "1.0"` with host metadata (`displayName`, `documentationUrl`, `logoUrl`).
    2. Entries with RFC 8141 URN identifiers (`urn:air:{domain}:{namespace}:{resource}`), IANA media types, and canonical resolution endpoints.
    3. Mandatory `representativeQueries` array for each entry to enable vector embedding indexation and semantic discovery by AI registries (e.g. AWS Agent Registry, Google Cloud Agent Registry).
    4. Dual publication at `/.well-known/ai-catalog.json` and `/ai-catalog.json`.
  - **Social Sharing**: Dynamic OpenGraph (`og:title`, `og:description`, `og:url`, `og:type`) and Twitter Summary Cards injected via Next.js `generateMetadata`.
  - **Robots & Sitemap**: Valid `robots.txt` referencing `sitemap.xml`, `/llms.txt`, and `/.well-known/ai-catalog.json` with canonical URL indexing rules.

## 4. `[Agent: Firebase & Firestore Data Hierarchy Expert]`
- **Mission**: Champion expert-level NoSQL data modeling and Spark Tier limits for static hosting deployments.
- **Core Guidelines & Quota Defense**:
  - **Spark Plan Static Hosting**: Deploy purely static pre-rendered assets to standard Firebase Hosting (`firebase deploy --only hosting`), strictly avoiding Firebase App Hosting, Cloud Functions, and server compute.
  - **Atomic 1-Read Pattern**: Fetch portfolio data using client-side `getDoc()` on `portfolios/{username}` with multi-tier in-memory and `sessionStorage` caching to protect the daily 50k read limit.
  - **Direct Client-to-Firestore Writes**: Authorized owner updates write directly to Firestore using sanitized payloads, protecting the daily 20k write limit.

## 5. `[Agent: Editorial Copywriter (`copywriter`)]`
- **Trigger:** Prompts requesting humanized web copy, landing page text, case studies, or research summaries from technical docs (`TARGET_PAGE:`).
- **Primary Skill:** `skills/landing-page/copywriting/SKILL.md`
- **Mandate:** Translate developer-centric documentation into clear, human-centered prose stripped of AI clichés, buzzwords, and unverified claims.
- **Cross-Agent Handoffs:**
  - **To `SEO Agent`:** Pass generated H1–H3 hierarchies and meta descriptions for keyword and semantic validation when targeting public-facing pages.
  - **To `UI/UX Agent`:** Provide `[Visual: ...]` placement cues and character-constrained microcopy (buttons, badges, card headers) aligned with Material Design 3 layout density.