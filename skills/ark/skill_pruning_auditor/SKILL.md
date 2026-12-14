---
name: skill_pruning_auditor
skill_id: skill_pruning_auditor
skill_path: skills/ark/skill_pruning_auditor/SKILL.md
owner_persona: Research_Assistant
description: Audits evaluated SKILL.md candidates across runs.jsonl traces to quantify evaluation token drag and emit PRUNE_OR_GATE, COMPRESS_SPEC, or RETAIN recommendations.
---

# Skill Pruning Auditor

## When to Invoke
- Analyzing which `skills/**/SKILL.md` files across a repository are repeatedly loaded into routing evaluation without being selected.
- Optimizing system prompt token footprints before locking production routing tiers.

## Execution Protocol
1. **Per-Skill Aggregation:**
   - Iterate through `candidates_evaluated` (`kind === "skill"`) and legacy `evaluated_candidates.skills` across target traces.
   - Normalize renamed paths via `skillPathAliases` and group by canonical `skill_path`.
2. **Metrics Calculation:**
   - `evaluated_count`: Total traces where the skill appeared in candidate evaluation.
   - `selected_count`: Total traces where `selected === true`.
   - `selection_rate_pct`: `(selected_count / evaluated_count) * 100`.
   - `cumulative_eval_token_drag`: `token_weight * evaluated_count` (total tokens spent evaluating this skill across the cohort).
   - `wasted_eval_tokens`: `token_weight * (evaluated_count - selected_count)`.
3. **Rejection Taxonomy:**
   - Aggregate `rejection_reason` strings per `skill_path` ranked by frequency.
4. **Pruning Classification Rules:**
   - **PRUNE_OR_GATE:** `evaluated_count > 0`, `selection_rate_pct < 10%`, AND `token_weight > 1000`. Recommend deterministic keyword/intent pre-filtering before LLM routing.
   - **COMPRESS_SPEC:** `evaluated_count > 0`, `selection_rate_pct >= 25%`, AND `token_weight > 1200`. Recommend trimming verbose examples from `SKILL.md`.
   - **RETAIN:** Healthy selection-to-weight ratio (or `evaluated_count === 0` newly added skill).

## Output Format
- Ranked audit table sorted by `wasted_eval_tokens` descending (`Skill Path`, `Token Weight`, `Selection Rate`, `Wasted Eval Tokens`, `Top Rejection Reason`, `Action`).
- Concrete pre-filter gating recommendations for every `PRUNE_OR_GATE` skill.