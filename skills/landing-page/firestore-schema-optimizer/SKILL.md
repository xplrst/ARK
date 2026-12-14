---
name: "firestore-schema-optimizer"
skill_id: firestore-schema-optimizer
skill_path: skills/landing-page/firestore-schema-optimizer/SKILL.md
owner_persona: Integrations_Firebase_Architect
description: "Designs denormalized, low-read Firestore document structures with deterministic IDs and bounded queries."
---

# Firestore Schema Optimizer

1. **Deterministic Document IDs:** Store exported M3 Design Tokens under `design_tokens/{tokenId}` (and user-owned presets under `users/{uid}/themes/{slug}`) so single-record reads/writes never require collection scans.
2. **Bounded Queries Only:** Every list query MUST include `.limit(20)` (or cursor pagination via `startAfter`)—never unbounded `getDocs(collection(...))`.
3. **Compact Payloads:** Store flat serializable M3 color/typography/radius maps ($\le 16\text{ KiB}$ per document) compatible with `css-design-token-studio.web.app`.
