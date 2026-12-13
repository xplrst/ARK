---
name: "auth-entitlement-enforcer"
persona: "Persona 5 — Lead Integrations Engineer L5, Gateways & Auth"
description: "Maps Firebase Auth identity claims to Firestore token sync capabilities without gating local prototyping."
---

# Auth & Entitlement Enforcer

1. **Zero-Friction Guest Prototyping:** Allow full access to `/design-md` browsing, M3 mathematical theme generation, alpha contrast tuning, and TypeScript/CSS export without login.
2. **Authenticated Cloud Sync:** Gate Firestore `write` / `save` operations behind verified Firebase Auth (`signInWithPopup` Google Sign-In) with clear user identity display and sign-out controls.
3. **Ownership Enforcement:** Tag every user-saved M3 token document with `ownerUid: request.auth.uid`.
