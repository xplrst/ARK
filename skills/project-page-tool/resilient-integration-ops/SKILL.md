---
name: "resilient-integration-ops"
persona: "Persona 5 — Lead Integrations Engineer L5, Gateways & Auth"
description: "Implements degraded-mode fallbacks, bounded payload protection, and structured Firestore error reporting."
---

# Resilient Integration Operations

1. **Degraded-Mode Fallback:** If Firestore is offline, unconfigured, or quota-limited, seamlessly fall back to local `theme.ts` / CSS / JSON download & clipboard export so user work is never lost.
2. **Structured Error Context:** Wrap Firestore operations with `handleFirestoreError(error, operationType, path)` surfacing actionable diagnostics.
3. **Idempotent Theme Writes:** Use deterministic slug keys (`${slug}-${polarity}`) so repeated saves update cleanly instead of creating duplicate quota-draining documents.
