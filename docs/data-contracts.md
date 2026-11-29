# AarogyaAir — Data Contracts

> **Version:** 1.0 · **Status:** Approved — Implementation-Ready
> **Governs:** All TypeScript types, Zod schemas, API request/response shapes, and inter-module boundaries.

---

## Table of Contents

1. [TypeScript Type Definitions](#1-typescript-type-definitions)
2. [Zod Schema Notes](#2-zod-schema-notes)
3. [API Contract — `GET /api/air-quality`](#3-api-contract--get-apiair-quality)
4. [API Contract — `POST /api/profile`](#4-api-contract--post-apiprofile)
5. [API Contract — `GET /api/profile/:id`](#5-api-contract--get-apiprofileid)
6. [API Contract — `POST /api/plan`](#6-api-contract--post-apiplan)
7. [API Contract — `POST /api/indoor-advice`](#7-api-contract--post-apiindoor-advice)
8. [API Contract — `POST /api/emission-alternatives`](#8-api-contract--post-apiemission-alternatives)
9. [API Contract — `POST /api/community-advisory`](#9-api-contract--post-apicommunity-advisory)
10. [API Contract — `GET /api/health`](#10-api-contract--get-apihealth)
11. [Shared Error Envelope](#11-shared-error-envelope)
12. [Emission Factor Reference Table](#12-emission-factor-reference-table)
13. [CPCB AQI Breakpoint Tables](#13-cpcb-aqi-breakpoint-tables)

---

## 1. TypeScript Type Definitions

Every type below maps 1-to-1 to a Zod schema in `server/validation/`. The source of truth is the Zod schema; these TypeScript types are inferred from it via `z.infer<>`.

### 1.1 `HouseholdMember`

```typescript
/**
 * A single person within a household.
 * No PII — no name, no date of birth, no medical history text.
 */
type HouseholdMember = {
  /** Client-generated UUID (crypto.randomUUID). */
  id: string;

  /** Broad age bracket — drives threshold escalation. */
  ageGroup: 'child' | 'adult' | 'older_adult';

  /**
   * Health sensitivities that escalate precautions.
   * 'none' may not appear alongside other values.
   */
  sensitivity: Array<
    'asthma' | 'copd' | 'heart_condition' | 'pregnancy' | 'allergies' | 'none'
  >;

  /** Typical daily outdoor exposure level. */
  outdoorExposure: 'low' | 'medium' | 'high';
};
```

### 1.2 `HouseholdProfile`

```typescript
/**
 * Complete household context used to build a RiskContext.
 * Stored in-memory on the server behind a repository interface.
 */
type HouseholdProfile = {
  /** Server-generated ID (prefixed `prof_`). */
  id: string;

  location: {
    /** Human-readable label, e.g. "Dwarka, Delhi". Sent to LLM. */
    label: string;
    latitude: number;   // -90..90
    longitude: number;  // -180..180
  };

  /** 1–10 members. */
  members: HouseholdMember[];

  /** Optional 24-hour format "HH:MM", e.g. "08:00". */
  schoolOrWorkTime?: string;

  availableResources: {
    hepaPurifier: boolean;
    n95Masks: boolean;
    car: boolean;
    publicTransportAccess: boolean;
  };

  preferredLanguage: 'en' | 'hi';

  /** Must be true before the server stores the profile. */
  consentGiven: boolean;

  /** ISO 8601. Set by the server on creation. */
  createdAt: string;
};
```

### 1.3 `AirQualitySnapshot`

```typescript
/**
 * Current air-quality reading for a single location at a single point in time.
 * Computed server-side from Open-Meteo raw data + aqiMapper CPCB logic.
 */
type AirQualitySnapshot = {
  /** ISO 8601 timestamp of the reading. */
  timestamp: string;

  // ── Pollutant concentrations (µg/m³) ──────────────────
  pm25: number;
  pm10: number;
  no2?: number;
  o3?: number;
  co?: number;         // mg/m³ from Open-Meteo, converted to µg/m³ internally
  dust?: number;

  // ── Computed CPCB AQI ─────────────────────────────────
  /** Overall CPCB AQI = max of all sub-indices. */
  aqi: number;
  aqiCategory: AqiCategory;
  /** Dominant pollutant driving the overall AQI. */
  dominantPollutant: 'pm25' | 'pm10' | 'no2' | 'o3' | 'co';

  // ── GRAP stage (Delhi-NCR context) ────────────────────
  grapStage?: GrapStage;

  // ── Reference AQIs from Open-Meteo ────────────────────
  usAqi?: number;
  europeanAqi?: number;

  source: 'open-meteo';
};

type AqiCategory =
  | 'good'            // 0–50
  | 'satisfactory'    // 51–100
  | 'moderate'        // 101–200
  | 'poor'            // 201–300
  | 'very_poor'       // 301–400
  | 'severe'          // 401–450
  | 'severe_plus';    // > 450

type GrapStage =
  | 'stage_1'   // Poor 201–300
  | 'stage_2'   // Very Poor 301–400
  | 'stage_3'   // Severe 401–450
  | 'stage_4';  // Severe+ > 450
```

### 1.4 `HourlyAirQuality`

```typescript
/**
 * One hour of forecast data. Returned as an array for 5 days (120 entries).
 */
type HourlyAirQuality = {
  /** ISO 8601, hour-aligned. */
  time: string;

  pm25: number;
  pm10: number;
  no2?: number;
  o3?: number;
  co?: number;

  /** Computed CPCB AQI for this hour. */
  aqi: number;
  aqiCategory: AqiCategory;
};
```

### 1.5 `RiskContext`

```typescript
/**
 * The single object that feeds both the deterministic rule engine
 * and the GenAI prompt. Constructed entirely server-side.
 * Never contains PII — only categorical data.
 */
type RiskContext = {
  currentAir: AirQualitySnapshot;
  forecast: HourlyAirQuality[];
  household: HouseholdProfile;
  currentTime: string;  // ISO 8601

  /**
   * First forecast window where AQI drops below the
   * sensitivity-adjusted threshold for the most vulnerable member.
   * undefined = no safe window found in the forecast horizon.
   */
  nextSafeWindow?: TimeWindow;

  /** Contiguous blocks where AQI exceeds the household's worst threshold. */
  highPollutionWindows: TimeWindow[];

  grapStage?: GrapStage;

  /** Deterministic baseline — always present, used as GenAI fallback. */
  baselineRecommendations: Recommendation[];
};

type TimeWindow = {
  start: string;    // ISO 8601
  end: string;      // ISO 8601
  expectedAqi: number;
};
```

### 1.6 `Recommendation`

```typescript
/**
 * A single actionable recommendation in a Daily Protection Plan.
 * Produced by the deterministic engine or validated from GenAI output.
 */
type Recommendation = {
  /** UUID. */
  id: string;

  /** Must be from the ACTION_IDS allowlist — see §1.6.1. */
  actionId: ActionId;

  /** Human-readable, e.g. "7:00 AM – 9:00 AM". */
  timeWindow: string;

  /** Short title, max 100 chars. */
  title: string;

  /** Actionable instruction, max 300 chars. */
  action: string;

  /** Why this matters, max 500 chars. */
  reason: string;

  /** Expected benefit, max 300 chars. */
  impact: string;

  confidence: 'high' | 'medium' | 'low';

  category:
    | 'outdoor_activity'
    | 'commute'
    | 'indoor_air'
    | 'health_precaution'
    | 'low_emission';

  /** 0–3 URLs to authoritative sources. */
  evidenceLinks: string[];
};
```

#### 1.6.1 Allowlisted Action IDs

```typescript
const ACTION_IDS = [
  'delay_outdoor_activity',
  'choose_covered_commute',
  'avoid_outdoor_exercise',
  'use_clean_air_room',
  'run_purifier',
  'keep_windows_closed',
  'ventilate_during_clean_window',
  'use_mask_for_essential_travel',
  'keep_rescue_medication_accessible',
  'shift_errand_to_cleaner_window',
  'combine_errands',
  'choose_public_transport',
  'choose_walking_or_cycling',
  'choose_carpool',
  'avoid_idling',
  'avoid_open_waste_burning',
  'reduce_indoor_smoke_sources',
  'create_community_advisory',
] as const;

type ActionId = (typeof ACTION_IDS)[number];
```

### 1.7 `DailyProtectionPlan`

```typescript
type DailyProtectionPlan = {
  id: string;                    // UUID
  generatedAt: string;           // ISO 8601
  locationLabel: string;
  aqiCategory: AqiCategory;
  currentAqi: number;
  grapStage?: GrapStage;
  recommendations: Recommendation[];  // 1–12 items
  medicalDisclaimer: string;
  source: 'ai' | 'deterministic';
};
```

### 1.8 `IndoorAirAdvice`

```typescript
type PurifierStatus =
  | 'underpowered'   // userCADR < recommendedCADR
  | 'adequate'       // recommendedCADR ≤ userCADR < 1.5 × recommendedCADR
  | 'well_sized'     // userCADR ≥ 1.5 × recommendedCADR
  | 'no_purifier';   // hasPurifier = false

type IndoorAirAdvice = {
  /** After conversion, always in sq ft. */
  roomAreaSqFt: number;

  /** = roomAreaSqFt × ⅔ (EPA two-thirds rule). */
  recommendedCADR: number;

  /** User-reported, if available. */
  userCADR?: number;

  purifierStatus: PurifierStatus;
  cleanRoomTips: string[];
  ventilationWindow?: TimeWindow;
  indoorSourceWarnings: string[];
  lowCostAlternatives: string[];
  limitations: string[];
  disclaimer: string;
};
```

### 1.9 `EmissionAlternative`

```typescript
type TransportMode =
  | 'walking'
  | 'cycling'
  | 'public_transport'
  | 'carpool'
  | 'ev'
  | 'petrol_car'
  | 'diesel_car'
  | 'two_wheeler';

type EmissionAlternative = {
  currentMode: TransportMode;
  suggestedMode: TransportMode;
  distanceKm: number;
  estimatedCo2eCurrentKg: number;
  estimatedCo2eSuggestedKg: number;
  estimatedCo2eSavedKg: number;
  estimatedFuelSavedLiters?: number;
  assumptions: string[];
  /**
   * Present when the suggested mode was suppressed or modified
   * due to AQI conditions, e.g. "Walking suppressed — AQI is 350 (Very Poor)."
   */
  safetyNote?: string;
};
```

### 1.10 `CommunityAdvisory`

```typescript
type AdvisoryAudience = 'families' | 'elderly' | 'schools' | 'outdoor_workers';

type CommunityAdvisory = {
  id: string;
  communityName: string;
  generatedAt: string;             // ISO 8601
  audience: AdvisoryAudience;
  locationLabel: string;
  aqiCategory: AqiCategory;
  currentAqi: number;
  advisoryText: string;            // The shareable text
  characterCount: number;          // For SMS awareness
  medicalDisclaimer: string;
  source: 'ai' | 'deterministic';
};
```

### 1.11 `AIResponse`

```typescript
/**
 * Raw shape expected from Gemini's structured output.
 * Validated by Zod immediately after receipt.
 * On failure → fallback to deterministic baseline.
 */
type AIResponse = {
  recommendations: Array<{
    actionId: ActionId;
    timeWindow: string;
    title: string;
    action: string;
    reason: string;
    impact: string;
    confidence: 'high' | 'medium' | 'low';
    category: Recommendation['category'];
    evidenceLinks: string[];
  }>;
  medicalDisclaimer: string;
};
```

### 1.12 `ApiError`

```typescript
/**
 * Standard error envelope returned by all endpoints.
 * Never contains stack traces, internal paths, or secrets.
 */
type ApiError = {
  /** Human-readable, safe error message. */
  error: string;

  /** Machine-readable error code. */
  code:
    | 'VALIDATION_ERROR'
    | 'INVALID_COORDS'
    | 'PROFILE_NOT_FOUND'
    | 'RATE_LIMITED'
    | 'UPSTREAM_ERROR'
    | 'INTERNAL_ERROR'
    | 'CONSENT_REQUIRED';

  /** Field name when a specific input failed validation. */
  field?: string;

  /** Array of field-level errors for multi-field validation. */
  details?: Array<{ field: string; message: string }>;
};
```

---

## 2. Zod Schema Notes

Zod schemas enforce runtime validation at every external boundary:

| File | Schemas |
|---|---|
| `server/routes/*.ts` | Inline `.strict()` Zod schemas validating query params and JSON request bodies on every endpoint |
| `server/validation/aiResponse.ts` | `AIResponseSchema` & `AIRecommendationSchema` — validates raw Gemini output |
| `server/validation/env.ts` | `EnvSchema` — validates startup environment variables with safe defaults |
| `server/services/openMeteo.ts` | `OpenMeteoResponseSchema` — safely parses Open-Meteo JSON including nullable/missing pollutants |

**Conventions:**
- Use `z.strict()` on request bodies to reject unexpected fields.
- Use `z.enum()` for all union-type fields (action IDs, categories, modes).
- Use `.transform()` for coordinate rounding (2 decimal places) and unit conversion.
- Use `.refine()` for cross-field validations (e.g., `sensitivity` cannot contain `'none'` with other values).
- Infer TypeScript types from Zod: `type X = z.infer<typeof XSchema>`.

---

## 3. API Contract — `GET /api/air-quality`

### Overview

| Property | Value |
|---|---|
| **Method** | `GET` |
| **Route** | `/api/air-quality` |
| **Purpose** | Fetch current + 5-day hourly forecast air-quality data for a location |
| **Auth** | None (public endpoint) |

### Request Schema

**Query parameters:**

| Param | Type | Required | Validation |
|---|---|---|---|
| `lat` | number | Yes | -90 to 90, rounded to 2 decimal places server-side |
| `lon` | number | Yes | -180 to 180, rounded to 2 decimal places server-side |

```typescript
// Zod
const AirQualityQuerySchema = z.object({
  lat: z.coerce.number().min(-90).max(90),
  lon: z.coerce.number().min(-180).max(180),
});
```

### Response Schema (200 OK)

```json
{
  "current": {
    "timestamp": "2026-11-29T06:30:00+05:30",
    "pm25": 182.4,
    "pm10": 298.1,
    "no2": 45.2,
    "o3": 12.8,
    "co": 1200,
    "dust": 55.0,
    "aqi": 285,
    "aqiCategory": "poor",
    "dominantPollutant": "pm25",
    "grapStage": "stage_1",
    "usAqi": 234,
    "europeanAqi": 95,
    "source": "open-meteo"
  },
  "forecast": [
    {
      "time": "2026-11-29T07:00:00+05:30",
      "pm25": 190.2,
      "pm10": 305.0,
      "no2": 48.1,
      "o3": 11.5,
      "co": 1250,
      "aqi": 295,
      "aqiCategory": "poor"
    }
  ],
  "cachedAt": "2026-11-29T06:25:00+05:30",
  "expiresAt": "2026-11-29T06:40:00+05:30"
}
```

### Error Responses

| Status | Code | Condition | Body |
|---|---|---|---|
| 400 | `INVALID_COORDS` | `lat` or `lon` missing or out of range | `{ "error": "Invalid coordinates. lat: -90 to 90, lon: -180 to 180.", "code": "INVALID_COORDS" }` |
| 429 | `RATE_LIMITED` | Exceeded rate limit | `{ "error": "Too many requests. Please try again shortly.", "code": "RATE_LIMITED" }` |
| 502 | `UPSTREAM_ERROR` | Open-Meteo unreachable and no cache | `{ "error": "Air quality data temporarily unavailable. Please try again in a few minutes.", "code": "UPSTREAM_ERROR" }` |

### Caching Behavior

- **Key:** `aq:${lat.toFixed(2)},${lon.toFixed(2)}`
- **TTL:** 15 minutes (configurable via internal constant)
- **Cache hit:** Return cached data immediately. `cachedAt` reflects original fetch time.
- **Cache miss:** Fetch from Open-Meteo → normalize → compute CPCB AQI → cache → return.
- **Upstream failure + stale cache:** Return stale cache with `cachedAt` timestamp (client shows "last updated X minutes ago").
- **Upstream failure + no cache:** Return 502.

### Rate Limiting

- **Window:** `RATE_LIMIT_WINDOW_MS` (default 60,000 ms)
- **Max requests:** `RATE_LIMIT_MAX_REQUESTS` (default 30)
- **Scope:** Per IP address
- **Response headers:** `X-RateLimit-Limit`, `X-RateLimit-Remaining`, `Retry-After`

### Security Considerations

- Open-Meteo requires no API key — no secret exposure risk.
- Coordinates are rounded to 2 decimal places to reduce cache-busting and approximate location precision (~1.1 km).
- Raw Open-Meteo errors are never forwarded to the client.

---

## 4. API Contract — `POST /api/profile`

### Overview

| Property | Value |
|---|---|
| **Method** | `POST` |
| **Route** | `/api/profile` |
| **Purpose** | Create a new household profile |
| **Auth** | None |

### Request Schema

```json
{
  "location": {
    "label": "Dwarka, Delhi",
    "latitude": 28.5921,
    "longitude": 77.0460
  },
  "members": [
    {
      "ageGroup": "child",
      "sensitivity": ["asthma"],
      "outdoorExposure": "medium"
    },
    {
      "ageGroup": "older_adult",
      "sensitivity": ["copd"],
      "outdoorExposure": "low"
    }
  ],
  "schoolOrWorkTime": "08:00",
  "availableResources": {
    "hepaPurifier": true,
    "n95Masks": true,
    "car": true,
    "publicTransportAccess": true
  },
  "preferredLanguage": "en",
  "consentGiven": true
}
```

```typescript
// Zod
const CreateProfileSchema = z.object({
  location: z.object({
    label: z.string().min(1).max(200).trim(),
    latitude: z.number().min(-90).max(90),
    longitude: z.number().min(-180).max(180),
  }),
  members: z.array(HouseholdMemberSchema).min(1).max(10),
  schoolOrWorkTime: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/).optional(),
  availableResources: z.object({
    hepaPurifier: z.boolean(),
    n95Masks: z.boolean(),
    car: z.boolean(),
    publicTransportAccess: z.boolean(),
  }),
  preferredLanguage: z.enum(['en', 'hi']),
  consentGiven: z.literal(true, {
    errorMap: () => ({ message: 'Consent is required to store health-related data.' }),
  }),
}).strict();
```

### Validation Rules

- `members` array: 1–10 items.
- Each member's `sensitivity` array: if `'none'` is present, no other values allowed.
- `consentGiven` must be `true` — rejected with 400 and `CONSENT_REQUIRED` otherwise.
- `location.label` trimmed and capped at 200 characters.
- `schoolOrWorkTime` must match `HH:MM` 24-hour format.

### Response Schema (201 Created)

```json
{
  "profile": {
    "id": "prof_a1b2c3d4",
    "location": { "label": "Dwarka, Delhi", "latitude": 28.59, "longitude": 77.05 },
    "members": [ ... ],
    "schoolOrWorkTime": "08:00",
    "availableResources": { ... },
    "preferredLanguage": "en",
    "consentGiven": true,
    "createdAt": "2026-11-29T06:30:00Z"
  }
}
```

### Error Responses

| Status | Code | Condition |
|---|---|---|
| 400 | `VALIDATION_ERROR` | Invalid fields (details array lists each) |
| 400 | `CONSENT_REQUIRED` | `consentGiven` is not `true` |
| 429 | `RATE_LIMITED` | Exceeded limit |

### Caching / Rate Limit / Security

- **Caching:** None — profiles are mutable.
- **Rate limit:** 20 requests per IP per window.
- **Security:** No PII collected (no names, emails, addresses). Sensitivity data stored in-memory only. Profile IDs are opaque random strings.

---

## 5. API Contract — `GET /api/profile/:id`

| Property | Value |
|---|---|
| **Method** | `GET` |
| **Route** | `/api/profile/:id` |
| **Purpose** | Retrieve a household profile |

### Request Schema

| Param | Type | Validation |
|---|---|---|
| `id` (path) | string | Must match `prof_` prefix + alphanumeric |

### Response Schema (200 OK)

```json
{ "profile": { ... HouseholdProfile ... } }
```

### Error Responses

| Status | Code | Condition |
|---|---|---|
| 404 | `PROFILE_NOT_FOUND` | No profile with this ID exists |

### Also: `DELETE /api/profile/:id`

Same route, `DELETE` method. Returns `{ "deleted": true }` or 404.

---

## 6. API Contract — `POST /api/plan`

### Overview

| Property | Value |
|---|---|
| **Method** | `POST` |
| **Route** | `/api/plan` |
| **Purpose** | Generate a Daily Protection Plan (GenAI + deterministic fallback) |
| **Auth** | None |

### Request Schema

```json
{
  "profileId": "prof_a1b2c3d4",
  "latitude": 28.5921,
  "longitude": 77.0460
}
```

```typescript
const PlanRequestSchema = z.object({
  profileId: z.string().startsWith('prof_'),
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180),
}).strict();
```

### Response Schema (200 OK)

```json
{
  "plan": {
    "id": "plan_x1y2z3",
    "generatedAt": "2026-11-29T06:35:00Z",
    "locationLabel": "Dwarka, Delhi",
    "aqiCategory": "poor",
    "currentAqi": 285,
    "grapStage": "stage_1",
    "recommendations": [
      {
        "id": "rec_001",
        "actionId": "choose_covered_commute",
        "timeWindow": "7:00 AM – 8:30 AM",
        "title": "Use covered commute for school",
        "action": "Take the car or auto-rickshaw instead of walking. Avoid waiting at open bus stops for more than 5 minutes.",
        "reason": "PM₂.₅ is at 182 µg/m³, which is 12× the WHO 24-hour guideline. Children with asthma face elevated risk during morning temperature inversions.",
        "impact": "Reduces direct PM₂.₅ inhalation by approximately 50–70% compared to walking along main roads.",
        "confidence": "high",
        "category": "commute",
        "evidenceLinks": [
          "https://cpcb.nic.in/AQI_Bulletin.html"
        ]
      }
    ],
    "medicalDisclaimer": "This is general air-quality guidance based on publicly available data and published safety standards. It is not a substitute for professional medical advice.",
    "source": "ai"
  }
}
```

### Error Responses

| Status | Code | Condition |
|---|---|---|
| 400 | `VALIDATION_ERROR` | Invalid or missing fields |
| 404 | `PROFILE_NOT_FOUND` | `profileId` not found in store |
| 429 | `RATE_LIMITED` | Exceeded AI endpoint limit |
| 502 | `UPSTREAM_ERROR` | Both Gemini and Open-Meteo failed with no cache |

### Internal Flow

```
1. Validate request (Zod)
2. Load profile from store (or 404)
3. Fetch air quality (cache-first)
4. Build RiskContext (riskEngine)
5. Generate baseline recommendations (deterministic)
6. Attempt GenAI personalization:
   a. Build prompt (promptTemplates — sanitized, no PII)
   b. Call Gemini (aiClient — structured output, 15s timeout)
   c. Validate response (aiResponse Zod schema)
   d. Semantic checks (action–AQI consistency, no fabricated data)
7. If validation passes → return AI plan (source: 'ai')
8. If validation fails → return baseline plan (source: 'deterministic')
```

### Caching Behavior

- Plan responses are **not** cached — each request generates a fresh plan.
- Underlying air-quality data is cached (see §3).

### Rate Limiting

- **Stricter limit:** 10 requests per IP per window (AI endpoints are expensive).

### Security Considerations

- Profile data is **never** forwarded raw to Gemini. Only sanitized `RiskContext` fields are sent.
- GenAI API key is used server-side only.
- If the Gemini call fails or returns invalid output, the user still gets a useful deterministic plan.

---

## 7. API Contract — `POST /api/indoor-advice`

### Overview

| Property | Value |
|---|---|
| **Method** | `POST` |
| **Route** | `/api/indoor-advice` |
| **Purpose** | Calculate purifier sizing (EPA CADR rule) + clean-room + ventilation advice |
| **Auth** | None |

### Request Schema

```json
{
  "roomLength": 12,
  "roomWidth": 10,
  "unit": "feet",
  "hasPurifier": true,
  "purifierCADR": 100,
  "latitude": 28.5921,
  "longitude": 77.0460
}
```

```typescript
const IndoorAdviceRequestSchema = z.object({
  roomLength: z.number().positive().max(100),
  roomWidth: z.number().positive().max(100),
  unit: z.enum(['feet', 'metres']),
  hasPurifier: z.boolean(),
  purifierCADR: z.number().positive().optional(),
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180),
}).strict().refine(
  (data) => !data.hasPurifier || data.purifierCADR !== undefined,
  { message: 'purifierCADR is required when hasPurifier is true', path: ['purifierCADR'] }
);
```

### Validation Rules

- `roomLength` and `roomWidth`: > 0, ≤ 100 feet (or ≤ 30 metres — enforced post-conversion).
- If `hasPurifier` is `true`, `purifierCADR` must be present and positive.
- `latitude`/`longitude` required for ventilation window forecast lookup.

### Response Schema (200 OK)

```json
{
  "advice": {
    "roomAreaSqFt": 120,
    "recommendedCADR": 80,
    "userCADR": 100,
    "purifierStatus": "adequate",
    "cleanRoomTips": [
      "Choose a room with the fewest external windows and doors",
      "Close and seal all windows during Poor+ AQI — use damp towels for gaps",
      "Keep the room door closed while the purifier runs",
      "Place the purifier centrally, away from walls"
    ],
    "ventilationWindow": {
      "start": "2026-11-29T11:00:00+05:30",
      "end": "2026-11-29T13:00:00+05:30",
      "expectedAqi": 155
    },
    "indoorSourceWarnings": [
      "Avoid incense (agarbatti), candles, and dhoop during high-pollution days",
      "Use kitchen exhaust fan or chimney while cooking",
      "Do not smoke indoors",
      "Avoid dry sweeping — use damp mopping instead"
    ],
    "lowCostAlternatives": [],
    "limitations": [
      "Air filtration reduces but does not eliminate particle exposure",
      "CADR effectiveness depends on room sealing quality",
      "These recommendations are based on EPA general guidance, not site-specific measurements"
    ],
    "disclaimer": "This guidance is based on US EPA recommendations for portable air cleaners. It is not a substitute for professional advice."
  }
}
```

**When `hasPurifier` is `false`:** `purifierStatus` = `"no_purifier"`, `lowCostAlternatives` is populated, `userCADR` is omitted.

### Error Responses

| Status | Code | Condition |
|---|---|---|
| 400 | `VALIDATION_ERROR` | Invalid dimensions, missing CADR when purifier = true |
| 429 | `RATE_LIMITED` | Exceeded limit |

### Caching / Rate Limit

- **Caching:** None — inputs vary per request.
- **Rate limit:** 30 per IP per window (data endpoint, no AI call).

---

## 8. API Contract — `POST /api/emission-alternatives`

### Overview

| Property | Value |
|---|---|
| **Method** | `POST` |
| **Route** | `/api/emission-alternatives` |
| **Purpose** | Calculate low-emission transport alternatives with CO₂e savings |

### Request Schema

```json
{
  "currentMode": "petrol_car",
  "distanceKm": 6,
  "tripPurpose": "grocery shopping",
  "currentAqi": 285,
  "aqiCategory": "poor"
}
```

```typescript
const EmissionRequestSchema = z.object({
  currentMode: z.enum([
    'walking', 'cycling', 'public_transport', 'carpool',
    'ev', 'petrol_car', 'diesel_car', 'two_wheeler',
  ]),
  distanceKm: z.number().positive().max(500),
  tripPurpose: z.string().min(1).max(200).trim(),
  currentAqi: z.number().int().min(0).max(999),
  aqiCategory: AqiCategorySchema,
}).strict();
```

### Response Schema (200 OK)

```json
{
  "alternatives": [
    {
      "currentMode": "petrol_car",
      "suggestedMode": "public_transport",
      "distanceKm": 6,
      "estimatedCo2eCurrentKg": 1.15,
      "estimatedCo2eSuggestedKg": 0.24,
      "estimatedCo2eSavedKg": 0.91,
      "estimatedFuelSavedLiters": 0.50,
      "assumptions": [
        "Petrol car: 192 g CO₂e/km (avg mid-size, 12 km/L, IPCC defaults)",
        "Delhi Metro: 40 g CO₂e/passenger-km (published data)",
        "Includes estimated 1 km walk to/from station"
      ],
      "safetyNote": "Walking/cycling suppressed — AQI is 285 (Poor). Short walks to transit stops are acceptable with an N95 mask."
    },
    {
      "currentMode": "petrol_car",
      "suggestedMode": "carpool",
      "distanceKm": 6,
      "estimatedCo2eCurrentKg": 1.15,
      "estimatedCo2eSuggestedKg": 0.58,
      "estimatedCo2eSavedKg": 0.57,
      "estimatedFuelSavedLiters": 0.25,
      "assumptions": [
        "Petrol car: 192 g CO₂e/km (solo)",
        "Carpool: 96 g CO₂e/km (2 occupants, same vehicle)"
      ]
    }
  ]
}
```

### AQI Safety Gate Logic

| AQI Category | Walking/Cycling | Safety Note |
|---|---|---|
| Good / Satisfactory / Moderate (≤ 200) | ✅ Suggested when distance is appropriate | None |
| Poor (201–300) | ❌ Suppressed | "Walking/cycling not recommended — AQI is {aqi} (Poor)." |
| Very Poor (301–400) | ❌ Suppressed | "Outdoor activity not recommended — AQI is {aqi} (Very Poor). Use covered transport." |
| Severe / Severe+ (401+) | ❌ Suppressed | "Minimize all outdoor exposure — AQI is {aqi} (Severe). Delay non-essential travel." |

### Error Responses

| Status | Code | Condition |
|---|---|---|
| 400 | `VALIDATION_ERROR` | Invalid mode, negative distance, etc. |
| 429 | `RATE_LIMITED` | Exceeded limit |

### Caching / Rate Limit

- **Caching:** None.
- **Rate limit:** 30 per IP per window.

---

## 9. API Contract — `POST /api/community-advisory`

### Overview

| Property | Value |
|---|---|
| **Method** | `POST` |
| **Route** | `/api/community-advisory` |
| **Purpose** | Generate a shareable community advisory (GenAI + deterministic fallback) |

### Request Schema

```json
{
  "communityName": "Green Valley Society, Sector 50",
  "latitude": 28.5700,
  "longitude": 77.3500,
  "audience": "families",
  "customNote": "School sports day is postponed to next week."
}
```

```typescript
const CommunityAdvisoryRequestSchema = z.object({
  communityName: z.string().min(1).max(200).trim(),
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180),
  audience: z.enum(['families', 'elderly', 'schools', 'outdoor_workers']),
  customNote: z.string().max(500).trim().optional(),
}).strict();
```

### Response Schema (200 OK)

```json
{
  "advisory": {
    "id": "adv_m1n2o3",
    "communityName": "Green Valley Society, Sector 50",
    "generatedAt": "2026-11-29T07:00:00Z",
    "audience": "families",
    "locationLabel": "Sector 50, Noida",
    "aqiCategory": "severe",
    "currentAqi": 410,
    "advisoryText": "🏠 Green Valley Society, Sector 50 — Air Quality Advisory\n📊 AQI: 410 (Severe) | GRAP Stage III\n\n⏰ Avoid all outdoor activity. Essential outings only with N95 masks.\n🏡 Keep windows closed. Run air purifiers where available.\n👶👴 Children, elderly, and those with breathing conditions should stay indoors.\n🌬️ Ventilation window: 11 AM–1 PM (forecast improvement).\n🚗 Minimize vehicle use. Avoid idling.\n\nSchool sports day is postponed to next week.\n\n⚕️ This is general guidance, not medical advice. Consult a doctor for health concerns.\n📡 Source: AarogyaAir via Open-Meteo & CPCB guidelines",
    "characterCount": 612,
    "medicalDisclaimer": "This is general guidance, not medical advice. Consult a doctor for health concerns.",
    "source": "ai"
  }
}
```

### Privacy Validation

Before returning, the server verifies the advisory text does **not** contain:
- Any member names from stored profiles.
- Specific apartment/house numbers.
- Phone numbers (regex check).
- Specific medical conditions of identifiable individuals.

### Error Responses

| Status | Code | Condition |
|---|---|---|
| 400 | `VALIDATION_ERROR` | Invalid fields |
| 429 | `RATE_LIMITED` | Exceeded limit (AI endpoint rate) |

### Rate Limiting

- **Stricter limit:** 10 per IP per window (AI endpoint).

---

## 10. API Contract — `GET /api/health`

### Overview

| Property | Value |
|---|---|
| **Method** | `GET` |
| **Route** | `/api/health` |
| **Purpose** | Health check for monitoring and readiness |

### Response Schema (200 OK)

```json
{
  "status": "ok",
  "timestamp": "2026-11-29T07:00:00Z",
  "version": "1.0.0",
  "uptime": 3600,
  "services": {
    "openMeteo": "up",
    "genai": "up",
    "profileStore": "up"
  }
}
```

**Service status values:** `"up"` | `"degraded"` | `"down"`

- `openMeteo`: `"up"` if the last fetch succeeded; `"degraded"` if serving stale cache; `"down"` if unreachable with no cache.
- `genai`: `"up"` if `GENAI_API_KEY` is set and the last call succeeded; `"degraded"` if the last call failed (fallback active); `"down"` if no key configured.
- `profileStore`: Always `"up"` for in-memory store.

### Rate Limiting

- Exempt from rate limiting (monitoring endpoint).

### Security

- Does not expose environment variable values, internal paths, or IP addresses.

---

## 11. Shared Error Envelope

All error responses use a consistent shape:

```typescript
// Returned to the client
type ApiErrorResponse = {
  error: string;
  code: string;
  field?: string;
  details?: Array<{ field: string; message: string }>;
};
```

**Error codes registry:**

| Code | HTTP | Meaning |
|---|---|---|
| `VALIDATION_ERROR` | 400 | One or more request fields failed Zod validation |
| `INVALID_COORDS` | 400 | Latitude or longitude out of range |
| `CONSENT_REQUIRED` | 400 | `consentGiven` is not `true` |
| `PROFILE_NOT_FOUND` | 404 | No profile matches the requested ID |
| `RATE_LIMITED` | 429 | Too many requests from this IP |
| `UPSTREAM_ERROR` | 502 | External API (Open-Meteo or Gemini) is unreachable |
| `INTERNAL_ERROR` | 500 | Unexpected server error (details never exposed) |

---

## 12. Emission Factor Reference Table

All CO₂e factors used by `emissionCalculator.ts`. Hardcoded, documented, and shown in expandable assumptions on the frontend.

| Mode | CO₂e (g/km) | Fuel (L/km) | Basis |
|---|---|---|---|
| Petrol car (solo) | 192 | 0.083 | IPCC defaults; avg mid-size car at 12 km/L |
| Diesel car (solo) | 171 | 0.071 | IPCC defaults; avg at 14 km/L |
| Two-wheeler (100cc) | 60 | 0.033 | Avg scooter/motorcycle at 30 km/L |
| Carpool (petrol, 2 pax) | 96 | 0.042 | Petrol car / 2 |
| Carpool (petrol, 3 pax) | 64 | 0.028 | Petrol car / 3 |
| Bus (public) | 68 | — | Per-passenger-km; Indian urban bus avg |
| Metro (Delhi) | 40 | — | Delhi Metro published energy data |
| EV car | 50 | — | India grid average emission factor |
| Walking | 0 | 0 | — |
| Cycling | 0 | 0 | — |

**Idle emissions:** ~15 g CO₂/min for a mid-size petrol car idling.

---

## 13. CPCB AQI Breakpoint Tables

Used by `aqiMapper.ts` to compute sub-indices via linear interpolation.

### PM₂.₅ (24-hour average, µg/m³)

| AQI Lo | AQI Hi | Conc. Lo | Conc. Hi | Category |
|---|---|---|---|---|
| 0 | 50 | 0 | 30 | Good |
| 51 | 100 | 31 | 60 | Satisfactory |
| 101 | 200 | 61 | 90 | Moderate |
| 201 | 300 | 91 | 120 | Poor |
| 301 | 400 | 121 | 250 | Very Poor |
| 401 | 500 | 251 | 380+ | Severe / Severe+ |

### PM₁₀ (24-hour average, µg/m³)

| AQI Lo | AQI Hi | Conc. Lo | Conc. Hi |
|---|---|---|---|
| 0 | 50 | 0 | 50 |
| 51 | 100 | 51 | 100 |
| 101 | 200 | 101 | 250 |
| 201 | 300 | 251 | 350 |
| 301 | 400 | 351 | 430 |
| 401 | 500 | 431 | 510+ |

### NO₂ (24-hour average, µg/m³)

| AQI Lo | AQI Hi | Conc. Lo | Conc. Hi |
|---|---|---|---|
| 0 | 50 | 0 | 40 |
| 51 | 100 | 41 | 80 |
| 101 | 200 | 81 | 180 |
| 201 | 300 | 181 | 280 |
| 301 | 400 | 281 | 400 |
| 401 | 500 | 401 | 500+ |

### O₃ (8-hour average, µg/m³)

| AQI Lo | AQI Hi | Conc. Lo | Conc. Hi |
|---|---|---|---|
| 0 | 50 | 0 | 50 |
| 51 | 100 | 51 | 100 |
| 101 | 200 | 101 | 168 |
| 201 | 300 | 169 | 208 |
| 301 | 400 | 209 | 748 |
| 401 | 500 | 749 | 940+ |

### CO (8-hour max, mg/m³)

| AQI Lo | AQI Hi | Conc. Lo | Conc. Hi |
|---|---|---|---|
| 0 | 50 | 0 | 1.0 |
| 51 | 100 | 1.1 | 2.0 |
| 101 | 200 | 2.1 | 10 |
| 201 | 300 | 10.1 | 17 |
| 301 | 400 | 17.1 | 34 |
| 401 | 500 | 34.1 | 46+ |

> **Note:** These breakpoints are from CPCB published standards. Values above the top of the Severe range are extrapolated linearly for Severe+. The `aqiMapper.ts` implementation must handle concentrations above the last breakpoint gracefully.
