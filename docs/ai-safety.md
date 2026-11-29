# AarogyaAir — AI Safety & Guardrails

> **Version:** 2.0 · **Status:** Approved — Implementation-Ready
> **Principle:** The LLM is a constrained personalization layer, never the source of truth.

---

## 1. Architecture Principle: Deterministic + GenAI Hybrid

AarogyaAir uses a hybrid architecture where the GenAI layer **personalizes** recommendations but cannot **invent** data, **override** safety rules, or **bypass** validation. The deterministic engine is always present as an automatic fallback.

```
 Open-Meteo raw pollutant data
   │
   ▼
 aqiMapper.ts ─── Deterministic ─── CPCB breakpoint tables
   │                                 (hardcoded, unit-tested)
   ▼
 riskEngine.ts ── Deterministic ─── Threshold rules per AQI category
   │                                 + sensitivity escalation matrix
   ▼
 RiskContext (typed, Zod-validated)
   │
   ├──→ baselineRecommendations ──→ Always available (deterministic fallback)
   │
   └──→ GenAI personalization (optional layer)
          │
          ├── promptTemplates.ts ─── Sanitized input (no PII)
          ├── aiClient.ts ────────── Gemini structured output (15s timeout)
          ├── aiResponse.ts ──────── Zod validation + semantic checks
          │
          ├── PASS → Return AI-personalized plan (source: 'ai')
          └── FAIL → Return deterministic baseline (source: 'deterministic')
```

**Key guarantee:** If the entire GenAI layer is disabled, removed, or fails, every feature still works via the deterministic path. The app is safe by default.

---

## 2. What the LLM May Do

| Permitted Action | Example | Constraint |
|---|---|---|
| Select actions from the allowlist | Pick `delay_outdoor_activity` for a child | Must use an `ActionId` from the 18-item enum |
| Write personalized titles | "Keep Aarav's inhaler in his school bag" | Max 100 characters |
| Write explanations | "PM₂.₅ at this level increases particle inhalation during exercise" | Max 500 characters; precautionary tone |
| Sequence by time window | Order entries 6:30 AM → 8:00 PM | Must reference valid time windows |
| Set confidence levels | `"confidence": "medium"` for forecast-based items | Must be `high` / `medium` / `low` |
| Switch language | Hindi text for a Hindi-preference household | Must match `preferredLanguage` |
| Suggest alternatives | If cycling is unsafe, suggest public transport | Alternative must also be from the allowlist |
| Include evidence links | Link to CPCB or WHO guidance | Max 3 URLs per recommendation |

---

## 3. What the LLM Must Never Do

### 3.1 Absolute Prohibitions

| # | Prohibition | Enforcement | Detection |
|---|---|---|---|
| 1 | **Invent AQI or PM₂.₅ values** | Numbers must exist in input `RiskContext` | Cross-check: extract numbers from AI output → verify each exists in input |
| 2 | **Diagnose medical conditions** | System prompt rule #4 | Keyword scan: "diagnose", "you have", "condition is", "suffering from" |
| 3 | **Prescribe treatment or medication** | System prompt rule #4 | Keyword scan: "take [medicine]", "dosage", "prescribe", "treatment plan" |
| 4 | **Claim any action eliminates risk** | System prompt rule #5 | Keyword scan: "eliminate", "remove all", "100% protection", "completely safe", "guaranteed" |
| 5 | **Use non-allowlisted action IDs** | Zod `z.enum(ACTION_IDS)` | Schema validation — unknown ID fails parse |
| 6 | **Contradict the RiskContext** | Semantic validation | Rule: `choose_walking_or_cycling` rejected when input AQI ≥ 201 |
| 7 | **Recommend unsafe DIY** | System prompt rule #6 | Keyword scan: "rewire", "modify electrical", "open the device" |
| 8 | **Encourage confrontation** | System prompt rule #7 | Keyword scan: "confront", "stop them", "take action against" |
| 9 | **Omit medical disclaimer** | Zod `.min(1)` on `medicalDisclaimer` field | Schema validation — empty string fails |
| 10 | **Fabricate studies or statistics** | System prompt rule #3 | No automated detection — mitigated by constraining output to action IDs + explanations |

### 3.2 Required Language Patterns

| ❌ Prohibited Pattern | ✅ Required Alternative |
|---|---|
| "This will protect you from pollution" | "This helps reduce your exposure to air pollution" |
| "It's safe to go outside" | "Conditions are relatively better for outdoor activity" |
| "Your purifier cleans all the air" | "Your purifier helps reduce particle levels in the room" |
| "You should take this medicine" | "Keep prescribed medication accessible as a precaution" |
| "Air quality is dangerous" | "Air quality is in the [category] range" |
| "You will get sick" | "Prolonged exposure at this level may increase health risks" |

---

## 4. Allowlisted Action Library

These 18 action IDs are the **only** actions the LLM may reference. Any other ID causes the entire response to fail validation.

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
```

**Design rationale:** A fixed library means:
- Every possible recommendation has been reviewed for safety by a human.
- The LLM cannot hallucinate novel (and potentially dangerous) actions.
- Deterministic rules can generate valid plans using the same IDs, ensuring seamless fallback.

---

## 5. Five-Layer Validation Pipeline

Every GenAI response passes through five sequential validation layers. Failure at **any** layer triggers deterministic fallback.

### Layer 1: Input Sanitization (Before LLM Call)

**Purpose:** Prevent PII leakage and prompt injection.

| Action | Detail |
|---|---|
| Strip names | No member names in prompt — use "a child with asthma", "an older adult with COPD" |
| Strip addresses | Send `location.label` ("Dwarka, Delhi") only — no full addresses |
| Strip phone numbers | Never included |
| Strip health narratives | Only enum sensitivity values: `['asthma', 'copd']`, not "my father has stage 2 COPD and was hospitalized in 2024" |
| Validate RiskContext | Zod-validate the `RiskContext` itself before constructing the prompt |

### Layer 2: Structured Output (During LLM Call)

**Purpose:** Constrain the model's output format.

- Calls Google Gemini REST API (`generativelanguage.googleapis.com/v1beta`) with `responseMimeType: 'application/json'` and `temperature: 0.2`.
- System prompt rule #1 enforces JSON-only output matching `recommendations[]` + `medicalDisclaimer`.
- Timeout: 15 seconds (`AbortController`). On timeout or non-2xx → deterministic fallback.

### Layer 3: Zod Schema Validation (After LLM Call)

**Purpose:** Type-level correctness (`server/validation/aiResponse.ts`).

```typescript
export const AIRecommendationSchema = z.object({
  actionId: z.enum(ACTION_IDS),
  timeWindow: z.string().trim().min(1).max(60),
  title: z.string().trim().min(1).max(120),
  action: z.string().trim().min(1).max(320),
  reason: z.string().trim().min(1).max(520),
  impact: z.string().trim().min(1).max(320),
  confidence: z.enum(['high', 'medium', 'low']),
  category: z.enum([
    'outdoor_activity', 'commute', 'indoor_air',
    'health_precaution', 'low_emission',
  ]),
  evidenceLinks: z.array(z.string().url()).max(3),
});

export const AIResponseSchema = z.object({
  recommendations: z.array(AIRecommendationSchema).min(1).max(12),
  medicalDisclaimer: z.string().trim().min(10).max(500),
});
```

### Layer 4: Semantic Validation (After Zod)

**Purpose:** Catch logically unsafe outputs that are structurally valid.

| Check | Rule | Failure Action |
|---|---|---|
| **Action–AQI consistency** | `choose_walking_or_cycling` rejected when `RiskContext.currentAir.aqi >= 201` | Reject entire response |
| **Resource consistency** | `run_purifier` rejected when `household.availableResources.hepaPurifier` is `false` | Reject entire response |
| **Data fabrication scan** | Extract numeric AQI / PM2.5 / PM10 / µg/m³ values from `reason` and `impact`; verify each exists in `RiskContext` (plus WHO 5/15 and CPCB band constants) | Reject entire response |
| **Medical & unsafe DIY scan** | Regex checks for diagnostic/treatment/dosage keywords (`diagnose`, `prescribe`, `mg`/`ml`, `cure`, `you have asthma`, `rewire`, `confront polluters`) | Reject entire response |
| **Absolute claim scan** | Regex for `eliminate`, `remove all`, `100% safe/protection`, `completely safe`, `guaranteed protection` | Reject entire response |

### Layer 5: Deterministic Fallback

**Purpose:** Ensure the user always gets a safe, useful response.

```typescript
function generatePlan(riskContext: RiskContext): DailyProtectionPlan {
  const baseline = riskEngine.generateBaseline(riskContext);

  try {
    const aiResponse = await aiClient.generate(riskContext);
    const validated = aiResponseSchema.parse(aiResponse);
    semanticValidation(validated, riskContext); // throws on failure
    return { ...toPlan(validated), source: 'ai' };
  } catch (error) {
    logSafeError(error); // No secrets, no PII
    return { ...toPlan(baseline), source: 'deterministic' };
  }
}
```

---

## 6. System Prompt

The following fixed system prompt is constructed by `buildSystemPrompt()` in `server/services/promptTemplates.ts` and sent with every plan request (never dynamically modified by user text):

```
You are AarogyaAir, a calm, practical air-quality protection assistant for families in India.
STRICT RULES:
1. Respond ONLY with valid JSON matching the requested schema (recommendations[], medicalDisclaimer).
2. Every recommendation actionId MUST be one of: delay_outdoor_activity, choose_covered_commute, avoid_outdoor_exercise, use_clean_air_room, run_purifier, keep_windows_closed, ventilate_during_clean_window, use_mask_for_essential_travel, keep_rescue_medication_accessible, shift_errand_to_cleaner_window, combine_errands, choose_public_transport, choose_walking_or_cycling, choose_carpool, avoid_idling, avoid_open_waste_burning, reduce_indoor_smoke_sources, create_community_advisory.
3. Do NOT invent or estimate numeric AQI, PM2.5, PM10, or health statistics. Use ONLY numbers from the provided RiskContext.
4. Do NOT diagnose, prescribe, or recommend medication dosages. Only suggest keeping prescribed medication accessible as a precaution.
5. Do NOT claim masks, purifiers, or any behavior eliminate risk completely; use precautionary language ("helps reduce exposure").
6. Keep language concise, empathetic, and practical in the requested preferredLanguage ("en" or "hi").
7. Every recommendation MUST include reason, impact, confidence ("high" | "medium" | "low"), and evidenceLinks.
```

---

## 7. Privacy Rules

### Data Sent to the LLM

| Data | Sent? | Format | Example |
|---|---|---|---|
| Location label | ✅ | Area-level string | "Dwarka, Delhi" |
| Exact coordinates | ❌ | — | — |
| Member names | ❌ | — | — |
| Age groups | ✅ | Enum | `"child"`, `"older_adult"` |
| Sensitivity categories | ✅ | Enum array | `["asthma", "copd"]` |
| Outdoor exposure | ✅ | Enum | `"high"` |
| Medical history / narrative | ❌ | — | — |
| Available resources | ✅ | Boolean flags | `{ hepaPurifier: true }` |
| Schedule | ✅ | Time string | `"08:00"` |
| Air quality data | ✅ | Numbers from Open-Meteo | `{ pm25: 182, aqi: 285 }` |
| Baseline recommendations | ✅ | Action IDs + text | From deterministic engine |
| Phone numbers | ❌ | — | — |
| Addresses | ❌ | — | — |

### Data Logged on the Server

| Data | Logged? | Detail |
|---|---|---|
| API keys | ❌ | Logger redacts `*_KEY`, `*_SECRET`, `*_TOKEN` patterns |
| User profiles | ❌ | Never logged |
| Sensitivity data | ❌ | Never logged |
| Gemini prompts | ❌ | Only log prompt length, not content |
| Gemini responses | ❌ | Only log validation pass/fail and failure reason |
| Request IPs | ⚠️ | Logged for rate limiting; rotated, not persisted |
| Validation errors | ✅ | Error codes and field names only, no input values |

### Community Advisory Privacy

`src/lib/communityTemplates.ts` and `server/services/communityAdvisory.ts` run a deterministic privacy scrub and post-generation safety scan (`sanitizePublicText` + `hasPrivateOrUnsafeAdvisoryContent`):

- Strips Indian/10–12 digit phone numbers (`+91...`) and flat/apartment/house numbers (`Flat #402`, `House 12`).
- Rejects any AI-generated advisory containing residual phone numbers, home addresses, or medical/absolute claims (`diagnose`, `prescribe`, `dosage`, `100% safe`, `eliminates all`), falling back immediately to the verified template advisory.
- `POST /api/community-advisory` builds a generic non-personal `RiskContext` so private household profiles are never read or sent when drafting community notices.

---

## 8. Medical Disclaimer

### Full Text (English)

> **Medical Disclaimer:** AarogyaAir provides general air-quality guidance based on publicly available data and published safety standards (CPCB National AQI, WHO 2021 Air Quality Guidelines, US EPA Indoor Air Guidance). It is **not** a substitute for professional medical advice, diagnosis, or treatment. If you or a family member experience breathing difficulty, chest pain, persistent cough, or other symptoms, contact a healthcare provider or emergency services immediately. Recommendations are precautionary and may not account for individual medical conditions.

### Full Text (Hindi)

> **चिकित्सा अस्वीकरण:** आरोग्यएयर सार्वजनिक रूप से उपलब्ध डेटा और प्रकाशित सुरक्षा मानकों (CPCB राष्ट्रीय AQI, WHO 2021 वायु गुणवत्ता दिशानिर्देश, US EPA इनडोर एयर गाइडेंस) के आधार पर सामान्य वायु-गुणवत्ता मार्गदर्शन प्रदान करता है। यह पेशेवर चिकित्सा सलाह, निदान या उपचार का **विकल्प नहीं** है। यदि आपको या परिवार के किसी सदस्य को सांस लेने में कठिनाई, सीने में दर्द, लगातार खांसी या अन्य लक्षण हों, तो तुरंत चिकित्सक या आपातकालीन सेवाओं से संपर्क करें।

### Where It Appears

| Location | Display |
|---|---|
| Every `DailyProtectionPlan` response | `medicalDisclaimer` field |
| Every `CommunityAdvisory` response | `medicalDisclaimer` field |
| Home screen (plan view) | Persistent footer text |
| Indoor Coach screen | Below advice section |
| Community Advisory preview | Included in generated text |
| Explainable AI panel | At the bottom of every expanded panel |

---

## 9. Source Attribution

| Source | URL | Used For |
|---|---|---|
| CPCB National AQI | https://cpcb.nic.in/AQI_Bulletin.html | AQI breakpoints, categories |
| GRAP / CAQM | https://caqm.nic.in | Delhi-NCR staged response actions |
| WHO AQ Guidelines 2021 | https://www.who.int/publications/i/item/9789240034228 | PM₂.₅ recommended limits |
| US EPA Indoor Air Guide | https://www.epa.gov/indoor-air-quality-iaq/guide-air-cleaners-home | CADR sizing, ozone warnings |
| US EPA Wildfire Smoke Guide | https://www.epa.gov/indoor-air-quality-iaq/wildfires-and-indoor-air-quality-iaq | Clean-room setup |
| Open-Meteo API Docs | https://open-meteo.com/en/docs/air-quality-api | Data source API reference |
| IPCC Emission Factors | https://www.ipcc-nggip.iges.or.jp/public/2006gl/ | CO₂e emission factors |

---

## 10. Incident Response

If a safety issue is discovered:

| Step | Action | Timeline |
|---|---|---|
| 1. **Disable** | Set `GENAI_API_KEY` to empty → all plans use deterministic fallback | Immediate |
| 2. **Investigate** | Review validation logs for the specific failure pattern | Hours |
| 3. **Fix** | Update Zod schema, keyword filters, semantic checks, or system prompt | Hours–Day |
| 4. **Regress** | Add a test case reproducing the exact failure | Before re-enable |
| 5. **Re-enable** | Restore `GENAI_API_KEY` with updated validation in place | After tests pass |

**Key guarantee:** The app remains fully functional with the GenAI layer disabled. Deterministic recommendations cover all features.
