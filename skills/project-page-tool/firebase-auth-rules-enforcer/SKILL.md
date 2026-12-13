---
name: "firebase-auth-rules-enforcer"
persona: "Persona 2 — Google Senior Firebase Database and Auth Architect"
description: "Authors least-privilege firestore.rules and Firebase Auth ownership guards aligned with schema validation."
---

# Firebase Auth & Rules Enforcer

1. **Least-Privilege Rules:** Require `request.auth != null` for user-scoped writes and validate field types, string lengths (`size() <= 128`), and hex formats (`matches('^#[0-9a-fA-F]{6}$')`) inside `firestore.rules`.
2. **Zero Client Secrets:** Never embed admin credentials or service accounts in client bundles; rely exclusively on `firebase-applet-config.json` + hardened rules.
3. **Graceful Unauthenticated Mode:** Allow full local prototyping and JSON/CSS/TS export when signed out, prompting Google Sign-In only when syncing directly to cloud Firestore.
