---
name: example-domain-skill
skill_id: example-domain-skill
description: Deterministic trigger description (< 35 words) specifying exact tasks and files that activate this skill so ARK can score and audit token weight accurately.
owner_persona: Domain_Architect
supporting_persona: Portability_Architect
---

# Example Portable Skill (`skills/<domain>/SKILL.md`)

> **ARK Token-Weight Discipline:** Keep `SKILL.md` focused and modular (~250–600 tokens, roughly 1,000–2,300 chars). Overly verbose skills with low selection rates (`< 10%` selected and `> 1,000` tokens) are automatically flagged `PRUNE_OR_GATE` in the ARK Candidate Evaluation Matrix.

## 1. Trigger Conditions (When to Select)
- Trigger when tasks touch `<specific subsystem, schema, token parser, or UI layer>`.
- Reject with explicit `rejection_reason` (e.g., `"Documentation-only task; no parser mutations"`) when outside scope.

## 2. Core Invariants & Rules
1. Rule one (explicit, testable requirement).
2. Rule two (framework-agnostic constraint or API contract).
3. Rule three (privacy / security / zero-error check).

## 3. Pre-Completion Verification
- Run project typecheck / lint / build verification.
- If `[TELEMETRY=ON]` is active, record selected + rejected candidates cleanly via `agentic-research-kit/scripts/record-run.mjs`.
