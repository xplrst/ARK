---
name: "firebase-auth-rules-enforcer"
skill_id: firebase-auth-rules-enforcer
skill_path: skills/landing-page/firebase-auth-rules-enforcer/SKILL.md
owner_persona: Integrations_Firebase_Architect
description: "Authors least-privilege firestore.rules and Firebase Auth ownership guards aligned with schema validation."
---

# Firebase Auth & Rules Enforcer

1. **Least-Privilege & Default-Deny Rules:** Default `firestore.rules` to `allow read, write: if false;` on static-only Spark Hosting sites; when Firestore collections are enabled, require `request.auth != null` for user-scoped writes and validate field types, string lengths (`size() <= 128`), and formats inside `firestore.rules`.
2. **Zero Client Secrets:** Never embed admin credentials or service accounts in client bundles; rely exclusively on public web config (`firebase-config.json`, `firebase-config.ts`, `firebase-applet-config.json`, or `VITE_FIREBASE_*` env vars) paired with hardened security rules.
3. **Graceful Unauthenticated Mode:** Allow full local functionality, `/research` telemetry inspection, and static exports when signed out, prompting Sign-In only when syncing directly to cloud Firestore.
