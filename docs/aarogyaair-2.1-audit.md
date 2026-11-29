# AarogyaAir 2.1 — Phase 0 Repository Audit

**Audit Date:** 2026-11-29  
**Baseline Version:** AarogyaAir `0.1.0`  
**Reference Specification:** `converted.md` (AarogyaAir 2.1 — Final Product Requirements Document)

---

## 1. Executive Summary

AarogyaAir `0.1.0` provides a solid, well-tested TypeScript foundation built with **React 19 + Vite + Tailwind CSS + Express 5 + Zod**. Its deterministic environmental math (CPCB AQI mapping, household risk engine, EPA two-thirds CADR purifier sizing, IPCC-referenced low-emission calculator, and privacy-safe community advisory generator), Open-Meteo integration, server-side Gemini AI safety wrapper, Hindi/English localization, and 24 Vitest suites (65 tests) all pass cleanly.

However, upgrading to **AarogyaAir 2.1** requires significant additions and a complete visual transformation:
1. **Visual Theme Replacement:** Currently uses a dark navy theme (`#0b0f1e` / `#11162a` / `#2dd4bf`) in `src/styles/tokens.css`, `index.html`, and `AppShell.tsx`. PRD Section 11 mandates a complete redesign to the calm light wellness palette (`#F7FAF8` ground, `#FFFFFF` cards, `#EAF4EF` soft mint, `#EAF3F8` soft sky, `#176B63` forest teal, `#124E49` deep evergreen, Inter/Manrope typography).
2. **Public Landing Page Missing:** Currently `/` directly renders the dashboard (`HomePage`). PRD Section 12 requires `/` to be a full public marketing/transparency homepage independent of login, with `/app` hosting the authenticated workspace and `/login` & `/signup` for authentication.
3. **Authentication & Persistent Database Missing:** Currently there is no authentication (`ProfileStore` is an in-memory `Map` synced to browser `localStorage`). Firebase SDK is not installed, and Firebase Auth, Firestore, FCM, and Security Rules are absent.
4. **Six New Functional Modules Missing:**
   - **P0 — Personal Exposure Intelligence (`My Exposure`)**
   - **P0 — Pollution-Aware Smart Route Planner (`Smart Routes`)**
   - **P0 — Predictive Alert Intelligence (`Air Alerts`)**
   - **P0 — What-If Environmental Simulator (`What-If Lab`)**
   - **P1 — Voice AI Copilot (`AarogyaAir Voice Assistant`)**
   - **P1 — Smart School & Institutional Protection (`School Safety Mode`)**

---

## 2. Current Repository Structure & Stack

### Tech Stack & Dependencies (`package.json`)
- **Frontend:** React `19.1.0`, React DOM `19.1.0`, React Router DOM `7.18.7`, TanStack React Query `5.108.4`, Radix UI primitives (`accordion`, `dialog`, `select`, `slider`, `switch`, `tabs`, `toast`, `tooltip`), `lucide-react`, `clsx`, `tailwind-merge`, Tailwind CSS `3.4.17`.
- **Backend:** Express `5.3.0`, Zod `4.6.7`, TypeScript `5.8.3`, `tsx` `4.23.15`.
- **Testing & Tooling:** Vitest `5.1.2`, Playwright `1.65.1`, ESLint `9.27.0`.
- **Available Scripts:** `dev`, `dev:client`, `dev:server`, `build`, `preview`, `typecheck`, `lint`, `test`, `test:unit`, `test:integration`, `test:e2e`, `quality`.

### Baseline Quality Verification (2026-11-29)
- `npm run typecheck`: **PASS** (`tsc --noEmit && tsc -p tsconfig.server.json --noEmit`)
- `npm run lint`: **PASS** (`eslint src server tests`)
- `npm run test`: **PASS** (24 test files, 65 tests passing)
- `npm run build`: **PASS** (`vite build && tsc -p tsconfig.server.json`)

---

## 3. Existing Modules Inventory (Preserve & Reuse)

### Backend Services (`server/services/`)
| File | Capability | Status | Reusable For 2.1 |
| --- | --- | --- | --- |
| `openMeteo.ts` | Live 5-day hourly + current Open-Meteo AQ fetch (`pm2_5`, `pm10`, `no2`, `o3`, `co`, `dust`, `european_aqi`, `us_aqi`), 5s timeout, 1 retry, Zod response validation | Complete & Working | Home, Exposure, Routes, Alerts, Simulator, School Mode |
| `aqiMapper.ts` | Indian CPCB sub-index calculator across 5 pollutants, CPCB category mapping (`good`..`severe_plus`), CAQM GRAP stage (`stage_1`..`stage_4`) | Complete & Working | All modules requiring Indian CPCB AQI |
| `airQualityCache.ts` & `airQualityService.ts` | 15-min TTL spatial cache (`lat,lon` rounded 0.01°), stale fallback when upstream fails | Complete & Working | Shared AQ cache across all endpoints (PRD 10.5 compliant — zero per-user copies) |
| `riskEngine.ts` | Deterministic household vulnerability analysis (child, older adult, asthma/COPD/heart/pregnancy/allergies), safe outdoor window finder, baseline `Recommendation[]` & `RiskContext` | Complete & Working | Daily Plan, Predictive Alerts, Voice AI Copilot, School Mode guidance |
| `aiClient.ts` | Gemini REST API client (`GENAI_API_KEY`, server-side only, 15s timeout, structured JSON response) | Complete & Working | Plan personalization, Community notices, Voice AI Copilot |
| `promptTemplates.ts` | Structured system & user prompts constrained to `RiskContext` | Complete & Working | Extend carefully for Voice AI without duplicating safety rules |
| `planGenerator.ts` | Hybrid AI + deterministic fallback plan builder | Complete & Working | Daily Plan, Voice Copilot context |
| `aiResponse.ts` (`server/validation/`) | Zod schema + unsafe medical claim detector + fabricated AQI/PM2.5 number guard + AQI safety gate check | Complete & Working | Extend/reuse for Voice AI & Scenario explanations |
| `purifierSizing.ts` & `src/lib/purifierMath.ts` | US EPA 2/3 smoke CADR calculator, feet/metres conversion, ozone warning, ventilation window matching | Complete & Working | Indoor Air Coach, What-If Simulator (Scenario C) |
| `emissionCalculator.ts`, `lowEmissionEngine.ts` & `src/lib/emissionMath.ts` | Transport CO2e emissions & fuel estimates, idle estimator, AQI >= 201 gate preventing unsafe walking/cycling suggestions | Complete & Working | Low-Emission Choices, Smart Route Planner, What-If Simulator (Scenario B) |
| `communityAdvisory.ts` & `src/lib/communityTemplates.ts` | Privacy-safe WhatsApp/SMS notices for families, elderly, schools, outdoor workers; PII stripping & fallback | Complete & Working | Community Advisory, School Parent Advisory generator |

### Backend Routes & Middleware (`server/`)
- **Routes:** `GET /api/health`, `GET /api/air-quality`, `POST/GET/DELETE /api/profile`, `POST /api/plan`, `POST /api/indoor-advice`, `POST /api/emission-alternatives`, `POST /api/community-advisory`.
- **Middleware:** `security.ts` (CSP, HSTS, X-Frame-Options `DENY`, CORS allowlist), `rateLimiter.ts` (IP sliding/fixed bucket limiter), `sanitize.ts` (control chars & angle-bracket stripping), `errorHandler.ts` (safe client error messages + secret redaction via `redactSecrets`).
- **Environment (`server/validation/env.ts`):** Validates `OPENMETEO_BASE_URL`, `GENAI_API_KEY`, `GENAI_MODEL`, `PORT`, `DATABASE_URL`, `RATE_LIMIT_WINDOW_MS`, `RATE_LIMIT_MAX_REQUESTS`, `ALLOWED_ORIGIN`.

### Frontend Screens, Context & Components (`src/`)
- **Routes (`src/routes/`):** `Home.tsx` (`/`), `Onboarding.tsx` (`/onboarding`), `Profile.tsx` (`/profile`), `IndoorCoach.tsx` (`/indoor`), `Emissions.tsx` (`/emissions`), `Community.tsx` (`/community`), `Settings.tsx` (`/settings`).
- **UI Kit (`src/components/ui/`):** 15 Radix/custom primitives (`Accordion`, `Badge`, `Button`, `Card`, `EmptyState`, `ErrorState`, `Input`, `LoadingSkeleton`, `Modal`, `Select`, `Slider`, `Tabs`, `Toast`, `Toggle`, `Tooltip`). Note: Components rely heavily on dark theme semantic CSS variables (`--surface-base: #0b0f1e`, `--accent-teal: #2dd4bf`, `--text-on-teal: #051614`, etc.).
- **Domain Components:** `AirSafetyDial`, `HouseholdMemberCard`, `RiskTimeline`, `RecommendationCard`, `ImpactExplanation`, `PurifierSizer`, `CleanRoomGuide`, `VentilationAdvisor`, `IndoorSourceChecklist`, `LowEmissionChoices`, `ImpactCard`, `CommunityAdvisoryBuilder`, `AdvisoryPreview`, `ShareActions`.
- **Localization (`src/lib/i18n.ts`):** English (`en`) and Hindi (`hi`) dictionary + bilingual copy inside components.
- **State (`src/context/ProfileContext.tsx`):** Persists `HouseholdProfile` to `/api/profile` + `localStorage`, supports `loadSampleFamily()` and `deleteProfile()`.

---

## 4. Authentication, Database, Storage & Notification Audit (PRD Section 10.2)

1. **Existing Authentication:** None. All endpoints and screens are anonymous/open.
2. **Existing Database / Persistence:** Server uses `InMemoryProfileStore` (`Map<string, HouseholdProfile>`) in `server/store/profileStore.ts`; client mirrors profile + last AQI snapshot to `localStorage`. On server restart, in-memory profiles are lost unless synced or recreated from client/database.
3. **Current User Identity Handling:** Random generated profile ID (`prof_<8-hex>`). No `uid`, bearer token verification, or ownership enforcement across users.
4. **File Storage:** None implemented.
5. **Notification Architecture:** In-app `Toast` primitive only; no persistent alert centre, alert rules, deduplication store, or push notification worker.
6. **Firebase Initialization:** Not installed (`firebase` and `firebase-admin` are not in `package.json`) and no `src/lib/firebase.ts` or security rules exist.
7. **Compatibility Strategy for Firebase Integration:**
   - Keep `InMemoryProfileStore` / server-side repositories functional for local development, offline/unit testing, and unauthenticated demo resilience.
   - Add Firebase Modular SDK (`firebase/app`, `firebase/auth`, `firebase/firestore`, `firebase/messaging`) with singleton initialization using `VITE_FIREBASE_*` env vars targeting project `aarogyaair-8e41a`.
   - Implement server-side Firebase ID token verification middleware (`Authorization: Bearer <idToken>`) using Firebase Admin SDK (when configured via `FIREBASE_SERVICE_ACCOUNT_JSON` or ADC) or verified JWT claims / emulator-safe adapter, isolating user private routes (`/api/exposure/*`, `/api/alerts/*`, `/api/scenarios/*`, `/api/institutions/*`, `/api/profile/*` when authenticated) by `uid`.
   - Ensure no unsafe dual writes: make Firestore the persistent user/institution store when authenticated & configured, with clean repository abstraction and graceful local/memory fallback when Firebase credentials are absent in CI/offline mode.

---

## 5. Gaps Against AarogyaAir 2.1 PRD (`converted.md`)

| PRD Section | Requirement | Current State | Gap / Action Needed |
| --- | --- | --- | --- |
| **Sec 11** | Light environmental wellness palette & Inter/Manrope typography, full screen redesign | Dark navy `#0b0f1e` theme in `tokens.css`, `index.html`, `AppShell` | Replace tokens with PRD light palette (`#F7FAF8`, `#FFFFFF`, `#176B63`, `#124E49`, etc.), switch fonts to Inter/Manrope + Noto Sans Devanagari, upgrade AppShell + all existing screens while preserving component contracts & tests |
| **Sec 12** | Public Landing Page at `/` separate from `/app` | `/` goes directly to dashboard | Create responsive public landing page at `/`, move dashboard to `/app` (and `/app/*` subroutes), add `/login`, `/signup`, `/reset-password`, keep backward-compatible redirects/aliases so no deep links break |
| **Sec 10** | Firebase Auth, Firestore isolation, Security Rules, Storage rules, FCM | Missing | Install `firebase`, configure singleton `src/lib/firebase.ts`, build auth context + login/signup/reset/delete-account flows, Firestore collections, `firestore.rules`, `storage.rules`, server auth verification middleware, `.env.example` |
| **Sec 4** | Module 1: Personal Exposure Intelligence (`My Exposure`) | Missing | Build deterministic exposure calculation engine, Zod schemas, `/api/exposure/*` routes, activity logging CRUD, timeline, weekly insights, confidence/completeness indicators |
| **Sec 5** | Module 2: Pollution-Aware Smart Route Planner (`Smart Routes`) | Missing | Build routing provider adapter (OSRM / OpenRouteService adapter + clearly labeled deterministic fallback), `/api/routes/compare`, route-to-Open-Meteo AQ matching, list + interactive SVG/map comparison view |
| **Sec 6** | Module 3: Predictive Alert Intelligence (`Air Alerts`) | Missing | Build forecast threshold/trend evaluator, quiet hours & deduplication engine, `/api/alerts/*` routes, Alert Centre drawer/page, preference settings, FCM service worker scaffold |
| **Sec 7** | Module 4: What-If Environmental Simulator (`What-If Lab`) | Missing | Build deterministic scenario simulator reusing existing exposure/emission/purifier math, `/api/scenarios/*` routes, interactive sliders, comparison chart, save/reset |
| **Sec 8** | Module 5: Voice AI Copilot (`AarogyaAir Voice Assistant`) | Missing | Build Web Speech API STT + TTS interface (EN/HI) with typed fallback, `/api/voice/query` endpoint backed by `RiskContext` + `aiResponse` safety validation + deterministic fallback |
| **Sec 9** | Module 6: School Safety Mode (`School Safety Mode`) | Missing | Build institutional profiles, role-based access (`owner`, `admin`, `coordinator`, `member`), school AQ overview, assembly/sports guidance, parent notice generator (reusing `communityAdvisory`), `/api/institutions/*` routes |
| **Sec 16** | Comprehensive Unit, Integration, Auth, Security Rules & E2E Tests | 24 Vitest files + 1 Playwright spec covering v0.1 | Add tests for every new service, API route, auth guard, security rules validation, accessibility, responsiveness, and full E2E demo flow |

---

## 6. Key Constraints Observed
- Do **not** alter existing working math (CPCB AQI breakpoints, `buildRiskContext` thresholds, EPA 2/3 CADR formula, `emissionCalculator` factors, AQI >= 201 active-travel gate).
- Preserve all existing component exports and test-visible text semantics (`aria-label="Current air quality status"`, `Copy text`, `Download .txt`, `https://wa.me/?text=`, Hindi copy, etc.) during the Phase 1 light-theme redesign so existing regression tests remain green.
- Never hardcode Firebase API keys or Admin credentials; never fabricate street-level pollution or present estimated exposure as inhaled medical dose.
