---
name: spark-quota-guard
description: Enforces Firebase Spark free-tier safety, zero Blaze-only compute, low bandwidth/egress, and strict Firestore read/write/listener limits.
---

# Firebase Spark Quota Guard

## When to Use
- Configuring Firebase Hosting, adding any client-side data persistence, or reviewing bandwidth/quota risk.

## Rules & Checklist
1. **Zero Blaze Compute:** Never introduce Cloud Functions, server-side rendering compute, or paid-tier Firebase extensions. Keep deployment strictly on static Firebase Hosting (`out/`).
2. **Firestore Ceilings (If Used):** Respect daily Spark limits (**50k reads**, **20k writes**, **20k deletes**, **1 GiB storage**). Never attach unpaginated `onSnapshot` listeners or polling loops; use bounded queries (`limit(20)`), deterministic document paths, and explicit user-triggered writes.
3. **Hosting Storage & Egress Discipline:** Keep the total `out/` build footprint compact, compress images/diagrams, and avoid bundling large static datasets into every route's JS payload.