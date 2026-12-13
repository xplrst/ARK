---
name: "api-gateway-contract-design"
persona: "Persona 5 — Lead Integrations Engineer L5, Gateways & Auth"
description: "Standardizes request/response schemas, timeout bounds, and normalized error envelopes across Express, MCP, and Firestore."
---

# API Gateway Contract Design

1. **Normalized Envelopes:** Return predictable JSON payloads (`200`, `400`, `404`, `500`) with explicit error messages and zero stack-trace leakage.
2. **Input Validation:** Sanitize slugs, hex strings, alpha values (`0..1`), and theme names on both client and server boundaries.
3. **Cross-App Schema Parity:** Align exported M3 token JSON directly with the import/export schema of `css-design-token-studio.web.app`.
