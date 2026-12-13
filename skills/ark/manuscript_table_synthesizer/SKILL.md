---
skill_id: manuscript_table_synthesizer
skill_path: skills/research/manuscript_table_synthesizer/SKILL.md
owner_persona: Research_Assistant
purpose: Convert aggregated runs.jsonl experiment cohorts into publication-ready Markdown, CSV, and LaTeX tables with methodological caveats.
---

# Manuscript Table Synthesizer

## When to Invoke
- Drafting results sections, appendix tables, or reproducible benchmark summaries from `runs.jsonl` data for a case study or paper.

## Execution Protocol
1. **Descriptive Statistics:**
   - For each experimental arm (`experiment_cohort` × `markup_format` × `selected_route`), compute sample size (`n`), arithmetic mean, standard deviation (`SD`), and median for `grand_total_tokens`, `routing_overhead_pct`, and `latency_ms`.
   - When `n < 5`, report exact individual values alongside the mean and flag small-sample variance.
2. **Dual-Format Emission:**
   - **Markdown Table:** Clean GitHub-flavored table for `README.md` or design docs.
   - **LaTeX Table:** Valid `\begin{table}[htbp]` block using `\toprule`, `\midrule`, and `\bottomrule` (`booktabs` convention), right-aligned numeric columns (`r`), and explicit caption/label (`\label{tab:routing_ablation}`).
3. **Threats to Validity & Confound Disclosure:**
   - Automatically inspect `execution_phase_tokens.cached_tokens` across compared arms. If mean cache hit rates differ by `> 15%` between arms, append a methodological note disclosing cache asymmetry.
   - Note if `thoughts_tokens` were enabled on a subset of traces.

## Output Format
1. Publication-ready Markdown summary table.
2. Copy-pasteable LaTeX `booktabs` table block.
3. Concise `Methodological Notes` paragraph detailing sample sizes, cache behavior, and any `[PENDING_RUN]` gaps.