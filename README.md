# AarogyaAir — Your Family’s Winter Smog Copilot

> **One-Line Pitch:** A safety-first, GenAI-assisted copilot that translates live air-quality data into personalized daily protection plans, indoor purifier sizing, AQI-safe low-emission routines, and WhatsApp-ready community advisories for Indian families.

> [!IMPORTANT]
> **Medical Disclaimer:** AarogyaAir provides general precautionary air-quality guidance grounded in published CPCB, CAQM, WHO, and US EPA standards. It is **not** medical advice, diagnosis, or treatment. If a household member experiences breathing difficulty, chest pain, or worsening symptoms, consult a qualified clinician or emergency services immediately.

---

## 1. Chosen Vertical & Persona

- **Vertical:** Urban family health protection & local emission awareness during severe winter smog in North Indian cities (Delhi-NCR, Noida, Gurugram, Lucknow, Patna) and other Indian cities.
- **Primary Persona — Meera, 36 (Dwarka, New Delhi):** Mother of two (one child with mild asthma) living with her 68-year-old father-in-law who has early-stage COPD. She checks AQI every winter morning at 6:30 AM and needs clear answers on school commutes, safe windows for walks or ventilation, whether her room purifier is strong enough, and what to share in her housing society's WhatsApp group.
- **Secondary Personas:**
  - **Ravi, 28 (Outdoor/delivery worker):** High outdoor exposure on a two-wheeler needing mask precautions and staggered rest breaks.
  - **Sunita, 52 (RWA / school coordinator):** Needs concise, privacy-safe, non-alarmist English/Hindi WhatsApp & SMS advisories.

---

## 2. Problem Statement

Existing AQI apps show a single city number and a color bar—they leave families guessing on daily decisions:

| Question Families Ask | Existing AQI Apps | AarogyaAir |
|---|---|---|
| *"Should my asthmatic child walk to school at 8 AM?"* | City-wide average number | Household-adjusted time windows & covered commute advice |
| *"Is my HEPA purifier enough for a 12 × 10 ft bedroom?"* | Nothing | Exact **US EPA ⅔ CADR** sizing (`80 CFM` required) + low-cost fallbacks |
| *"When can I open windows for fresh air?"* | Generic "Poor air" alert | Next cleaner forecast window computed against sensitivity thresholds |
| *"Should I cycle 3 km when AQI is 285?"* | Generic eco tips | Suppresses unsafe outdoor cycling/walking; suggests covered transit + CO₂e savings |
| *"Why are you recommending this?"* | Black-box banner | Expandable *"Why this recommendation?"* with data triggers, limits & sources |

---

## 3. Key Features

- **CPCB AQI & Air Safety Dial:** Fetches live + 5-day hourly Open-Meteo data (`pm2_5`, `pm10`, `nitrogen_dioxide`, `ozone`, `carbon_monoxide`, `dust`, `european_aqi`, `us_aqi`), maps raw concentrations using India's CPCB National AQI breakpoints + Delhi-NCR GRAP stages (Stages I–IV), and compares PM₂.₅ against the WHO 24-hour guideline (`15 µg/m³`).
- **Hybrid GenAI Daily Protection Plan (`/api/plan`):** Computes a deterministic `RiskContext` first, then optionally personalizes titles, sequencing, tone, and Hindi/English phrasing via Google Gemini strictly within an allowlisted 18-action library. Automatically falls back to deterministic rules if AI is unconfigured, times out, or fails validation.
- **Indoor Air Quality Coach (`/indoor`):** Room-dimension calculator (feet or metres) applying the US EPA two-thirds CADR rule (`area sq ft × 2/3`), classifying user purifiers as `Underpowered`, `Adequate`, or `Well sized`, plus low-cost alternatives (wet-mopping, gap sealing), forecast-aware ventilation windows, and ozone-generator warnings.
- **Low-Emission Routine Engine (`/emissions`):** Evaluates 8 transport modes (`walking`, `cycling`, `public_transport`, `carpool`, `ev`, `two_wheeler`, `diesel_car`, `petrol_car`), suppresses outdoor cycling/walking when AQI > 200, estimates CO₂e & fuel savings with transparent factors, calculates idling avoidance, and encourages trip batching and avoiding waste burning.
- **Community Advisory Generator (`/community`):** Generates bilingual WhatsApp/SMS notices tailored to `families`, `elderly`, `schools`, or `outdoor_workers` with automatic PII/phone/address scrubbing, Copy to Clipboard, `wa.me` share link, and `.txt` export.
- **Bilingual UI (English & हिन्दी):** Instant client-side EN/HI toggle using readable numerals and Noto Sans Devanagari typography.

---

## 4. Screenshots

### Home — Air Safety Dial, "What should I do now?", and Daily Plan
![AarogyaAir Home Daily Protection Plan](docs/screenshots/01-home-plan.png)

### Onboarding & Indoor Air Quality Coach (EPA Two-Thirds CADR)
| Location Setup & Demo Loader | Indoor Air Coach & Clean Room Guide |
|---|---|
| ![Onboarding Location Setup](docs/screenshots/02-onboarding.png) | ![Indoor Air Quality Coach](docs/screenshots/03-indoor-coach.png) |

### Low-Emission Daily Choices & Community Advisory Generator
| AQI-Gated Transport Shifts & CO₂e Impact | Privacy-Safe WhatsApp/SMS Advisory Builder |
|---|---|
| ![Low Emission Choices](docs/screenshots/04-low-emission.png) | ![Community Advisory Generator](docs/screenshots/05-community-advisory.png) |

---

## 5. Live Demo Link

- **Deployment status:** **Local-first ready** (no public hosted URL is published yet — run the full client + backend locally in two commands under [Local Setup Instructions](#13-local-setup-instructions)).

---

## 6. Approach, Logic & How It Works

AarogyaAir separates **factual risk computation** (deterministic TypeScript + unit-tested domain formulas) from **linguistic personalization** (constrained GenAI):

1. **Data Normalization & CPCB Mapping (`server/services/openMeteo.ts`, `aqiMapper.ts`):**
   - Queries Open-Meteo `current` and 5-day `hourly` forecasts with a 5s timeout + 1 retry, cached for 15 minutes keyed by rounded coordinates (`aq:lat.toFixed(2),lon.toFixed(2)`).
   - Converts CO from `µg/m³` to `mg/m³` (`÷ 1000`) and computes linear sub-indices across `pm25`, `pm10`, `no2`, `o3`, and `co` using published CPCB breakpoints; takes the worst pollutant as overall AQI and assigns `good` (`0–50`), `satisfactory` (`51–100`), `moderate` (`101–200`), `poor` (`201–300` · GRAP I), `very_poor` (`301–400` · GRAP II), `severe` (`401–450` · GRAP III), or `severe_plus` (`>450` · GRAP IV).
2. **Adaptive Household Risk Engine (`server/services/riskEngine.ts`):**
   - Inspects non-identifying member brackets (`child`, `adult`, `older_adult`), sensitivities (`asthma`, `copd`, `heart_condition`, `pregnancy`, `allergies`, `none`), outdoor exposure (`low`, `medium`, `high`), school/work departure timing, and owned resources (`hepaPurifier`, `n95Masks`, `car`, `publicTransportAccess`).
   - Tightens the clean-window AQI threshold from `150` to `100` and escalates high-pollution threshold from `301` to `201` whenever any household member is a child, older adult, pregnant, high-exposure, or has respiratory/cardiac sensitivity.
   - Outputs `RiskContext` with `nextSafeWindow`, `highPollutionWindows`, and complete `baselineRecommendations`.
3. **Indoor & Low-Emission Engines (`src/lib/purifierMath.ts`, `emissionMath.ts`):**
   - **Purifier Sizing:** Converts `metres` to `sq ft` (`× 10.764`), sets `recommendedCADR = Math.round(areaSqFt × 2/3)`, and classifies purifier adequacy (`< recommended` → `underpowered`, `≥ 1.5× recommended` → `well_sized`, otherwise `adequate`).
   - **Emission Alternatives:** Compares trip mode factors (IPCC & published metro/grid estimates), suppresses active outdoor shifts (`walking`, `cycling`) whenever `currentAqi > 200`, and transparently lists every calculation assumption.
4. **Offline & Error Resilience:**
   - If Open-Meteo times out or returns 5xx, `GET /api/air-quality` serves stale cached data (`isStale: true`) with `cachedAt`; client `useAirQuality` also caches the last snapshot in `localStorage` (`aarogyaair_last_aqi_v1`) and surfaces a calm offline banner with manual retry.
   - If Gemini is unconfigured or fails, `planGenerator` and `communityAdvisory` return the validated deterministic baseline in `< 10 ms`.

---

## 7. AI Architecture & Safety Guardrails

The LLM is strictly a **constrained personalization layer**, never the source of truth (see full specification in [docs/ai-safety.md](docs/ai-safety.md)):

| Guardrail Layer | Implementation (`server/services/promptTemplates.ts`, `aiClient.ts`, `validation/aiResponse.ts`) |
|---|---|
| **1. PII Stripping** | Sends area label (`"Dwarka, New Delhi"`), age bracket, sensitivity enum, resources, and normalized AQI only — never coordinates, names, addresses, or phone numbers. |
| **2. Fixed Prompt + JSON Mode** | System prompt forbids medical diagnosis/dosages, forbids inventing numbers, and calls Gemini REST API (`responseMimeType: 'application/json'`, 15s timeout). |
| **3. Allowlisted Action Enum** | Zod `z.enum(ACTION_IDS)` permits only 18 pre-reviewed safe action IDs (e.g., `delay_outdoor_activity`, `run_purifier`, `keep_rescue_medication_accessible`). |
| **4. Semantic Validation** | Rejects responses containing diagnostic/prescriptive keywords (`diagnose`, `prescribe`, `mg`, `cure`), absolute guarantees (`100% safe`, `eliminates all`), unsafe DIY (`rewire`), fabricated AQI/PM₂.₅ numbers absent from `RiskContext`, or contradictions (`choose_walking_or_cycling` when `AQI >= 201`, or `run_purifier` without `hepaPurifier`). |
| **5. Deterministic Fallback** | Any network error, malformed JSON, schema failure, or semantic failure transparently returns the deterministic `RiskContext` baseline (`source: 'deterministic'`). |

---

## 8. Data Sources & Assumptions

### Authoritative Sources
- **Air Quality & Geocoding Data:** [Open-Meteo Air Quality API](https://open-meteo.com/en/docs/air-quality-api) & Open-Meteo Geocoding API (no API key required).
- **AQI Categorization & GRAP:** [CPCB National Air Quality Index Bulletin](https://cpcb.nic.in/AQI_Bulletin.html) and [CAQM GRAP Stages](https://caqm.nic.in).
- **Health Exposure Benchmarks:** [WHO Global Air Quality Guidelines 2021](https://www.who.int/publications/i/item/9789240034228) (PM₂.₅ 24h guideline: `15 µg/m³`).
- **Indoor Filtration Guidance:** [US EPA Guide to Air Cleaners in the Home](https://www.epa.gov/indoor-air-quality-iaq/guide-air-cleaners-home) (two-thirds tobacco-smoke CADR rule & ozone-generator warning).
- **Transport Emission Estimates:** [IPCC 2006 Mobile Combustion Defaults](https://www.ipcc-nggip.iges.or.jp/public/2006gl/), India grid average (`50 g CO₂e/km` EV estimate), and metro passenger-km estimates (`40 g CO₂e/km`).

### Documented Assumptions
- Open-Meteo regional air-quality grid estimates are hourly/regional rather than hyperlocal street-level sensor readings; the UI states this limitation on every expanded explanation panel.
- CPCB AQI is computed server-side from Open-Meteo hourly/current pollutant concentrations via linear interpolation across published breakpoints (`aqiMapper.ts`), rather than relying on US or EU AQI scales.
- CO₂e and fuel savings are approximate estimates built on transparent per-km average factors (`emissionMath.ts`) and displayed as estimates, never exact measurements.
- MVP stores household profiles in memory on the server (`profileStore.ts`) synced with browser `localStorage` (`ProfileContext.tsx`), meaning server-side store state resets on server restart while the browser keeps local preferences until deleted.

---

## 9. UI/UX & Accessibility Decisions

- **Calm Command Center Aesthetic ([docs/ui-design-system.md](docs/ui-design-system.md)):** Deep indigo low-glare surfaces (`#0b0f1e`, `#11162a`, `#1a2136`), warm Amber (`#fbbf24`) for caution/moderate-to-poor triggers, and Clean Teal (`#2dd4bf`) for safe windows and primary actions—avoiding anxiety-inducing flashing alerts.
- **Typography & Clarity:** Atkinson Hyperlegible + Noto Sans Devanagari with `tabular-nums` alignment for AQI, PM₂.₅, CADR, and CO₂e numbers.
- **Progressive Disclosure:** Home surfaces one clear `"What should I do now?"` action and timeline first; deeper data triggers, rationale, limitations, and source links sit behind `"Why this recommendation?"`.
- **WCAG 2.2 AA Accessibility ([docs/accessibility.md](docs/accessibility.md)):**
  - High-contrast tokens (~15.8:1 primary text on `#11162a`, ~10.9:1 on teal CTAs).
  - Minimum `44×44px` interactive touch targets and `16px` mobile inputs to avoid iOS zoom.
  - Screen-reader `role="status"` + `aria-live="polite"` summary inside `AirSafetyDial`; semantic `<ol>` `RiskTimeline` with `ArrowUp`/`ArrowDown` navigation; accessible Radix Dialog/Select/Switch/Toast primitives; `@media (prefers-reduced-motion: reduce)` support.
  - Every status pairs color with a text badge and `lucide-react` SVG icon.

---

## 10. Security & Privacy Decisions

- **Zero Client Secrets:** `GENAI_API_KEY` is read only server-side (`server/validation/env.ts`, `aiClient.ts`); verified by automated test scan ensuring `src/` never references `GENAI_API_KEY`.
- **Input & Error Hardening:** Custom CORS allowlist (`ALLOWED_ORIGIN`), CSP & security headers (`server/middleware/security.ts`), `16kb` JSON limit, HTML/control-character sanitization (`sanitize.ts`), `z.strict()` request validation on every route, and centralized `errorHandler.ts` with `redactSecrets()` so stack traces and secrets never leak to clients or logs.
- **Tiered Rate Limiting:** Per-IP windowing (`60s` default): `30` req/min for data/profile routes and `min(10, max)` (`10` req/min) for GenAI routes, returning HTTP `429` with `Retry-After`.
- **Privacy & Consent by Design:** No personal names, street addresses, or phone numbers are ever collected for household profiles; storing sensitivity categories requires explicit `consentGiven: true` (`400 CONSENT_REQUIRED` otherwise) and can be permanently deleted from `/profile` or `/settings` (`DELETE /api/profile/:id`).

---

## 11. Testing Strategy

Full strategy documented in [docs/testing.md](docs/testing.md). Current verified suite status:

- **Unit & Component Tests (`tests/unit/` — 21 files):** CPCB AQI interpolation & GRAP stages, PM₂.₅ risk thresholds & pregnancy/cardiac escalation, `nextSafeWindow` edge cases, TTL caching & stale fallback, Open-Meteo retry/timeout, EPA CADR math & unit conversions, emission math & AQI safety gate, AI prompt PII stripping, AI Zod + semantic validation, community privacy scrubbing, security hardening, and React SSR accessibility checks.
- **API Route Integration Tests (`tests/integration/` — 3 files):** `/api/profile` CRUD + consent + validation, `/api/health`, `/api/plan`, and `/api/community-advisory` with mocked external boundaries.
- **Playwright E2E Suite (`tests/e2e/aarogyaAir.spec.ts` — 4 Chromium specs covering 7 journeys):** Location setup, asthma-child profile creation, Daily Protection Plan expansion, Indoor Coach CADR sizing (`Underpowered` → `Adequate` + no-purifier fallback), Low-Emission AQI suppression & assumptions, Community Advisory copy/WhatsApp link, and `502`/`500` error + stale cache fallbacks.

**Verified Baseline (`npm run quality` & `npm run test:e2e`):**
- `typecheck`: 0 errors | `lint`: 0 errors | `vitest`: **24 files, 65 tests passed** | `playwright`: **4/4 E2E blocks passed** | `build`: succeeded | Source size: **~1.3 MB** (well below 10 MB limit).

---

## 12. Local Setup Instructions

### Prerequisites
- Node.js **20+** and npm **9+**

### Steps
```bash
# 1. Install dependencies
npm install

# 2. Configure environment variables
cp .env.example .env
# Optional: set GENAI_API_KEY=<your-google-ai-studio-key> in .env
# (Leave blank to run with deterministic safety plans)

# 3. Start both Vite frontend (5173) and Express API (3001)
npm run dev
```
Open `http://localhost:5173` in your browser.

---

## 13. Environment Variables

Defined in [.env.example](.env.example) and validated at startup by [server/validation/env.ts](server/validation/env.ts):

| Variable | Default | Required | Purpose |
|---|---|---|---|
| `OPENMETEO_BASE_URL` | `https://air-quality-api.open-meteo.com/v1/air-quality` | No | Upstream air-quality API base URL |
| `GENAI_API_KEY` | `""` (empty) | No | Server-side Google Gemini API key; blank activates deterministic mode |
| `GENAI_MODEL` | `gemini-2.0-flash` | No | Gemini model ID for plan & advisory wording personalization |
| `PORT` | `3001` | No | Express backend port |
| `ALLOWED_ORIGIN` | `http://localhost:5173` | No | Comma-separated CORS allowlist |
| `RATE_LIMIT_WINDOW_MS` | `60000` | No | Rate-limit window in milliseconds |
| `RATE_LIMIT_MAX_REQUESTS` | `30` | No | Max data requests per IP per window (AI caps at `min(10, val)`) |
| `DATABASE_URL` | `memory` | No | Reserved for future DB backend; MVP uses in-memory + `localStorage` |

---

## 14. Available Scripts

| Command | Description |
|---|---|
| `npm run dev` | Run Vite client (`:5173`) and Express server (`:3001`) concurrently |
| `npm run build` | Build production frontend (`dist/`) and compile server (`dist-server/`) |
| `npm run typecheck` | Run strict TypeScript check for both client and server |
| `npm run lint` | Run ESLint across `src/`, `server/`, and `tests/` |
| `npm run test` | Run all Vitest unit and integration tests |
| `npm run test:unit` | Run unit & accessibility tests (`tests/unit`) |
| `npm run test:integration` | Run route integration tests (`tests/integration`) |
| `npm run test:e2e` | Run Chromium Playwright end-to-end tests (`tests/e2e`) |
| `npm run quality` | Execute full quality gate: `typecheck && lint && test && build` |

---

## 15. Project Structure

```
aarogya-air/
├── README.md
├── PRD.md
├── LICENSE
├── .env.example
├── .gitignore
├── package.json
├── playwright.config.ts
├── tailwind.config.ts
├── tsconfig.json
├── tsconfig.server.json
├── vite.config.ts
├── vitest.config.ts
├── docs/
│   ├── architecture.md
│   ├── ai-safety.md
│   ├── accessibility.md
│   ├── data-contracts.md
│   ├── testing.md
│   ├── ui-design-system.md
│   └── screenshots/
├── src/
│   ├── main.tsx, App.tsx
│   ├── routes/             # Onboarding, Home, Profile, IndoorCoach, Emissions, Community, Settings
│   ├── components/         # ui/, layout/, air-status/, household/, plan/, indoor/, emissions/, community/
│   ├── context/            # ProfileContext.tsx
│   ├── hooks/              # useAirQuality.ts, useGeolocation.ts
│   ├── lib/                # api.ts, aqiMeta.ts, purifierMath.ts, emissionMath.ts, communityTemplates.ts, i18n.ts
│   ├── styles/             # tokens.css, globals.css
│   └── types/              # Shared TypeScript interfaces
├── server/
│   ├── index.ts
│   ├── middleware/         # security.ts, sanitize.ts, rateLimiter.ts, errorHandler.ts
│   ├── routes/             # airQuality, profile, plan, indoor-advice, emission-alternatives, community-advisory, health
│   ├── services/           # openMeteo, airQualityCache, airQualityService, aqiMapper, riskEngine, aiClient, planGenerator, ...
│   ├── store/              # profileStore.ts
│   └── validation/         # env.ts, aiResponse.ts
└── tests/
    ├── unit/               # 21 Vitest files
    ├── integration/        # 3 Express pipeline integration files
    └── e2e/                # Playwright user journey suite
```

---

## 16. Future Roadmap

- **v1.1 Persistent Storage & Offline PWA:** Optional SQLite/PostgreSQL persistence behind `ProfileRepository`, service-worker caching, and threshold push notifications.
- **v1.2 Forecast Visualization:** Interactive 24h/5-day hourly AQI timeline chart with clean-window highlighting.
- **v1.3 Indian Station Calibration:** Optional CPCB SAMEER & SAFAR station feeds with Open-Meteo fallback.
- **v2.0+ Community & IoT:** Indoor PM₂.₅ sensor pairing and school/RWA multi-household dashboards.

---

## 17. License

Licensed under the [MIT License](LICENSE).
