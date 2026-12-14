---
name: manuscript_table_synthesizer
skill_id: manuscript_table_synthesizer
skill_path: skills/ark/manuscript_table_synthesizer/SKILL.md
owner_persona: Research_Assistant
description: Converts aggregated runs.jsonl experiment cohorts into publication-ready Markdown, CSV, and LaTeX booktabs tables with >15% cache-asymmetry disclosures.
---

# Manuscript Table Synthesizer

## When to Invoke
- Drafting results sections, appendix tables, or reproducible benchmark summaries from `runs.jsonl` / `runs.json` cohorts across single or merged repositories.

## Execution Protocol
1. **Descriptive Statistics:**
   - For each experimental arm (`route_tier`, `architecture`, or `experiment_cohort`), compute sample size (`n`), observed vs. pending counts, mean, standard deviation (`SD`), median for `tokens.total`, `tokens.cost_usd.total_usd`, `routing_overhead_pct`, and `latency_ms`.
   - When `n < 5`, report exact individual values alongside the mean and flag small-sample variance.
2. **Dual-Format Emission:**
   - **Markdown Table:** Clean GitHub-flavored table for `README.md` or design docs.
   - **LaTeX Table:** Valid `\begin{table}[htbp]` block using `\toprule`, `\midrule`, and `\bottomrule` (`booktabs` convention), right-aligned numeric columns (`r`), and explicit caption/label (`\label{tab:routing_ablation}`).
3. **Threats to Validity & Confound Disclosure:**
   - Inspect prefix-cached input tokens (`tokens.cached`) across compared arms. If mean cache hit rates differ by `> 15%` between arms, append a methodological note disclosing cache asymmetry.
   - Disclose `tokens.thoughts` share (`reasoning_share_pct`) when extended reasoning was enabled on any subset of traces.

## Output Format
1. Publication-ready Markdown summary table.
2. Copy-pasteable LaTeX `booktabs` table block.
3. Concise `Methodological Notes` paragraph detailing sample sizes, cache behavior, and any `[PENDING_RUN]` gaps.