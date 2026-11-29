# AarogyaAir 2.1 — Architecture Document

> **Version:** 2.1 · **Status:** Verified against Implemented Codebase (`2026-11-30`)
> **Stack:** React 19 + TypeScript (strict) + Vite 7 · Tailwind CSS + Radix UI · Express 5 + Zod v4 · Gemini REST API + Open-Meteo · Firebase Auth + Firestore Rules

---

## 1. System Architecture

```mermaid
flowchart LR
  subgraph Client["Browser Client (React 19 + Vite 7)"]
    Landing["Public Landing (/)"]
    Auth["Firebase Auth / Demo Session (/login)"]
    Workspace["Lazy Feature Modules (/app/*)"]
    Query["TanStack Query + localStorage Cache"]
  end

  subgraph Server["Express 5 Security & API Layer"]
    MW["Helmet CSP · CORS · Sanitize · RateLimit · 15s Timeout"]
    AuthMW["JWKS RS256 / Mock Auth + Guest Demo Toggle"]
    Routes["Validated API Routes (src/contracts/api.ts)"]
    Coalesce["Open-Meteo Client + 15m Cache + In-Flight Coalescing"]
    PlanCache["Plan Cache (profileHash, aqiBand, date) + Concurrency Cap (3)"]
    Engines["Deterministic Engines: CPCB/GRAP, Risk, Exposure, Routes, Alerts, What-If, Voice, School"]
    AI["Gemini REST Client + Strict Zod & RiskContext Guardrails"]
  end

  OpenMeteo["Open-Meteo AQ & Geocoding"]
  OSRM["OSRM Public Routing"]
  Gemini["Google Gemini REST API"]
  Firebase["Firebase Auth & Firestore"]

  Client -->|"/api/* + Bearer ID Token"| MW --> AuthMW --> Routes
  Client <-->|"Email/Google Auth & User Doc"| Firebase
  Routes --> Coalesce --> OpenMeteo
  Routes --> Engines
  Engines --> PlanCache --> AI --> Gemini
  Engines --> OSRM
```

---

## 2. Key Architectural Decisions

1. **Feature-Sliced UI (`src/features/` + `src/routes/`):**
   - Route pages (`Exposure.tsx`, `SmartRoutes.tsx`, `Alerts.tsx`, `Simulator.tsx`, `VoiceAssistant.tsx`, `SchoolMode.tsx`, `Profile.tsx`, `Home.tsx`, `Settings.tsx`) act strictly as lean view composers (`< 180` lines), while stateful hooks, subcomponents, and typed copies live in `src/features/<module>/`.
2. **Shared Zod Contracts (`src/contracts/api.ts`):**
   - Single-source request and response schemas, canonical `ApiErrorSchema` (`{ error: { code, message } }`), and shared enums across client and Express routes.
3. **In-Flight Request Coalescing & Stale Resilience (`server/services/airQualityService.ts`):**
   - Concurrent uncached requests for identical rounded coordinates (`toFixed(2)`) share one `inFlight` Promise rather than triggering duplicate upstream calls.
   - If Open-Meteo fails or times out (`8s`), expired snapshots serve with `isStale: true` instead of crashing the UX.
4. **LLM Response Caching & Guardrails (`server/services/planGenerator.ts`, `server/validation/aiResponse.ts`):**
   - Plans cache cleanly in memory for 15 minutes keyed by `(location, household members, resources, language, aqiCategory, date)`.
   - All LLM outputs pass Zod parsing, action-ID allowlisting, numeric cross-checks against `RiskContext`, and medical-claim suppression; any failure falls back invisibly to deterministic rules (`source: 'deterministic'`).
   - Setting `AUTH_PROVIDER=mock` and `LLM_PROVIDER=mock` enables deterministic offline CI and judge verification without external keys.
5. **Security & Isolation (`server/middleware/`, `firestore.rules`):**
   - Cross-user lookups on user-scoped endpoints (`/api/profile/:id`, `/api/exposure/activity/:id`, `/api/alerts/:id/read`, `/api/scenarios/:id`) return uniform `404 Not Found` to block resource enumeration.
   - `DELETE /api/profile/account` purges owner data across all five backend stores (`profile`, `exposure`, `alerts`, `scenarios`, `institutions`) cleanly alongside client Firebase Auth + Firestore subcollection cleanup.
