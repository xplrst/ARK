---
name: applied-ai-systems-case-study
skill_id: applied-ai-systems-case-study
skill_path: skills/landing-page/applied-ai-systems-case-study/SKILL.md
owner_persona: Technical_Copywriter
description: Structures technical case studies for applied AI/ML and software systems with clear problem definitions, architecture trade-offs, failure modes, and verifiable evaluations.
---

# Applied AI/ML Systems Case Study

## When to Use
- Authoring, reviewing, or refining technical case studies covering AI agents, routing, RAG/retrieval, model evaluation, or applied systems engineering.

## Rules & Checklist
1. **System Context First:** State the real-world problem constraints, inputs/outputs, latency/token/cost budgets, and why simpler deterministic baselines were insufficient.
2. **Explicit Trade-Offs & Failure Modes:** Document architectural choices alongside concrete engineering trade-offs (e.g., latency vs. accuracy, deterministic routing vs. open-ended planning, context depth vs. token cost) and real failure modes mitigated.
3. **Evidence Over Hype:** Distinguish measured benchmarks, production telemetry, and controlled evaluations from hypotheses or projections. Never fabricate benchmark numbers; flag unverified metrics explicitly as `[TBD / Unverified]`.
4. **Reproducible Artifact Anchors:** Reference concrete schemas, state machines, routing contracts, or evaluation setups where applicable without exposing credentials or proprietary secrets.