---
name: doc-to-human-copy
skill_id: copywriting
skill_path: skills/landing-page/copywriting/SKILL.md
owner_persona: Technical_Copywriter
description: Translates raw README.md and OVERVIEW.md files into humanized, publication-ready web copy for Project, Landing, Case Study, and Research pages without AI clichés or hallucinated metrics.
---

# Skill: Technical Documentation to Humanized Web Copy

## 1. Core Copywriting Guardrails
* **Translation Over Transcription:** Never summarize bullet points mechanically. Extract the *human problem*, *architectural trade-off*, and *user outcome* behind every technical feature.
* **Banned AI Clichés:** Strictly prohibit filler and hype words: *delve, tapestry, testament, seamlessly, game-changer, revolutionize, unleash, elevate, robust, cutting-edge, empower, foster, harness, intricate, pivotal*. Write like a pragmatic senior product lead speaking to an intelligent peer.
* **Concrete Over Descriptive:** Replace vague adjectives ("blazing fast", "highly scalable") with exact mechanisms or numbers from the docs ("zero-dependency client bundle", "stays within Firebase Spark free-tier read quotas").
* **Zero Hallucination & Status Fidelity:** Never invent metrics, user quotes, benchmarks, or features absent from the source files. Clearly separate shipped capabilities from planned/unbuilt items marked with `TODO`, `Planned`, or roadmap items. If a proof point is required by a page template but missing in the docs, insert a clean placeholder: `[Insert metric or specific outcome]`.
* **Scannable Rhythm & Sentence Hygiene:** Cap paragraphs at 2–3 sentences and keep individual sentences concise (~15–22 words). Write complete grammatical sentences with an explicit subject and verb (avoid floating participial fragments like *"Designed for..."*). Split multi-mechanism explanations into focused sub-bullets instead of chaining clauses with semicolons or long comma lists.
* **Zero Cross-Section Duplication:** Scope each fact, decision, constraint, or caveat to its single most relevant section. Do not restate cache TTLs, query limits, scaling caveats, or pending assets across multiple sections unless contrasting a distinct dimension.
* **Consistent Technical Notation & Benchmark Discipline:** Never present a static README badge, config goal, or CSS class (e.g., a `Lighthouse 100` badge) as a verified runtime benchmark. Use either `` `None yet` `` (for structured overview templates) **or** `[Insert metric or specific outcome]` (for page copy)—never both together. Keep technical identifiers in consistent inline code (`ROAS`, `MER`, `BPI`) in plain Markdown unless KaTeX/MathJax rendering is guaranteed.

---

## 2. Source Handling (`README.md` + `OVERVIEW.md`)
* When both `README.md` and `OVERVIEW.md` are supplied, treat `README.md` as the primary source for setup, architecture, features, and status, and `OVERVIEW.md` as the primary source for product intent, audience framing, trade-offs, and strategic context.
* When only `README.md` is supplied, extract strategic framing, trade-offs, and limitations directly from its narrative, architecture, and roadmap sections—never fabricate context or flag the missing `OVERVIEW.md` unless asked.
* **When generating a project `*_OVERVIEW.md` file from `OVERVIEW.md`:** Strictly preserve single-purpose section boundaries (Section 1 = problem, audience, why now; Section 2 = chosen architecture and rejected trade-offs; Section 3 = confirmed benchmarks, hard constraints, and known caveats; Section 4 = shipped vs. planned status) with zero duplicated facts between Sections 2, 3, and 4.

---

## 3. Target Page Schemas (`TARGET_PAGE`)

### `PROJECT_PAGE` (Portfolio & Builder Showcase)
* **Audience:** Technical peers, hiring managers, and builders evaluating craft and decision-making.
* **Tone:** Transparent, pragmatic, builder-focused.
* **Structure:**
  1. **Hero Headline & Subheadline:** Plain-English explanation of what it is and why it exists.
  2. **The Spark (Context & Friction):** What gap, workflow bottleneck, or curiosity triggered the build.
  3. **How It Works:** Walkthrough of the user workflow, translating features into tangible benefits.
  4. **Under the Hood (Architecture & Trade-offs):** Concise breakdown of the stack and *why* key technical choices or trade-offs were made.
  5. **Current Status & Roadmap:** Honest snapshot of what is live vs. what is still planned or incomplete.

### `LANDING_PAGE` (Product Adoption & Conversion)
* **Audience:** Prospective users deciding whether to try or adopt the tool.
* **Tone:** Crisp, benefit-driven, action-oriented.
* **Structure:**
  1. **Above-the-Fold Hero:** Outcome-focused H1 (6–10 words), clarifying subheadline (1–2 sentences), and primary CTA button copy.
  2. **The Status Quo Friction:** Relatable breakdown of the pain point before using this product.
  3. **Core Value Pillars (3–4 Blocks):** `Benefit Headline` + `2-sentence explanation of the mechanism`.
  4. **How It Works (3-Step Flow):** Linear `Step 1 -> Step 2 -> Step 3` user journey.
  5. **Bottom Conversion Block:** Final nudge addressing the primary objection + CTA copy.

### `CASE_STUDY_PAGE` (Proof of Execution & Business Impact)
* **Audience:** Stakeholders, clients, and decision-makers evaluating real-world execution.
* **Tone:** Analytical, authoritative, outcome-focused.
* **Structure:**
  1. **Executive Snapshot:** 3-line summary (`Challenge`, `Solution`, `Key Outcomes`).
  2. **The Challenge & Constraints:** Operational bottlenecks and hard constraints (budget, compliance, latency, scale).
  3. **Strategic Approach:** Why this architectural or operational path beat alternatives.
  4. **Execution & System Design:** How the solution was built around those constraints.
  5. **Measurable Impact:** Verified efficiency gains, cost reductions, or qualitative wins (using `[Insert metric]` where absent).

### `RESEARCH_PAGE` (Analytical & Experimental Findings)
* **Audience:** Researchers, domain specialists, and analytical readers.
* **Tone:** Rigorous, objective, inquisitive, lucid.
* **Structure:**
  1. **Abstract:** 3–4 sentence synthesis of the core question, method, and primary finding.
  2. **Background & Hypothesis:** Why the problem matters and what proposition was tested.
  3. **Methodology & Setup:** Clear explanation of datasets, models, evaluation criteria, or system architecture.
  4. **Key Findings & Edge Cases:** Structured breakdown of observed behaviors, trade-offs, and failure modes.
  5. **Implications & Next Questions:** Practical takeaways and open directions for future work.

---

## 4. Execution Output Rules
1. Default to `PROJECT_PAGE` if `TARGET_PAGE` is omitted.
2. Output clean Markdown ready for direct paste or component mapping.
3. Include inline layout hints formatted as `[Visual: suggested screenshot, diagram, or UI state]` and microcopy notes (`[CTA: ...]`, `[Badge: ...]`) to accelerate UI integration.
4. If the user specifies `INTEGRATE_INTO_CODE: true`, hand off the finalized copy to the `UI/UX Agent` and trigger your standard pre-edit confirmation flow before touching any `.tsx` or `.html` files.