# AarogyaAir 2.1 — Execution Plan

**Target Specification:** `converted.md` (AarogyaAir 2.1 Final PRD)  
**Audit Reference:** `docs/aarogyaair-2.1-audit.md`  
**Execution Mode:** Sequential, phase-by-phase with tests and regression checks at every phase.

---

## Phase Tracker

| Phase | Title | Status | Key Deliverables |
| --- | --- | --- | --- |
| **Phase 0** | Repository Audit & Planning | `[x] Completed` | `docs/aarogyaair-2.1-audit.md`, `docs/aarogyaair-2.1-execution-plan.md` |
| **Phase 1** | Foundation & Light Design System Redesign | `[x] Completed` | Light palette tokens, Inter/Manrope typography, updated UI primitives, redesigned AppShell & all 7 existing screens |
| **Phase 2** | Public Landing Page & Routing Split | `[x] Completed` | Public landing page at `/`, `/app` authenticated workspace routes, `/login`, `/signup`, SEO & social metadata |
| **Phase 3** | Firebase Integration (Auth, Firestore, Rules, FCM Ready) | `[x] Completed` | `src/lib/firebase.ts`, `AuthContext`, Login/Signup/Reset/Account Delete, Firestore persistence & user isolation, `firestore.rules`, `storage.rules`, server token verification, `.env.example` |
| **Phase 4** | Personal Exposure Intelligence (`My Exposure`) | `[x] Completed` | Exposure engine (`server/services/exposureEngine.ts`), `/api/exposure/*`, activity CRUD, timeline, weekly trends, confidence & limitations UI |
| **Phase 5** | Pollution-Aware Smart Route Planner (`Smart Routes`) | `[x] Completed` | Routing provider adapter (`server/services/routeAdapter.ts`), `/api/routes/compare`, AQ matching, map/list route comparison UI |
| **Phase 6** | Predictive Alert Intelligence (`Air Alerts`) | `[x] Completed` | Forecast alert evaluator (`server/services/alertEngine.ts`), deduplication & quiet hours, `/api/alerts/*`, Alert Centre & preference controls, FCM client setup |
| **Phase 7** | What-If Environmental Simulator (`What-If Lab`) | `[x] Completed` | Deterministic scenario calculator (`server/services/scenarioEngine.ts`), `/api/scenarios/*`, sliders, baseline-vs-alt charts, save/reset |
| **Phase 8** | Voice AI Copilot (`AarogyaAir Voice Assistant`) | `[x] Completed` | `/api/voice/query` using validated `RiskContext` + Gemini/deterministic fallback, Web Speech API STT/TTS (EN/HI), typed fallback, stop/retry controls |
| **Phase 9** | School Safety Mode (`School Safety Mode`) | `[x] Completed` | Institution & RBAC services (`server/services/institutionService.ts`), `/api/institutions/*`, school AQ overview, sports/assembly guidance, parent advisories, strict isolation |
| **Phase 10** | Testing, Hardening & Hackathon Readiness | `[x] Completed` | Full unit, integration, security-rule, accessibility & Playwright E2E tests, regression suite, updated docs (`README.md`, `docs/*`), final delivery checklist |

---

## Detailed Phase Breakdown & Guardrails

### Phase 1 — Foundation & Light Design System Redesign
1. Update `index.html`, `src/styles/tokens.css`, `src/styles/globals.css`, and `tailwind.config.ts` to the PRD Section 11.3 light wellness palette:
   - Canvas `#F7FAF8`, Surface `#FFFFFF`, Soft mint `#EAF4EF`, Soft sky `#EAF3F8`, Forest teal `#176B63`, Deep evergreen `#124E49`, Sage `#A8C7B5`, Fresh mint `#D4E9DE`, Warm coral `#E58A62`, Soft amber `#E8B95D`, Main text `#24343A`, Secondary `#63757A`, Border `#DCE7E2`, Success `#287A58`, Error `#B94A48`.
   - Load **Inter** & **Manrope** alongside **Noto Sans Devanagari**.
2. Upgrade all 15 UI primitives (`src/components/ui/*`) and layout shell (`AppShell.tsx`) for crisp, calm light surfaces, WCAG 2.2 AA contrast (>= 4.5:1 text, >= 3:1 UI), accessible mobile drawer/bottom nav, and clean compact desktop sidebar.
3. Redesign all existing screens (`Home.tsx`, `Onboarding.tsx`, `Profile.tsx`, `IndoorCoach.tsx`, `Emissions.tsx`, `Community.tsx`, `Settings.tsx`) and domain components (`AirSafetyDial`, `RiskTimeline`, `RecommendationCard`, `ImpactExplanation`, `HouseholdMemberCard`, `CleanRoomGuide`, `PurifierSizer`, `VentilationAdvisor`, `IndoorSourceChecklist`, `LowEmissionChoices`, `ImpactCard`, `CommunityAdvisoryBuilder`, `AdvisoryPreview`, `ShareActions`) while keeping 100% of existing API calls, localization, and test contracts intact.
4. Run `npm run quality` and verify zero regressions.

### Phase 2 — Public Landing Page & Routing Architecture
1. Separate public landing page (`/`) from app workspace (`/app`, `/app/onboarding`, `/app/profile`, `/app/indoor`, `/app/emissions`, `/app/community`, `/app/settings`). Preserve clean navigation/compatibility for existing deep links.
2. Build public landing sections (PRD 12.3): sticky navigation header, hero (*"Breathe Smarter. Live Better."*), trust strip (Open-Meteo, CPCB reference, WHO, US EPA — no government endorsement claims), 4-step How It Works, Feature showcase (accurately distinguishing implemented vs upcoming modules or updating cleanly as modules land), Product Preview, Audience cards, Trust & Transparency, interactive FAQ Accordion, Final CTA, Footer with medical disclaimer & source links.
3. Add `/login`, `/signup`, and `/reset-password` shells ready for Firebase Auth wiring in Phase 3.
4. Configure SEO & OpenGraph meta tags in `index.html`.

### Phase 3 — Firebase Integration
1. Install `firebase` (modular SDK) cleanly (`BypassSandbox: true` only if network install needed on npm, or check npm behavior). Add `firebase-admin` on server if needed or verify Firebase ID tokens cleanly using `jose` / Google public JWKS certificates + optional `firebase-admin` service account so server verification has minimal bundle overhead and works cleanly with zero leaked admin keys.
2. Create singleton `src/lib/firebase.ts` reading `VITE_FIREBASE_*` env vars with clean offline/unconfigured detection.
3. Implement `src/context/AuthContext.tsx` with email/password signup, login, logout, password reset, account deletion (with re-authentication), persistent auth state, and optional Google sign-in gated by configuration.
4. Build protected route guard (`ProtectedRoute.tsx`) allowing explicit "Continue in Demo Mode" fallback only when clearly labeled, while protecting real user accounts.
5. Update `server/middleware/auth.ts` to verify Firebase ID tokens (`Authorization: Bearer <token>`) and enforce user/institution isolation server-side.
6. Implement Firestore client/server helpers and author `firestore.rules` & `storage.rules` enforcing deny-by-default, user `uid` isolation, institution membership/role verification, no client privilege escalation, file-type/size limits, and delete policies.
7. Update `.env.example` and document Firebase Console setup (`docs/firebase-setup.md`).

### Phase 4 — Personal Exposure Intelligence (`My Exposure`)
1. Implement deterministic `server/services/exposureEngine.ts` (`Exposure Index = Σ (Pollution Indicator × Exposure Duration × Activity Weight)`), activity weights (`walking`, `cycling`, `commuting`, `outdoor_exercise`, `school_travel`, `outdoor_work`, `indoor`), missing-data handling (`unknown`, never `0`), confidence & completeness calculation, and weekly insight aggregation.
2. Add routes `POST /api/exposure/activity`, `PATCH/DELETE /api/exposure/activity/:id`, `GET /api/exposure/summary`, `GET /api/exposure/history` isolated by user identity.
3. Build `src/routes/Exposure.tsx` and modular components (`ActivityLogForm`, `ExposureTimeline`, `WeeklyInsightsCard`, `ExposureMethodologyCard`) with clear non-medical estimation disclaimers.

### Phase 5 — Pollution-Aware Smart Route Planner (`Smart Routes`)
1. Create `server/services/routeAdapter.ts` defining a clean `RoutingProvider` interface + OpenStreetMap/OSRM public routing adapter + labeled deterministic geographic fallback when upstream routing is unavailable.
2. Match route coordinates/waypoints to Open-Meteo AQ data cleanly (clearly labeling regional coverage when street-level sensors are absent — zero fabricated street-level pollution!).
3. Add `POST /api/routes/compare` with Zod validation, freshness, confidence, distance, duration, emission & exposure estimates across `walking`, `cycling`, `driving`, `public_transport`.
4. Build `src/routes/SmartRoutes.tsx` with route comparison table/cards, interactive SVG route comparison geometry view + list view, and AQI safety warnings.

### Phase 6 — Predictive Alert Intelligence (`Air Alerts`)
1. Implement `server/services/alertEngine.ts`: evaluate Open-Meteo 5-day hourly forecast for deteriorating trends, upcoming Poor/Severe spikes, cleaner outdoor windows, sharp forecast swings, and household sensitivity reminders.
2. Support configurable preferences (AQI threshold, morning brief, evening summary, forecast alerts, quiet hours, language, channels) + event-key deduplication & cooldown windows.
3. Add `GET /api/alerts`, `POST /api/alerts/preferences`, `PATCH /api/alerts/:id/read`, `POST /api/alerts/evaluate`.
4. Build `src/routes/Alerts.tsx` (Alert Centre + Preferences) and header notification bell indicator + Firebase Cloud Messaging (`public/firebase-messaging-sw.js` + permission & token management scaffold).

### Phase 7 — What-If Environmental Simulator (`What-If Lab`)
1. Implement `server/services/scenarioEngine.ts` reusing `exposureEngine`, `lowEmissionEngine`, and `purifierSizing` for Scenarios A (Outdoor Timing), B (Transport Shift), C (Indoor Decisions), and D (Daily Routine Comparison).
2. Add `POST /api/scenarios/simulate`, `GET /api/scenarios`, `POST /api/scenarios`, `DELETE /api/scenarios/:id` with optional GenAI explanation validated against scenario numbers (zero fabricated benefits).
3. Build `src/routes/Simulator.tsx` with interactive sliders, scenario selector, baseline vs alternative SVG bar/comparison charts, clear separation of Calculated vs Estimated vs Assumptions vs Unavailable, save & reset controls.

### Phase 8 — Voice AI Copilot (`AarogyaAir Voice Assistant`)
1. Implement `server/services/voiceAssistant.ts` & `POST /api/voice/query` receiving validated `RiskContext` (and optional exposure/route summary), calling Gemini with strict Zod/number/medical guards + bilingual EN/HI deterministic intent fallback.
2. Build `src/routes/VoiceAssistant.tsx` (plus quick-access trigger) supporting Web Speech API `SpeechRecognition` + `speechSynthesis`, language toggle (`en-IN` / `hi-IN`), Stop Speaking, Retry, microphone permission denial fallback, and typed chat history.

### Phase 9 — School Safety Mode (`School Safety Mode`)
1. Implement `server/services/institutionService.ts` supporting institutional profiles, role hierarchy (`owner`, `admin`, `coordinator`, `member`), role-based access enforcement, activity guidance (sports/assembly/recess/ventilation mapped to CPCB/CAQM/RiskEngine), and parent notices (reusing `communityAdvisory`).
2. Add `POST /api/institutions`, `GET /api/institutions/:id`, `POST /api/institutions/:id/members`, `POST /api/institutions/:id/advisories`, enforcing strict institution-level & household-privacy isolation.
3. Build `src/routes/SchoolMode.tsx` with institution switcher/creation, AQ status banner, assembly/sports guidance panel, parent advisory builder & history, and role management panel.

### Phase 10 — Testing, Security Hardening & Final Delivery
1. Write/update comprehensive unit tests, integration tests, Firebase security rule tests, responsive/accessibility checks, and Playwright E2E tests covering all 16 user journeys from PRD 16.3.
2. Run `npm run quality` and `npm run test:e2e`, verifying zero errors, zero console errors, bundle size < 10 MB repo limit, and zero leaked secrets.
3. Update `README.md`, `PRD.md`, `docs/architecture.md`, `docs/ai-safety.md`, `docs/accessibility.md`, `docs/testing.md`, `docs/ui-design-system.md`, `docs/data-contracts.md`, and `docs/firebase-setup.md` so all documentation matches the final implementation.
