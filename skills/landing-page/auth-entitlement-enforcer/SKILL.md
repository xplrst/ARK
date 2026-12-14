---
name: "auth-entitlement-enforcer"
skill_id: auth-entitlement-enforcer
skill_path: skills/landing-page/auth-entitlement-enforcer/SKILL.md
owner_persona: Integrations_Firebase_Architect
description: "Maps Firebase Auth identity claims to Firestore token sync capabilities without gating local /DESIGN.md and /theme.ts prototyping."
---

# Auth & Entitlement Enforcer

1. **Zero-Friction Guest Prototyping:** Allow full access to `/DESIGN.md` browsing, M3 mathematical theme generation, alpha contrast tuning, and `/theme.ts` / CSS export without login.
2. **Authenticated Cloud Sync:** Gate Firestore `write` / `save` operations behind verified Firebase Auth (`signInWithPopup` Google Sign-In) with clear user identity display and sign-out controls.
3. **Ownership Enforcement:** Tag every user-saved M3 token document with `ownerUid: request.auth.uid`.
