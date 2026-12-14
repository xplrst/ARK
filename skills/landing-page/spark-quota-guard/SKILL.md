---
name: spark-quota-guard
skill_id: spark-quota-guard
skill_path: skills/landing-page/spark-quota-guard/SKILL.md
owner_persona: Security_Quality_Guard
description: Enforces Firebase Spark free-tier safety, zero Blaze-only compute, low bandwidth/egress, and strict Firestore read/write/listener limits.
---

# Firebase Spark Quota Guard

## When to Use
- Configuring Firebase Hosting, adding any client-side data persistence, or reviewing bandwidth/quota risk.

## Rules & Checklist
1. **Zero Blaze Compute:** Never introduce Cloud Functions, server-side rendering compute, or paid-tier Firebase extensions. Keep deployment strictly on static Firebase Hosting (`dist/` for Vite or `out/` for Next.js static export).
2. **Firestore Ceilings (If Used):** Respect daily Spark limits (**50k reads**, **20k writes**, **20k deletes**, **1 GiB storage**). Default `firestore.rules` to deny-all (`allow read, write: if false;`) on pure static sites, and never attach unpaginated `onSnapshot` listeners or polling loops.
3. **Hosting Storage & Egress Discipline:** Keep the total static build footprint compact (`360 MB/day` Spark egress budget), split vendor chunks, set `public, max-age=31536000, immutable` on hashed `/assets/**` and media, and set `no-cache, must-revalidate` on HTML and `/research/data/**`.