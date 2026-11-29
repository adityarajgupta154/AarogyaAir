# AarogyaAir 2.1 — Product Requirements Summary (`docs/PRD.md`)

> **Full Canonical Spec:** [`PRD.md`](../PRD.md) & `converted.md` (2.1 Master Upgrade PRD)

## Product Summary
- **Title:** AarogyaAir — Your Family's Winter Smog Copilot
- **Vertical & Persona:** Consumer Environmental Health & Resilience — Indian urban families (example walkthrough: *Dwarka, New Delhi at 6:30 AM, child with mild asthma, outdoor PM2.5 at `182 µg/m³` / CPCB Very Poor AQI*), commuters, schools, and RWAs.
- **Core Goal:** Turn raw pollutant telemetry (`PM2.5`, `PM10`, `NO₂`, `O₃`, `CO`) into explainable, household-specific precautions with deterministic safety math + constrained GenAI personalization.

## Implemented Capabilities Matrix

1. **Core Copilot:** Live CPCB AQI & CAQM GRAP Dashboard, Household Risk Profile (anonymous + explicit consent), Daily Protection Timeline, EPA `2/3` CADR Indoor Coach, AQI-Gated Low-Emission Travel Alternatives, and Privacy-Safe Community Advisory Builder.
2. **2.1 Modules:** Personal Exposure Intelligence (`/app/exposure`), Smart Pollution-Aware Routes (`/app/routes`), Predictive Alert Intelligence (`/app/alerts`), What-If Environmental Lab (`/app/simulator`), Bilingual Hindi/English Voice Copilot (`/app/voice`), and Institutional/School Protection Mode with RBAC (`/app/school`).
3. **Platform Guarantees:** Bilingual English + हिन्दी, zero medical diagnosis/prescription outputs, `unknown`/`null` honest handling for missing telemetry, offline/stale cache banners, strict `uid` isolation, and full account deletion.
