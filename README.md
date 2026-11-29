# AarogyaAir — Your Family’s Winter Smog Copilot

[![CI](https://github.com/adityarajgupta154/AarogyaAir/actions/workflows/ci.yml/badge.svg)](.github/workflows/ci.yml)

> **One-Line Pitch:** A safety-first, hybrid-AI environmental intelligence copilot translating live pollutant measurements, hourly forecasts, and household/school context into calm, explainable daily protection plans in English and हिन्दी.

> [!IMPORTANT]
> **Medical Disclaimer:** AarogyaAir provides general environmental precautionary guidance aligned with published CPCB, CAQM, WHO, and US EPA references. It does **not** provide medical diagnoses, prescriptions, or treatment advice, and estimated exposure indices do not measure clinical inhaled dose. Consult a clinician for any symptoms.

---

## 1. Problem Statement & Solution Pitch

Severe winter air pollution across Indian cities forces families, students, outdoor workers, and schools to interpret fragmented AQI numbers with little practical guidance on *when* to commute safely, *how* to configure indoor clean-air rooms, or *what precautions* matter most for children, older adults, and respiratory-sensitive members.

**AarogyaAir 2.1** bridges raw telemetry and everyday action. A deterministic rules engine first computes Indian CPCB National AQI sub-indices, CAQM GRAP stages, clean outdoor windows, US EPA two-thirds CADR purifier sizing, relative exposure routine indicators, and predictive alerts. An optional constrained Gemini GenAI layer then personalizes action wording strictly within allowlisted actions and validated `RiskContext` numeric bounds—falling back automatically to deterministic safety rules on any network or validation failure.

### Chosen Vertical & Golden Persona (`Delhi · 6:30 AM · PM2.5 182 µg/m³`)

- **Vertical:** Consumer Environmental Health Resilience & School/Community Air Coordination.
- **Golden Persona:** A Dwarka, New Delhi household checking air quality at **6:30 AM** before school departure (`PM2.5 = 182 µg/m³`, CPCB **Very Poor** / GRAP Stage II) for a primary-school **child with mild asthma**, with a bedroom HEPA purifier and N95 masks available, and public transit access instead of a personal car.
  - AarogyaAir immediately surfaces a rescue-medication readiness reminder, flags walking/cycling as unadvisable (`AQI >= 201`), sizes bedroom HEPA purification using the EPA two-thirds rule, and identifies the afternoon cleaner window (`~85 AQI`) before school/recess planning.

---

## 2. Walkthrough Screenshots (Compressed WebP)

| Public Landing Page (`/` — Desktop) | Delhi 6:30 AM Family Dashboard (`/app`) |
| :---: | :---: |
| ![AarogyaAir Public Landing Hero](docs/screenshots/landing-hero.webp) | ![Delhi 6:30 AM Asthma-Sensitive Family Plan](docs/screenshots/delhi-dashboard.webp) |
| **Personal Exposure Tracker (`/app/exposure`)** | **Mobile 390px Responsive Workspace** |
| ![Personal Exposure Timeline and Weekly Chart](docs/screenshots/exposure-tracker.webp) | ![Mobile 390px Responsive Dashboard](docs/screenshots/mobile-dashboard.webp) |

---

## 3. Traceability Matrix (Requirements -> Code -> Tests -> Evidence)

| Module / Requirement | Implementation File(s) | Automated Verification | Screenshot / Doc |
| --- | --- | --- | --- |
| **Live AQ, CPCB AQI & GRAP Mapping** | [`server/services/openMeteo.ts`](server/services/openMeteo.ts), [`aqiMapper.ts`](server/services/aqiMapper.ts), [`airQualityService.ts`](server/services/airQualityService.ts) | `tests/unit/aqiMapper.test.ts`, `tests/unit/openMeteo.test.ts`, `tests/unit/efficiencyCaching.test.ts` | [Calculations](docs/calculations.md) |
| **Household Profile, Consent & Account Purge** | [`server/routes/profile.ts`](server/routes/profile.ts), [`src/routes/Profile.tsx`](src/routes/Profile.tsx), [`src/context/AuthContext.tsx`](src/context/AuthContext.tsx) | `tests/integration/profileRoute.test.ts`, `authIsolation.test.ts`, `accountPurge.test.ts` | [`docs/threat-model.md`](docs/threat-model.md) |
| **Hybrid AI Daily Protection Plan & Guardrails** | [`server/services/riskEngine.ts`](server/services/riskEngine.ts), [`planGenerator.ts`](server/services/planGenerator.ts), [`aiResponse.ts`](server/validation/aiResponse.ts) | `tests/unit/goldenJourneys.test.ts`, `planGenerator.test.ts`, `aiResponseValidation.test.ts` | [Dashboard](docs/screenshots/delhi-dashboard.webp) |
| **Indoor Air Coach (EPA 2/3 CADR)** | [`src/lib/purifierMath.ts`](src/lib/purifierMath.ts), [`src/components/indoor/PurifierSizer.tsx`](src/components/indoor/PurifierSizer.tsx) | `tests/unit/purifierSizing.test.ts`, `indoorComponents.test.ts`, `indoorAdviceRoute.test.ts` | [Calculations](docs/calculations.md) |
| **Low-Emission Travel & AQI>=201 Safety Gate** | [`src/lib/emissionMath.ts`](src/lib/emissionMath.ts), [`src/components/emissions/LowEmissionChoices.tsx`](src/components/emissions/LowEmissionChoices.tsx) | `tests/unit/emissionCalculator.test.ts`, `lowEmissionEngine.test.ts`, `emissionRoute.test.ts` | — |
| **Community Advisory Generator** | [`server/services/communityAdvisory.ts`](server/services/communityAdvisory.ts), [`src/components/community/`](src/components/community/CommunityAdvisoryBuilder.tsx) | `tests/unit/communityAdvisory.test.ts`, `tests/integration/communityAdvisoryRoute.test.ts` | — |
| **Personal Exposure Intelligence (`/app/exposure`)** | [`server/services/exposureEngine.ts`](server/services/exposureEngine.ts), [`src/features/exposure/`](src/features/exposure/useExposureTracker.ts) | `tests/unit/exposureEngine.test.ts`, `tests/integration/exposureRoute.test.ts` | [Exposure](docs/screenshots/exposure-tracker.webp) |
| **Smart Route Planner (`/app/routes`)** | [`server/services/routePlanner.ts`](server/services/routePlanner.ts), [`src/features/routes/`](src/features/routes/RouteGeometryMap.tsx) | `tests/unit/routePlanner.test.ts`, `tests/integration/routesCompareRoute.test.ts` | — |
| **Predictive Air Alerts (`/app/alerts`)** | [`server/services/alertEngine.ts`](server/services/alertEngine.ts), [`src/features/alerts/`](src/features/alerts/useAlertsCentre.ts) | `tests/unit/alertEngine.test.ts`, `tests/integration/alertsRoute.test.ts` | — |
| **What-If Simulator (`/app/simulator`)** | [`server/services/scenarioEngine.ts`](server/services/scenarioEngine.ts), [`src/features/simulator/`](src/features/simulator/useWhatIfSimulator.ts) | `tests/unit/scenarioEngine.test.ts`, `tests/integration/scenariosRoute.test.ts` | — |
| **Voice AI Copilot (`/app/voice`)** | [`server/services/voiceAssistant.ts`](server/services/voiceAssistant.ts), [`src/features/voice/`](src/features/voice/useVoiceCopilot.ts) | `tests/unit/voiceAssistant.test.ts`, `tests/integration/voiceRoute.test.ts` | — |
| **School Safety Mode & RBAC (`/app/school`)** | [`server/services/institutionService.ts`](server/services/institutionService.ts), [`src/features/school/`](src/features/school/useSchoolMode.ts) | `tests/unit/institutionService.test.ts`, `tests/integration/institutionsRoute.test.ts` | — |
| **Accessibility (WCAG 2.2 AA)** | [`src/styles/tokens.css`](src/styles/tokens.css), [`src/hooks/useRouteMetadata.ts`](src/hooks/useRouteMetadata.ts) | `npm run check:contrast`, `tests/e2e/accessibility.spec.ts` (`@axe-core/playwright`) | [`docs/accessibility.md`](docs/accessibility.md) |

---

## 4. System Architecture & AI Safety Guardrails

```mermaid
flowchart LR
  User["Household / School User"] --> Client["React 19 + Vite 7 Light UI"]
  Client -->|"HTTPS + Firebase Bearer Token"| SecMW["Express 5 Security Pipeline (Helmet, CORS, Sanitize, RateLimit, 15s Timeout)"]
  SecMW -->|"In-Flight Coalesced"| OpenMeteo["Open-Meteo Air Quality & Geocoding"]
  SecMW --> Risk["Deterministic Risk & Domain Engines"]
  Risk -->|"Sanitized RiskContext (No PII) + 15m Plan Cache"| AI["Gemini Client / Mock Provider"]
  AI -->|"Zod + Allowlist + Numeric Check"| Resp["Verified Response or Automatic Deterministic Fallback"]
```

- **How GenAI Stays Grounded (`docs/ai-safety.md`):**
  1. Personal names, emails, street addresses, and raw clinical files are never collected or serialized into AI prompts.
  2. `validateAIResponse()` rejects unknown `actionId` strings outside the curated allowlist, strips/rejects diagnostic or dosage claims, rejects contradictions (e.g., advising outdoor jogging at `AQI >= 201`), and verifies that any cited AQI or PM2.5 numbers match `RiskContext` tolerances.
  3. On LLM timeout, quota failure, malformed JSON, or `LLM_PROVIDER=mock`, users receive the validated deterministic safety plan seamlessly.

---

## 5. Quickstart & Local Setup (Zero-External-Key Offline Mode)

```bash
npm install
cp .env.example .env
# Optional: run offline/mock providers cleanly with zero API keys:
AUTH_PROVIDER=mock LLM_PROVIDER=mock npm run dev
```

- **Public Landing Page:** `http://localhost:5173/`
- **App Workspace:** `http://localhost:5173/app`
- **Backend Health Check:** `http://localhost:3001/api/health`

### Key Environment Variables (`.env.example`)

| Variable | Default / Example | Purpose |
| --- | --- | --- |
| `OPENMETEO_BASE_URL` | `https://air-quality-api.open-meteo.com/v1/air-quality` | Telemetry & 5-day hourly AQ endpoint |
| `GENAI_API_KEY` | `""` (empty) | Optional server-side Gemini REST key (never exposed to browser) |
| `LLM_PROVIDER` | `gemini` \| `mock` | `mock` enforces offline deterministic plans with zero Gemini traffic |
| `AUTH_PROVIDER` | `firebase` \| `mock` | `mock` accepts `Bearer mock_*` test tokens alongside `ALLOW_GUEST_DEMO` |
| `ALLOW_GUEST_DEMO` | `true` \| `false` | `false` enforces `401` on unauthenticated protected routes |
| `RATE_LIMIT_WINDOW_MS` / `MAX` | `60000` / `30` | Per-IP burst protection (`429` + `Retry-After`) |
| `VITE_FIREBASE_*` | Firebase web config | Public Firebase Web SDK config in client (`src/lib/firebase.ts`) |

---

## 6. Verified Evidence & Quality Measurements (Run `2026-11-30`)

Every claim below was directly executed against commit state on `2026-11-30` via `npm run preflight` and `npm run test:e2e`:

| Gate / Measurement | Command | Measured Result (`2026-11-30`) |
| --- | --- | --- |
| **Strict TypeScript** | `npm run typecheck` | **Passed** (`0` errors; `strict`, `noImplicitReturns`, `noUncheckedIndexedAccess`, `useUnknownInCatchVariables`) |
| **Strict ESLint** | `npm run lint` | **Passed** (`0` errors, `0` warnings, `0` `eslint-disable`, `0` `@ts-ignore`) |
| **Prettier Format & Unused Deps** | `npm run format:check`, `npm run check:deps` | **Passed** (`20/20` prod deps actively referenced) |
| **Vitest Unit & Integration** | `npm run test:coverage` | **43 suites passed, 103 tests passed** (plus `1` Firestore emulator file CI-only when Java is absent locally) |
| **V8 Coverage (`server/` + `src/lib/`)** | `npm run test:coverage` | **Statements 89.35%** (>=85), **Branches 75.14%** (>=75), **Functions 92.98%** (>=85), **Lines 91.15%** (>=87) |
| **WCAG 2.2 AA Contrast Tokens** | `npm run check:contrast` | **31/31 semantic pairs passed** (`4.66:1` – `12.90:1` text; `>= 6.02:1` focus rings) |
| **Playwright E2E + `@axe-core/playwright`** | `npm run test:e2e` | **7/7 Chromium specs passed (`53.2s`)** — 0 serious/critical axe violations across 15 routes, `390px` mobile pass |
| **Bundle & Image Budgets** | `npm run check:bundle` | Initial JS `103.3 KB` gzip (`<= 180 KB`), max lazy chunk `117.1 KB` (`<= 120 KB`), hero WebP `66.3 KB` (`<= 150 KB`) |
| **Secret Leak & Repo Size Scan** | `npm run check:secrets`, `npm run check:repo-size` | **0** secret leaks in `src/` & `dist/`; source tree `1.95 MB`, tracked files `0.89 MB` (`136` files, `< 10 MB`, single `main` branch) |

---

## 7. Data Sources & Authoritative References

- **Air Quality & Geocoding:** [Open-Meteo Air Quality API](https://open-meteo.com/en/docs/air-quality-api) (independent client usage; no API key required).
- **Indian AQI & GRAP Stages:** [CPCB National AQI Bulletin](https://cpcb.nic.in/AQI_Bulletin.html) and [CAQM GRAP Framework](https://caqm.nic.in) (breakpoints implemented deterministically in `server/services/aqiMapper.ts`).
- **Health Thresholds & Indoor Filtration:** [WHO Global Air Quality Guidelines 2021](https://www.who.int/publications/i/item/9789240034228) (`15 µg/m³` 24h PM2.5 reference) and [US EPA Guide to Air Cleaners in the Home](https://www.epa.gov/indoor-air-quality-iaq/guide-air-cleaners-home).

*Note:* AarogyaAir is an independent hackathon project and is not affiliated with or endorsed by CPCB, CAQM, WHO, US EPA, or Open-Meteo.

---

## 8. Honest Assumptions & Limitations

1. **Regional Gridded Estimates vs. Hyperlocal Monitors:** Open-Meteo provides regional modelled grid telemetry; Smart Routes averages origin/destination regional AQ or labels data `Unavailable` rather than fabricating street-level traffic sensors.
2. **Ephemeral Server State Without External DB:** Backend stores (`profileStore`, `exposureStore`, `alertStore`, `scenarioStore`, `institutionStore`) currently use in-memory `Map` storage behind Express when `DATABASE_URL=memory` (client Firebase Auth + Firestore user-document sync run alongside when configured).
3. **Local Java Prerequisite for Firestore Rules Emulator:** `tests/rules/firestoreRules.test.ts` requires Java (`openjdk` 17+) to run `firebase emulators:exec`. Because Java is not installed on the local development machine, those `2` rules tests are skipped locally without `FIRESTORE_EMULATOR_HOST` and executed in [GitHub Actions CI](.github/workflows/ci.yml).
4. **Upstream Dependency Advisories:** `npm audit --omit=dev` currently reports `4` high-severity transitive advisories in `@grpc/grpc-js <= 1.13.5` bundled under `firebase@13.4.0/@firebase/firestore` for Node fallback (browser runtime uses HTTPS/WebChannel).
5. **Lighthouse Mobile CLI Scores:** Automated performance checks on this machine measure Playwright Chromium E2E responsiveness and Vite bundle/image budgets (`103.3 KB` init JS gzip, `66.3 KB` hero WebP) cleanly; standalone Lighthouse CLI mobile scores were not run in this environment and are therefore not claimed.

---

## 9. Future Roadmap

- Optional server-side Firestore Admin SDK adapter for persistent multi-device exposure logs and alerts across restarts.
- Live CPCB CAAQMS station overlay alongside Open-Meteo regional baselines where public telemetry feeds permit.
- Automated Lighthouse CI thresholds in GitHub Actions pull requests.

## License

Released under the [MIT License](LICENSE).
