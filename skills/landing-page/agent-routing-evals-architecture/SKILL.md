---
name: agent-routing-evals-architecture
skill_id: agent-routing-evals-architecture
skill_path: skills/landing-page/agent-routing-evals-architecture/SKILL.md
owner_persona: Portability_Architect
description: Documents multi-agent orchestration, skill routing, token budgeting, and evaluation criteria clearly for technical case studies and architecture notes.
---

# Agent Routing & Evals Architecture

## When to Use
- Explaining agent personas, skill selection rules, routing precedence, fallback paths, or token/cost telemetry in a case study or architecture page.

## Rules & Checklist
1. **Routing Contract Clarity:** Specify intent classification triggers, active skill caps (`max 2–3 skills`), automatic guardrail escalation conditions, and deterministic conflict resolution order.
2. **Cost & Latency Accounting:** Explain how token budgets, context pruning, caching, or model/route selection impact cost, quota survival, and response quality.
3. **Evaluation Criteria:** Define concrete pass/fail dimensions (schema compliance, grounding accuracy, latency ceiling, quota safety, task completion) and how regressions are detected.