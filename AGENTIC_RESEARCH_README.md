# Agentic Research Kit (`ARK`) — Study Intent & Empirical Methodology

> **Study Title:** *Deterministic Skill Routing, Prompt Format Ablations, and Token-Cost Economics Across Multi-Agent Software Workflows*
> **Companion Docs:** [`CHANGELOG.md`](./CHANGELOG.md) · [`AGENTIC_RESEARCH_KIT.md`](./AGENTIC_RESEARCH_KIT.md) · [`TELEMETRY_SETUP.md`](./TELEMETRY_SETUP.md)

---

## 1. Intent of the Study

Modern agentic coding workflows frequently overload LLM context windows by injecting monolithic system prompts, unused persona instructions, and oversized `SKILL.md` specifications into every turn. That practice inflates latency, hides extended reasoning (`thoughts`) cost inside aggregate output totals, and degrades instruction adherence.

**Agentic Research Kit (`ARK`)** instruments real engineering sessions across multiple repositories (e.g., **Personal Site**, **Design Token Studio / `xplrst-design-md`**, and downstream apps) to answer four empirical questions:

1. **Routing Architecture Comparison (`markdown` vs. `xml` vs. `skill_md` vs. `persona_selection`):**
   How does instruction markup format affect candidate selection accuracy, schema framing overhead, and post-execution `usageMetadata` token cost?
2. **Route-Tier Complexity Gating (`route_1` vs. `route_2` vs. `route_3`):**
   How many tokens and USD are saved (`tokens_saved_vs_max_route`) when trivial edits stay on `route_1` (1 Persona + 1 small Skill, low thinking budget) instead of escalating to `route_3` deep audits?
3. **Candidate Skill Evaluation Drag (`skill_pruning_auditor`):**
   Which `SKILL.md` specifications have large disk token weights (`chars / 3.8`) yet are rarely selected (`< 10%` selection rate), causing repeated pre-evaluation context drag?
4. **Cross-Project Generalization (`project_tag` Aggregation):**
   Do optimal skill-cap thresholds (`max 2–3 skills/turn`) and pre-flight Option A/B/C rework buffers generalize consistently from static Next.js apps to design-system engines (`xplrst-design-md`) and Vanilla JS tools?

---

## 2. Core Methodological Controls

### A. Two-Phase Token & USD Cost Accounting (`tokenAccounting.ts` + `pricing.ts`)
ARK separates routing decisions from task execution and anchors cost attribution on **Gemini 2.5 Flash** (`$0.30/1M` uncached input, `$0.03/1M` cached input, `$2.50/1M` visible output & reasoning) with explicit `model_id` overrides for **Gemini 2.5 Pro** (`$1.25/$0.125/$10.00` per 1M) and **Flash-Lite**:

- **Uncached Input (`promptTokenCount - cachedContentTokenCount`)**
- **Cached Input Savings (`cachedContentTokenCount`)**
- **Visible Output (`candidatesTokenCount`)**
- **Extended Reasoning (`thoughtsTokenCount`)** — isolated explicitly and priced at output rate (`reasoning_usd` & `reasoning_share_pct`), preventing silent cost distortion when thinking budgets (`thinkingBudget`) change between arms.

### B. `> 15%` Cache-Hit Asymmetry Confound Flag (`parser.ts`)
Prompt prefix caching dramatically lowers apparent input cost. Whenever active comparison arms (`route_1..3` or `markdown` vs. `xml`) diverge by **`> 15%`** in cache hit rate, ARK automatically surfaces a `CACHE_ASYMMETRY` warning in `KpiStrip.tsx`, Markdown exports, and LaTeX `booktabs` footnotes so uncached vs. cached costs are never conflated.

### C. Strict `[PENDING_RUN]` Integrity Rule
**Observed metrics are NEVER fabricated or guessed.**
- Runs logged during interactive agent turns without an explicit `--live-gemini` API response record `telemetry_status: "pending"` and explicit `null` for `input`, `output`, `thoughts`, `cached`, `total`, and `cost_usd`.
- Pre-flight estimates are stored strictly in `tokens.pre_flight_estimate`, allowing honest calibration drift evaluation (`(observed - estimate) / estimate * 100%`) once live `usageMetadata` is collected.

### D. Pre-Flight Multi-Option Risk Budgeting (`tokenEstimator.ts`)
Before committing to an implementation strategy, ARK evaluates competing plans (**Option A / Option B / Option C**) using:
- Content-calibrated character divisors (`code ÷ 3.2`, `markdown ÷ 3.8`, `json_xml ÷ 3.1`)
- Framing overhead (`+12%`) + disk-measured `SKILL.md` weights
- Risk-adjusted rework buffer: `P_rework × (2,200 + 0.35 × total_input)`

This guards against false economy where an under-specified "minimal patch" triggers a costly multi-turn compile/lint retry loop.

### E. Skill Pruning Audit Rules (`CandidateMatrix.tsx`)
For every `SKILL.md` evaluated across traces:
- **`PRUNE_OR_GATE`:** Selection rate `< 10%` AND `token_weight > 1,000` tokens (high wasted evaluation drag; tighten trigger gate or split file).
- **`COMPRESS_SPEC`:** Selection rate `>= 25%` AND `token_weight > 1,200` tokens (frequently useful, but verbose; trim prose bloat).
- **`RETAIN`:** Balanced selection ratio and lean token footprint.

---

## 3. Privacy, Minimization & Kill-Switch Protocol

1. **Zero Raw Prompts or PII:**
   `redactor.ts` hashes prompts into a 64-char SHA-256 `prompt_hash` via Web Crypto API and scrubs API keys (`AIza...`, `sk-...`), `Bearer` tokens, and email addresses from all metadata strings.
2. **Toggleable Kill-Switch (`[TELEMETRY=OFF]` / `TELEMETRY_KILL_SWITCH=true`):**
   Setting `TELEMETRY_KILL_SWITCH=true` (or `CASE_STUDY_LOGGING=false`) immediately halts candidate/token payload logging, forces `telemetry_status: "pending"`, and records the audit state in `kill_switch`.
3. **Deterministic File Parity:**
   Every telemetry write runs through `sync-telemetry.mjs` to emit cryptographically verified, identical `runs.jsonl` and `runs.json` files—guaranteeing local inspection, Git artifacts, and central `/research/dashboard` views always agree.
