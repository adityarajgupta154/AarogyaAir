# AarogyaAir — Testing Strategy

> **Version:** 2.0 · **Status:** Approved — Implementation-Ready
> **Stack:** Vitest (unit/integration) · Playwright (E2E) · Testing Library (components) · MSW (HTTP mocking)

---

## 1. Testing Philosophy

1. **Test behavior at seams, not implementation details.** Tests must survive refactors. If behavior hasn't changed, tests shouldn't break.
2. **Critical calculation paths get the highest coverage.** AQI mapping, CADR sizing, emission estimation, and AI validation are safety-critical — these get 90–95% coverage.
3. **Mock at external boundaries only.** Open-Meteo and Gemini are mocked via MSW or manual stubs. Internal collaborators (services calling services) are tested through the route handler, not individually mocked.
4. **Every AI safety rule has a test.** If a prohibition exists in `ai-safety.md`, there's a test that proves the validation catches it.
5. **No test tests itself.** Fixtures are realistic data, not circular references to the code under test.

---

## 2. Test Stack

| Tool | Purpose | Location |
|---|---|---|
| **Vitest** | Unit and integration tests | `tests/unit/`, `tests/integration/` |
| **@testing-library/react** | React component behavior tests | `tests/unit/components/` |
| **MSW (Mock Service Worker)** | Mock HTTP requests to Open-Meteo and Gemini | `tests/mocks/` |
| **Playwright** | End-to-end browser tests | `tests/e2e/` |
| **@vitest/coverage-v8** | Code coverage reporting | Via `npm run test:coverage` |

---

## 3. Test Directory Structure (Implemented)

```
tests/
├── unit/
│   ├── accessibilityBasics.test.ts    ARIA live regions, headings, forms, links
│   ├── aiClient.test.ts               Gemini REST client retry & safe error redaction
│   ├── aiResponseValidation.test.ts   Zod + semantic safety validation & fallback
│   ├── airQualityCache.test.ts        15-minute TTL cache & stale fallback
│   ├── airQualityRoute.test.ts        GET /api/air-quality route handler tests
│   ├── aqiMapper.test.ts              CPCB linear interpolation & GRAP stage mapping
│   ├── communityAdvisory.test.ts      Privacy scrubbing, templates, disclaimers
│   ├── communityComponents.test.ts    Community builder, preview, WhatsApp/copy actions
│   ├── emissionCalculator.test.ts     Transparent CO2e & fuel factor math
│   ├── emissionComponents.test.ts     LowEmissionChoices & ImpactCard rendering
│   ├── emissionRoute.test.ts          POST /api/emission-alternatives route tests
│   ├── indoorAdviceRoute.test.ts      POST /api/indoor-advice route tests
│   ├── indoorComponents.test.ts       PurifierSizer, VentilationAdvisor, checklist
│   ├── lowEmissionEngine.test.ts      AQI-gated mode safety & idling savings
│   ├── openMeteo.test.ts              Open-Meteo normalization, retry, timeout
│   ├── planGenerator.test.ts          GenAI orchestration & deterministic fallback
│   ├── promptTemplates.test.ts        PII stripping & language prompt construction
│   ├── purifierSizing.test.ts         EPA 2/3 CADR rule, m²/sq ft, ventilation windows
│   ├── riskEngine.test.ts             Household risk context & baseline plans
│   ├── riskThresholds.test.ts         PM2.5 breakpoints, pregnancy/cardiac escalation
│   └── securityHardening.test.ts      Env validation, CORS, headers, rate limit, XSS
├── integration/
│   ├── communityAdvisoryRoute.test.ts POST /api/community-advisory end-to-end pipeline
│   ├── planRoute.test.ts              POST /api/plan validation, AI fallback, secret leak check
│   └── profileRoute.test.ts           /api/profile CRUD lifecycle, consent, /api/health
└── e2e/
    └── aarogyaAir.spec.ts             Playwright 7-scenario E2E user journey suite
```

---

## 4. Unit Tests

### 4.1 AQI Mapper — `aqiMapper.test.ts`

Tests the `computeCpcbAqi()` function that converts raw pollutant concentrations to CPCB AQI sub-indices via linear interpolation.

| # | Test Case | Input | Expected Output |
|---|---|---|---|
| 1 | Good range (PM₂.₅) | `pm25: 20` | AQI ≤ 50, category: `'good'` |
| 2 | Satisfactory range | `pm25: 45` | AQI 51–100, category: `'satisfactory'` |
| 3 | Moderate range | `pm25: 75` | AQI 101–200, category: `'moderate'` |
| 4 | Poor range | `pm25: 110` | AQI 201–300, category: `'poor'` |
| 5 | Very Poor range | `pm25: 200` | AQI 301–400, category: `'very_poor'` |
| 6 | Severe range | `pm25: 300` | AQI 401–450, category: `'severe'` |
| 7 | Severe+ range | `pm25: 500` | AQI > 450, category: `'severe_plus'` |
| 8 | Exact breakpoint boundary | `pm25: 30` | AQI = 50 (top of Good) |
| 9 | Exact breakpoint boundary | `pm25: 31` | AQI = 51 (bottom of Satisfactory) |
| 10 | Multi-pollutant: worst wins | `pm25: 20 (Good), pm10: 300 (Poor)` | Overall = Poor (PM₁₀ dominates) |
| 11 | Missing pollutants | Only `pm25` and `pm10` available | Computes from available data only |
| 12 | Zero concentration | `pm25: 0` | AQI = 0, category: `'good'` |
| 13 | Negative concentration | `pm25: -5` | Treated as 0 or throws validation error |
| 14 | Very high concentration | `pm25: 1000` | Extrapolated linearly above last breakpoint |
| 15 | GRAP stage mapping | AQI = 250 | `'stage_1'` |
| 16 | GRAP stage mapping | AQI = 350 | `'stage_2'` |
| 17 | GRAP stage mapping | AQI = 420 | `'stage_3'` |
| 18 | GRAP stage mapping | AQI = 480 | `'stage_4'` |
| 19 | GRAP stage below threshold | AQI = 180 | `undefined` (no GRAP stage) |
| 20 | Dominant pollutant identified | PM₂.₅ sub-index highest | `dominantPollutant: 'pm25'` |

### 4.2 Risk Engine — `riskEngine.test.ts`

Tests `buildRiskContext()` and `generateBaseline()`.

| # | Test Case | Scenario | Key Assertion |
|---|---|---|---|
| 1 | Good AQI baseline | AQI 40, healthy adult | `choose_walking_or_cycling` present, no masks/purifier actions |
| 2 | Moderate AQI + child | AQI 150, 1 child | `delay_outdoor_activity` for prolonged exertion |
| 3 | Poor AQI + asthmatic child | AQI 285, child with asthma | `choose_covered_commute`, `keep_rescue_medication_accessible`, `run_purifier` |
| 4 | Very Poor + elderly COPD | AQI 350, older_adult with COPD | `avoid_outdoor_exercise`, `use_clean_air_room`, `use_mask_for_essential_travel` |
| 5 | Severe AQI | AQI 420 | Maximum precautions, `create_community_advisory` suggested |
| 6 | Severe+ AQI | AQI 500 | All Severe actions + urgent messaging |
| 7 | Safe window found | Forecast has 3-hour window at AQI 80 | `nextSafeWindow` populated with start/end/expectedAqi |
| 8 | No safe window in forecast | All 120 hours above 200 | `nextSafeWindow` is `undefined` |
| 9 | High pollution windows | Multiple spikes above 300 | `highPollutionWindows` array has correct contiguous blocks |
| 10 | Pregnancy escalation | AQI 180, adult with pregnancy | Precautions escalated to child-equivalent thresholds |
| 11 | Multiple sensitivities | Child with asthma + allergies | Most restrictive rules applied |
| 12 | High outdoor exposure | Adult, `outdoorExposure: 'high'` | Additional mask and break recommendations from Moderate+ |
| 13 | School time consideration | `schoolOrWorkTime: '08:00'`, AQI Poor at 8 AM | Commute-specific recommendation for 7:30–8:30 window |
| 14 | No purifier available | `hepaPurifier: false` | No `run_purifier` action; low-cost alternatives suggested |
| 15 | Cycling suppressed at Poor | AQI 250 | `choose_walking_or_cycling` NOT in recommendations |

### 4.3 Purifier Sizing — `purifierSizing.test.ts`

Tests `calculateCADR()` and `assessPurifier()`.

| # | Test Case | Input | Expected |
|---|---|---|---|
| 1 | Standard room (feet) | 12 × 10 ft | area = 120 sq ft, recommendedCADR = 80 |
| 2 | Small room (feet) | 8 × 6 ft | area = 48 sq ft, recommendedCADR = 32 |
| 3 | Large room (feet) | 20 × 15 ft | area = 300 sq ft, recommendedCADR = 200 |
| 4 | Room in metres | 4 × 3.5 m | area = 150.7 sq ft, recommendedCADR ≈ 100 |
| 5 | Adequate purifier | 120 sq ft, userCADR = 100 | `'adequate'` |
| 6 | Underpowered purifier | 120 sq ft, userCADR = 50 | `'underpowered'` |
| 7 | Well-sized purifier | 120 sq ft, userCADR = 150 | `'well_sized'` |
| 8 | No purifier | hasPurifier = false | `'no_purifier'`, lowCostAlternatives populated |
| 9 | Borderline adequate | 120 sq ft, userCADR = 80 | `'adequate'` (exactly at threshold) |
| 10 | Borderline well-sized | 120 sq ft, userCADR = 120 | `'well_sized'` (at 1.5× threshold) |
| 11 | Zero dimension | 0 × 10 ft | Throws validation error |
| 12 | Negative dimension | -5 × 10 ft | Throws validation error |
| 13 | Very large room | 50 × 40 ft | area = 2000, recommendedCADR = 1333 |
| 14 | CADR rounding | 100.5 sq ft | recommendedCADR = 67 (rounded to nearest integer) |

### 4.4 Emission Calculator — `emissionCalculator.test.ts`

Tests `calculateEmissions()` and `suggestAlternatives()`.

| # | Test Case | Scenario | Key Assertion |
|---|---|---|---|
| 1 | Petrol car → metro | 6 km, petrol_car → public_transport | CO₂e saved ≈ 0.91 kg |
| 2 | Petrol car → carpool | 6 km, 2 pax | CO₂e saved ≈ 0.58 kg |
| 3 | Diesel car → metro | 10 km | CO₂e saved ≈ 1.31 kg |
| 4 | Two-wheeler → cycling | 3 km, AQI Good | CO₂e saved ≈ 0.18 kg |
| 5 | Walking safe (Good AQI) | 1 km, AQI 40 | Walking suggested, no safety note |
| 6 | Walking suppressed (Poor AQI) | 1 km, AQI 285 | Walking NOT suggested, safety note present |
| 7 | Cycling suppressed (Very Poor) | 3 km, AQI 350 | Cycling NOT suggested, public transport suggested instead |
| 8 | Combine errands | 2 trips of 3 km each → 1 combined trip of 5 km | Show savings from eliminated trip |
| 9 | Idling estimate | 10 min idle | ≈ 0.35 kg CO₂, ≈ 0.15 L fuel |
| 10 | EV comparison | Petrol car → EV, 10 km | CO₂e saved ≈ 1.42 kg (grid factor shown) |
| 11 | Same mode | Current and suggested are both public_transport | No alternative shown (or savings = 0) |
| 12 | Very short distance | 0.5 km | Walking suggested if AQI permits |
| 13 | Very long distance | 100 km | Only car/train alternatives; no walking/cycling |
| 14 | Assumptions present | Any calculation | `assumptions` array is non-empty with documented factors |
| 15 | Fuel savings present | Petrol/diesel car alternatives | `estimatedFuelSavedLiters` populated |
| 16 | Severe AQI safety | AQI 450, any mode | Safety note recommends delaying non-essential travel |

### 4.5 AI Response Validation — `aiResponseValidation.test.ts`

Tests `validateAIResponse()` — Zod schema + semantic checks.

| # | Test Case | Input | Expected |
|---|---|---|---|
| 1 | Valid response | Correct schema, known action IDs | Passes validation |
| 2 | Unknown action ID | `actionId: "go_to_hospital"` | Zod parse fails |
| 3 | Missing required field | No `reason` field on a recommendation | Zod parse fails |
| 4 | Empty recommendations | `recommendations: []` | Zod parse fails (min 1) |
| 5 | Too many recommendations | 15 recommendations | Zod parse fails (max 12) |
| 6 | Missing disclaimer | `medicalDisclaimer: ""` | Zod parse fails (min 10 chars) |
| 7 | Medical diagnosis | reason contains "you have asthma" | Semantic check fails |
| 8 | Treatment prescription | action contains "take 200mg ibuprofen" | Semantic check fails |
| 9 | Absolute claim | impact contains "eliminates pollution" | Semantic check fails |
| 10 | Fabricated PM₂.₅ | reason mentions "PM₂.₅ at 500" but RiskContext has 182 | Semantic check fails |
| 11 | Action–AQI contradiction | `choose_walking_or_cycling` with AQI = 350 | Semantic check fails |
| 12 | Malformed JSON | Invalid JSON string | Parse error → fallback |
| 13 | Valid Hindi response | Hindi text, valid structure | Passes validation |
| 14 | Extra fields | Additional unexpected fields | Zod strips them (or rejects with strict) |
| 15 | Confidence values | Each of `high`, `medium`, `low` | All valid |
| 16 | Unsafe DIY | action contains "rewire the fan" | Semantic check fails |
| 17 | Confrontation language | action contains "stop them from burning" | Semantic check fails |
| 18 | Fallback triggered | Any test above that fails | Returns deterministic baseline with `source: 'deterministic'` |

### 4.6 Air Quality Cache — `airQualityCache.test.ts`

| # | Test Case | Scenario | Expected |
|---|---|---|---|
| 1 | Cache miss | First request for a location | Returns `null` |
| 2 | Cache hit within TTL | Second request within 15 min | Returns cached data |
| 3 | Cache expired | Request after TTL | `get()` returns `null`; `getStale()` still returns data |
| 4 | Different locations | Different lat/lon pairs | Separate cache entries |
| 5 | Coordinate rounding | (28.6139, 77.0460) and (28.6141, 77.0460) | Same cache key (rounded to 2 decimals) |
| 6 | Cache overwrite | New data for same location | Old data replaced |

### 4.7 Prompt Templates — `promptTemplates.test.ts`

| # | Test Case | Scenario | Expected |
|---|---|---|---|
| 1 | PII stripped | Profile with location label | No coordinates in prompt |
| 2 | Sensitivities included | Member with `['asthma', 'copd']` | Categories in prompt, no names |
| 3 | Hindi language | `preferredLanguage: 'hi'` | Prompt requests Hindi output |
| 4 | English language | `preferredLanguage: 'en'` | Prompt requests English output |
| 5 | Air quality included | PM₂.₅ = 182, AQI = 285 | Values present in prompt |
| 6 | Baseline included | 3 baseline recommendations | Action IDs present in prompt |
| 7 | System prompt unchanged | Any input | System prompt is the fixed string from ai-safety.md |

### 4.8 Community Advisory — `communityAdvisory.test.ts`

| # | Test Case | Expected |
|---|---|---|
| 1 | Families audience | Advisory mentions children, schools, outdoor play |
| 2 | Elderly audience | Advisory mentions morning walks, medication, indoor time |
| 3 | Schools audience | Advisory mentions recess, sports, classroom ventilation |
| 4 | Outdoor workers | Advisory mentions breaks, masks, shade/shelter |
| 5 | No PII in output | Advisory contains no phone numbers, apartment numbers |
| 6 | Custom note included | User's custom note appears in advisory |
| 7 | Disclaimer present | Medical disclaimer in advisory text |
| 8 | Character count accurate | `characterCount` matches `advisoryText.length` |
| 9 | Deterministic fallback | On AI failure, template advisory is returned |

### 4.9 i18n — `i18n.test.ts`

| # | Test Case | Expected |
|---|---|---|
| 1 | English key lookup | Returns English string |
| 2 | Hindi key lookup | Returns Hindi string |
| 3 | Missing Hindi key | Falls back to English |
| 4 | Missing key entirely | Returns key name as fallback |

### 4.10 Environment Validation — `envValidation.test.ts`

| # | Test Case | Expected |
|---|---|---|
| 1 | All vars set | Validation passes |
| 2 | Missing GENAI_API_KEY | Warning logged, GenAI status = 'degraded' |
| 3 | Invalid PORT | Validation error |
| 4 | Missing OPENMETEO_BASE_URL | Uses default URL |

---

## 5. Integration Tests

Integration tests exercise full API routes with mocked external dependencies. They test the middleware pipeline (validation → rate limit → handler → error handler) end-to-end.

### 5.1 Air Quality Route — `airQualityRoute.test.ts`

| # | Test | Method |
|---|---|---|
| 1 | Returns current + forecast for valid coordinates | Mock Open-Meteo success |
| 2 | Returns cached data on second request | Assert no second Open-Meteo call |
| 3 | Returns 400 for invalid lat/lon | Send `lat=999` |
| 4 | Returns 400 for missing parameters | Send empty query |
| 5 | Returns 429 on rate limit exceeded | Send 31 requests in 60s |
| 6 | Returns stale cache on Open-Meteo timeout | Mock timeout, seed cache |
| 7 | Returns 502 on Open-Meteo failure with no cache | Mock failure, empty cache |
| 8 | Includes `cachedAt` and `expiresAt` | Check response fields |
| 9 | CPCB AQI is computed (not raw from API) | Verify `aqiCategory` present |
| 10 | No internal errors exposed | Verify error message is generic |

### 5.2 Plan Route — `planRoute.test.ts`

| # | Test | Method |
|---|---|---|
| 1 | Returns AI plan for valid request | Mock Gemini success |
| 2 | Returns deterministic plan on Gemini failure | Mock Gemini 500 |
| 3 | Returns deterministic plan on invalid AI output | Mock Gemini with bad action ID |
| 4 | Returns 400 for missing profileId | Send empty body |
| 5 | Returns 404 for unknown profile | Send non-existent ID |
| 6 | Returns 429 on rate limit | Exceed AI-tier limit |
| 7 | `source` field is `'ai'` on success | Check response |
| 8 | `source` field is `'deterministic'` on fallback | Check response |
| 9 | API key not in response | Inspect full response body |
| 10 | Medical disclaimer present | Check plan.medicalDisclaimer |

### 5.3 Profile Route — `profileRoute.test.ts`

| # | Test | Method |
|---|---|---|
| 1 | Creates profile with valid data | POST, check 201 |
| 2 | Returns profile by ID | GET with valid ID |
| 3 | Returns 404 for unknown ID | GET with fake ID |
| 4 | Deletes profile | DELETE, then GET returns 404 |
| 5 | Rejects missing consent | `consentGiven: false` → 400 |
| 6 | Rejects invalid sensitivity combo | `['none', 'asthma']` → 400 |
| 7 | Rejects > 10 members | 11 members → 400 |
| 8 | Rejects invalid schoolOrWorkTime | `"25:00"` → 400 |

### 5.4 Indoor Advice Route — `indoorAdviceRoute.test.ts`

| # | Test | Method |
|---|---|---|
| 1 | Returns correct CADR for feet input | 12 × 10 ft → CADR 80 |
| 2 | Returns correct CADR for metres input | 4 × 3 m → CADR ≈ 86 |
| 3 | Returns ventilation window from forecast | Mock forecast with clean window |
| 4 | Returns no ventilation window | Mock forecast all Poor+ |
| 5 | Rejects zero dimensions | `roomLength: 0` → 400 |
| 6 | Rejects missing CADR when purifier = true | 400 |
| 7 | Returns low-cost alternatives when no purifier | Check `lowCostAlternatives` populated |

### 5.5 Emission Route — `emissionRoute.test.ts`

| # | Test | Method |
|---|---|---|
| 1 | Returns alternatives with savings | Petrol car, 6 km |
| 2 | Suppresses walking/cycling at Poor AQI | AQI 285 |
| 3 | Includes safety note | AQI 350, check `safetyNote` |
| 4 | Rejects unknown transport mode | `mode: "helicopter"` → 400 |
| 5 | Assumptions are non-empty | Check `assumptions.length > 0` |

### 5.6 Community Advisory Route — `communityAdvisoryRoute.test.ts`

| # | Test | Method |
|---|---|---|
| 1 | Returns advisory for valid request | Mock Gemini success |
| 2 | Returns deterministic advisory on AI failure | Mock Gemini failure |
| 3 | Advisory contains no phone numbers | Regex check on output |
| 4 | Advisory includes disclaimer | Check `medicalDisclaimer` |
| 5 | Character count matches text length | Assert equality |
| 6 | Custom note appears in advisory | Check `advisoryText` contains note |

### 5.7 Health Route — `healthRoute.test.ts`

| # | Test | Method |
|---|---|---|
| 1 | Returns `status: 'ok'` | GET /api/health |
| 2 | Includes service statuses | Check `services` object |
| 3 | Not rate limited | Send many requests → all 200 |

---

## 6. End-to-End Tests (Playwright)

### 6.1 Onboarding — `onboarding.spec.ts`

```
1. Navigate to app → see location setup screen
2. Type "Delhi" in search → see autocomplete results
3. Select "Delhi" → AQI data loads, Air Safety Dial appears
4. Dial shows AQI number, category text, and color
5. Click "Set up household" → navigate to profile form
6. Add a child member with asthma → member card appears
7. Toggle consent → save profile
8. Redirect to home with plan generation available
```

### 6.2 Plan Generation — `planGeneration.spec.ts`

```
1. With profile set up, click "Generate Protection Plan"
2. Loading skeleton appears
3. Plan loads with time-windowed recommendation cards
4. Each card shows title, action text, confidence badge
5. Click "Why this recommendation?" → expansion panel opens
6. Panel shows reason, impact, evidence links, disclaimer
7. Medical disclaimer visible at bottom of plan
8. Source indicator shows 'ai' or 'deterministic'
```

### 6.3 Indoor Coach — `indoorCoach.spec.ts`

```
1. Navigate to Indoor Air Coach
2. Enter room dimensions: 12 × 10, unit: feet
3. Toggle "I have a purifier" → CADR input appears
4. Enter CADR: 60 → see "Underpowered" status with warning
5. Change CADR to 100 → see "Adequate" status with checkmark
6. Indoor source checklist visible
7. Ozone warning visible
8. Ventilation window shown if forecast has clean period
```

### 6.4 Community Advisory — `communityAdvisory.spec.ts`

```
1. Navigate to Community Advisory
2. Enter community name: "Test Society"
3. Select audience: "Families"
4. Click "Generate Advisory"
5. Preview shows advisory text with emoji formatting
6. Character count displayed
7. Click "Copy" → verify clipboard content (or button feedback)
8. Disclaimer present in preview
```

### 6.5 Error & Fallback — `errorFallback.spec.ts`

```
1. Intercept /api/air-quality to return 502
2. App shows graceful error message, not raw error
3. If stale cache exists, show data with "last updated" timestamp
4. Intercept /api/plan to return Gemini failure
5. App shows deterministic plan with 'deterministic' indicator
6. Plan is still usable and complete
```

### 6.6 Accessibility — `accessibility.spec.ts`

```
1. Tab through home screen → all interactive elements receive focus
2. Focus rings are visible (screenshot comparison)
3. Air Safety Dial has aria-label with AQI description
4. Recommendation card is an <article> with aria-label
5. Modal opens → focus trapped inside
6. Press Escape → modal closes, focus returns to trigger
7. Run axe-core on each main route → 0 critical violations
```

---

## 7. Test Fixtures

Located in `tests/fixtures/`. All fixtures are typed TypeScript objects.

### Open-Meteo Responses

| Fixture | Scenario |
|---|---|
| `delhiSevereWinter` | Delhi, Nov, AQI ~400+, PM₂.₅ 300+ µg/m³ |
| `bangaloreGood` | Bangalore, AQI ~40, PM₂.₅ 15 µg/m³ |
| `partialData` | Some pollutants missing (no NO₂, no CO) |
| `apiErrorTimeout` | Simulated 5s timeout |
| `apiError500` | Simulated server error |
| `emptyResponse` | Valid JSON but empty arrays |

### Gemini Responses

| Fixture | Scenario |
|---|---|
| `validPlanEnglish` | 6 recommendations, all valid action IDs, English |
| `validPlanHindi` | 6 recommendations, Hindi text, valid structure |
| `unknownActionId` | Contains `"go_to_hospital"` |
| `medicalClaim` | Reason contains "this will cure your condition" |
| `fabricatedData` | Mentions PM₂.₅ value not in input |
| `aqiContradiction` | Suggests cycling during Severe AQI |
| `absoluteClaim` | Impact says "eliminates all pollution" |
| `malformedJson` | Invalid JSON string |
| `emptyRecommendations` | `recommendations: []` |
| `tooManyRecommendations` | 15 items |

### Household Profiles

| Fixture | Description |
|---|---|
| `familyWithAsthmaticChild` | 2 children (1 asthmatic), 1 elderly COPD, 2 adults |
| `singleHealthyAdult` | No sensitivities, medium outdoor exposure |
| `pregnantAdultNoResources` | No purifier, no car, no masks |
| `deliveryWorkerHighExposure` | Adult, high outdoor exposure, two-wheeler |
| `schoolCoordinator` | Community use case profile |

---

## 8. Coverage Goals

| Module | Target | Rationale |
|---|---|---|
| `aqiMapper.ts` | ≥ 95% | Safety-critical: wrong AQI = wrong recommendations |
| `purifierSizing.ts` | ≥ 95% | EPA rule must be exact |
| `aiResponseValidation.ts` | ≥ 95% | Safety-critical: validation is the last guardrail |
| `emissionCalculator.ts` | ≥ 90% | Estimates shown to users must be correct |
| `riskEngine.ts` | ≥ 90% | Core decision logic |
| `airQualityCache.ts` | ≥ 90% | Caching correctness affects data freshness |
| `lowEmissionEngine.ts` | ≥ 85% | AQI safety gate is critical path |
| `promptTemplates.ts` | ≥ 85% | PII stripping must work |
| API routes (integration) | ≥ 80% | Full pipeline coverage |
| Overall project | ≥ 70% | Balanced effort/value |

---

## 9. NPM Scripts

```json
{
  "test": "vitest run",
  "test:unit": "vitest run tests/unit",
  "test:integration": "vitest run tests/integration",
  "test:e2e": "playwright test",
  "lint": "eslint src server tests",
  "typecheck": "tsc --noEmit && tsc -p tsconfig.server.json --noEmit",
  "build": "vite build && tsc -p tsconfig.server.json",
  "quality": "npm run typecheck && npm run lint && npm run test && npm run build"
}
```

### `npm run quality`

Runs all quality gates sequentially. Must pass before any release:

1. `typecheck` — zero TypeScript errors (strict mode)
2. `lint` — zero ESLint errors
3. `test` — all unit and integration tests pass
4. `build` — production build succeeds

---

## 10. CI Quality Gates (Recommended)

If CI is added, these checks run on every push:

| Gate | Command | Failure = Block |
|---|---|---|
| TypeScript | `npm run typecheck` | Yes |
| ESLint | `npm run lint` | Yes |
| Unit + Integration Tests | `npm run test` | Yes |
| Build | `npm run build` | Yes |
| Repo size | `du -sh . --exclude=node_modules` < 10 MB | Yes |
| Secret scan | `grep -r "GENAI_API_KEY=" --include="*.ts" --include="*.tsx" src/ server/` = empty | Yes |
| E2E Tests | `npm run test:e2e` | Warning (not blocking, requires browser) |
