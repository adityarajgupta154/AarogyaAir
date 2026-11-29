# AarogyaAir — Product Requirements Document

> **Product:** AarogyaAir — Your Family's Winter Smog Copilot
> **Version:** 2.0 — Implementation-Ready
> **Status:** Approved
> **Last Updated:** 2026-11-29
> **Repository:** `aarogya-air` · Public · Single branch · < 10 MB

---

## Table of Contents

1. [Product Overview](#1-product-overview)
2. [Chosen Vertical & Persona](#2-chosen-vertical--persona)
3. [Problem Statement](#3-problem-statement)
4. [Target Users](#4-target-users)
5. [User Journeys](#5-user-journeys)
6. [Product Vision](#6-product-vision)
7. [Core Value Proposition](#7-core-value-proposition)
8. [Feature Requirements](#8-feature-requirements)
9. [Functional Requirements](#9-functional-requirements)
10. [Non-Functional Requirements](#10-non-functional-requirements)
11. [Data Model](#11-data-model)
12. [API Contracts](#12-api-contracts)
13. [AI Recommendation Logic](#13-ai-recommendation-logic)
14. [Recommendation Safety Rules](#14-recommendation-safety-rules)
15. [Indoor Air-Quality Logic](#15-indoor-air-quality-logic)
16. [Low-Emission Recommendation Logic](#16-low-emission-recommendation-logic)
17. [Community Advisory Logic](#17-community-advisory-logic)
18. [UI/UX Requirements](#18-uiux-requirements)
19. [Accessibility Requirements](#19-accessibility-requirements)
20. [Security & Privacy Requirements](#20-security--privacy-requirements)
21. [Testing Requirements](#21-testing-requirements)
22. [MVP Scope](#22-mvp-scope)
23. [Out-of-Scope Features](#23-out-of-scope-features)
24. [Assumptions](#24-assumptions)
25. [Success Metrics](#25-success-metrics)
26. [Risks & Mitigations](#26-risks--mitigations)
27. [Future Roadmap](#27-future-roadmap)

---

## 1. Product Overview

**Product Name:** AarogyaAir — Your Family's Winter Smog Copilot

**One-Line Pitch:** A GenAI-powered assistant that transforms raw air-quality data into practical, personalized daily protection plans for families and communities navigating severe winter smog in Indian cities.

**What It Does:** Given a user's location, household profile (ages, health sensitivities, schedule, available resources), and live air-quality conditions, AarogyaAir generates an actionable daily plan covering outdoor safety, indoor air management, low-emission routines, and community advisories — with a transparent explanation for every recommendation.

**How It Works:** A deterministic risk engine computes a strict `RiskContext` from live Open-Meteo data and household profiles. A constrained GenAI layer (Google Gemini) personalizes the plan using only an allowlisted action library, validated by Zod schemas. On any AI failure, the system falls back to deterministic rules automatically. The user never sees unvalidated AI output.

**Tech Stack:** React 19 + TypeScript + Vite (frontend), Node.js + Express 5 (backend), Tailwind CSS + Radix UI primitives (design system), TanStack Query v5 + React Context (state), Google Gemini REST API (GenAI), Open-Meteo (air data), Zod v4 (validation), Vitest + Playwright (testing).

---

## 2. Chosen Vertical & Persona

### Vertical

Families and local communities navigating severe winter smog and urban air pollution in Indian cities — primarily the Delhi-NCR region, but applicable to any Indian city with seasonal or chronic air-quality problems (Lucknow, Patna, Lahore-adjacent Punjab cities, Kanpur, Varanasi, Kolkata).

### Primary Persona: Meera — The Protective Parent

> **Meera, 36, Dwarka, Delhi.** Mother of two (ages 7 and 12; the younger child has mild asthma). Lives with her 68-year-old father-in-law who has early-stage COPD. Her husband commutes by car; she uses a mix of auto-rickshaw and metro. The family has an N95 mask supply and a mid-range air purifier in one bedroom, but isn't sure if it's adequate. During November–February, she checks AQI every morning but doesn't know what the numbers mean for her family's specific situation — especially for her asthmatic child's school commute and her father-in-law's morning walk.

**Meera needs:**
- A clear, trustworthy answer to "Is it safe for Aarav to go to school at 8 AM?"
- Guidance on when (not just whether) to run the purifier and in which room.
- A way to share a simple advisory with her housing society WhatsApp group.
- Practical alternatives she can actually do — not aspirational advice.

### Secondary Personas

| Persona | Description |
|---|---|
| **Ravi, 28, delivery worker** | Spends 8–10 hours outdoors on a two-wheeler. Needs safe timing for breaks, mask guidance, and route alternatives during severe pollution. |
| **Sunita, 52, housing society admin** | Manages a 200-unit society in Noida. Needs to send clear, non-alarmist advisories to residents — especially families with children and elderly members. |
| **Anjali, 22, college student** | Runs and cycles for fitness. Needs to find safe outdoor exercise windows and understand when indoor exercise is the only responsible option. |

---

## 3. Problem Statement

During winter (October–February), millions of families in north Indian cities face hazardous air quality. India's CPCB National AQI regularly crosses 300–500+ in Delhi-NCR, with PM₂.₅ levels routinely exceeding the WHO 24-hour guideline of 15 µg/m³ by 10–30×.

**The gap:** Existing AQI apps show a number and a color. They do not answer the questions families actually have:

| Question families ask | What current apps provide |
|---|---|
| "Should my child walk to school at 8 AM?" | A single AQI number for the city |
| "When can I open windows safely?" | "Air quality is poor" |
| "Is my purifier good enough for this room?" | Nothing |
| "If I take the metro instead of driving, does it actually help?" | Nothing |
| "What should I tell my society members?" | Nothing actionable |
| "Why is this recommendation being made?" | No explanation |

AarogyaAir fills this gap by translating raw data into personalized, explainable, time-windowed action plans that account for each household member's vulnerability.

---

## 4. Target Users

### Tier 1: Primary (Daily Active Users)

| User | Needs | Frequency |
|---|---|---|
| **Parents & caregivers** | Protect children, elderly, sensitive members; school/commute decisions | Daily, multiple times |
| **Individuals with sensitivities** | Asthma, COPD, heart conditions, pregnancy, allergies — need heightened precautions | Daily |

### Tier 2: Regular Users

| User | Needs | Frequency |
|---|---|---|
| **Commuters** | Safe commute timing, mask guidance, transport mode alternatives | Daily during commute |
| **Outdoor workers & students** | Exposure management, break timing, exercise windows | Daily during outdoor hours |

### Tier 3: Periodic Users

| User | Needs | Frequency |
|---|---|---|
| **Housing society admins** | Generate and share community advisories | Weekly or during AQI spikes |
| **School coordinators** | Outdoor activity decisions, parent communications | During poor AQI periods |
| **Community volunteers** | Awareness sharing, local emission-reduction campaigns | Periodic |

---

## 5. User Journeys

### Journey 1: Morning School Decision

**Persona:** Meera (parent, Delhi)
**Context:** 6:30 AM, November. AQI is 285 (Poor, GRAP Stage I). PM₂.₅ at 182 µg/m³.
**Household:** Two children (ages 7 and 12), younger child has asthma.

| Step | User Action | App Response |
|---|---|---|
| 1 | Opens app | Air Safety Dial shows 285 (Poor), amber. "AQI is Poor — limit outdoor exposure for sensitive members." |
| 2 | Sees daily timeline | 7:00–9:00 AM: "Use covered commute for school. Keep Aarav's inhaler accessible." |
| 3 | Taps recommendation | **Why?** PM₂.₅ is 182 µg/m³ (12× WHO daily limit). Children with asthma face higher risk from fine particles during morning inversion. CPCB recommends limiting outdoor exertion above AQI 200. |
| 4 | Checks forecast | 10:00 AM–12:00 PM shows AQI dropping to ~180. App marks this as the next relatively better window. |
| 5 | Acts | Sends kids in car/auto instead of walking. Keeps inhaler in school bag. Plans outdoor play for late morning if conditions improve. |

**Outcome:** Meera made a confident, evidence-based decision in under 60 seconds.

---

### Journey 2: Indoor Clean-Air Room Setup

**Persona:** Meera
**Context:** Setting up the family bedroom as a clean-air room. Room is 12 × 10 feet (120 sq ft). Has a purifier with CADR 100.

| Step | User Action | App Response |
|---|---|---|
| 1 | Opens Indoor Coach | "Let's set up your clean-air room." |
| 2 | Enters room: 12 × 10 feet | "Room area: 120 sq ft." |
| 3 | Enters purifier CADR: 100 | **Adequate ✓** — EPA recommends minimum CADR 80 for this room (120 × ⅔). Your purifier at CADR 100 exceeds the minimum. |
| 4 | Sees clean-room tips | Close all windows and doors. Seal gaps with wet towels if needed. Avoid incense, candles, or indoor cooking without ventilation. Run purifier continuously during Poor+ AQI. |
| 5 | Sees ventilation window | "Open windows briefly between 11:00 AM – 1:00 PM when AQI is forecast to drop to ~160." |

**Outcome:** Meera knows her purifier is adequate, has sealed the room, and knows when to ventilate.

---

### Journey 3: Outdoor Exercise Timing

**Persona:** Anjali (college student, runner)
**Context:** Wants to run outdoors. Current AQI 320 (Very Poor, GRAP Stage II).

| Step | User Action | App Response |
|---|---|---|
| 1 | Opens app, sees AQI 320 | "Avoid outdoor exercise. AQI is Very Poor — strenuous outdoor activity significantly increases particle inhalation." |
| 2 | Checks forecast timeline | Tomorrow 6:00–8:00 AM shows AQI ~140 (Moderate). App highlights this as a safer window. |
| 3 | Taps "Why?" | "During exercise, breathing rate increases 10–20×, dramatically increasing particle intake. At AQI 320, even short outdoor runs expose you to harmful PM₂.₅ levels." |
| 4 | Sees alternative | "Consider indoor exercise today. If you must go outdoors, use an N95 mask and limit to 20 minutes." |

**Outcome:** Anjali postpones her run to tomorrow morning and exercises indoors today.

---

### Journey 4: Low-Emission Errand Planning

**Persona:** Meera's husband, Vikram
**Context:** Needs to drop off dry cleaning (3 km) and pick up groceries (2 km). Normally drives.

| Step | User Action | App Response |
|---|---|---|
| 1 | Opens Low-Emission Choices | Enters two errands with distances and current mode (petrol car). |
| 2 | Sees suggestions | **Combine errands** into one trip (save ~2.5 km). **Use metro + walk** for the combined trip (AQI is Moderate today, walking is acceptable for short distances). |
| 3 | Sees impact estimate | "Estimated savings: ~0.8 kg CO₂e, ~0.3 L fuel. These are approximate values based on average emission factors for a mid-size petrol car." |
| 4 | Expands assumptions | "Assumptions: petrol car at 12 km/L, 2.3 kg CO₂ per litre, cold start penalty included. Metro emission factor: 0.04 kg CO₂e/km." |

**Outcome:** Vikram combines errands and takes the metro, saving fuel and reducing exposure.

---

### Journey 5: Community Advisory

**Persona:** Sunita (housing society admin, Noida)
**Context:** AQI is 410 (Severe, GRAP Stage III). Needs to send advisory to residents.

| Step | User Action | App Response |
|---|---|---|
| 1 | Opens Community Advisory | Enters "Green Valley Society, Sector 50, Noida". Selects audience: "Families." |
| 2 | Generates advisory | Preview shows concise, non-alarmist advisory with: AQI status, safe timing, indoor tips, sensitive-group advice, low-emission requests, medical disclaimer. |
| 3 | Reviews character count | 580 characters (within WhatsApp limit). |
| 4 | Copies or shares | Taps "Copy" → copies to clipboard. Taps "WhatsApp" → opens WhatsApp with pre-filled text. |

**Advisory text example:**
> 🏠 Green Valley Society — Air Quality Advisory
> 📊 AQI: 410 (Severe) | GRAP Stage III
> 
> ⏰ Avoid outdoor activity. If essential, wear N95 masks.
> 🏡 Keep windows closed. Run air purifiers if available.
> 👶👴 Children, elderly, and those with breathing conditions should stay indoors.
> 🌬️ Ventilation window: 11 AM–1 PM (forecast improvement).
> 🚗 Reduce vehicle idling. Carpool or use public transport.
> 
> ⚕️ This is general guidance, not medical advice. Consult a doctor for health concerns.
> 📡 Source: Open-Meteo | CPCB guidelines

---

### Journey 6: Sensitive-Person Protection

**Persona:** Meera, planning for her father-in-law (68, early COPD)
**Context:** AQI 350 (Very Poor, GRAP Stage II).

| Step | User Action | App Response |
|---|---|---|
| 1 | Views plan for "Bauji" (older_adult, COPD) | Heightened precautions flagged with ⚠️ |
| 2 | Morning timeline | "Cancel morning walk. COPD increases vulnerability to fine particles at this AQI. Stay in the clean-air room with purifier running." |
| 3 | Essential travel | "If Bauji must go out, use N95 mask, keep trip under 15 minutes, avoid high-traffic roads. Keep rescue medication accessible." |
| 4 | Indoor checklist | "No incense or dhoop today. Avoid cooking without exhaust fan. Keep bedroom door closed with purifier on." |
| 5 | Sees confidence and links | Confidence: High. Links to CPCB guidelines and WHO COPD guidance. |

**Outcome:** Meera adjusts Bauji's routine based on specific, sensitivity-aware guidance.

---

## 6. Product Vision

AarogyaAir transforms the relationship between Indian families and air pollution — from passive anxiety to calm, informed action.

**Today:** Families see a scary red number and feel helpless.
**With AarogyaAir:** Families see a clear plan, understand why each step matters, and know exactly what to change.

**Core belief:** Every household — regardless of income, education, or technical literacy — deserves a clear, trustworthy answer to "What should I do right now?" during hazardous air days. The app should feel like a calm, competent family doctor for air quality — not an alarmist news ticker.

---

## 7. Core Value Proposition

| Dimension | Generic AQI App | AarogyaAir |
|---|---|---|
| **Output** | Single AQI number, color-coded | Personalized hourly action plan for each family member |
| **Health intelligence** | Generic "sensitive groups should avoid outdoor activity" | Member-specific: "Aarav (asthma) should use covered commute; Bauji (COPD) should cancel morning walk" |
| **Indoor guidance** | "Stay indoors" | Clean-room setup, CADR sizing, ventilation timing, source reduction checklist |
| **Timing** | Current AQI only | 5-day hourly forecast with safe/unsafe windows highlighted |
| **Lifestyle adaptation** | None | School runs, commutes, exercise, cooking, errands — all addressed |
| **Emission impact** | Rarely shown | Before/after CO₂e estimates with transparent assumptions |
| **Community utility** | Individual only | Privacy-safe WhatsApp/SMS advisories for housing societies and schools |
| **AI transparency** | Opaque or absent | Every recommendation shows: data trigger → decision rule → rationale → confidence → limitations → sources |
| **Tone** | Often alarmist | Calm, protective, practical — "Calm Command Center" |
| **Cultural context** | US/Europe-centric | Indian CPCB AQI, GRAP stages, local transport modes, Hindi support, Indian household patterns |

---

## 8. Feature Requirements

### F1: Location-Aware Air Intelligence

**Priority:** Must Have

| Requirement | Detail |
|---|---|
| **Location detection** | Browser Geolocation API (auto-detect on HTTPS/localhost) |
| **Manual search** | City/area name search via Open-Meteo Geocoding API |
| **Data source** | Open-Meteo Air Quality API (free, no key required) |
| **Current data** | PM₂.₅, PM₁₀, NO₂, O₃, CO, dust, European AQI, US AQI |
| **Forecast** | 5-day hourly for all supported variables |
| **AQI computation** | Compute Indian CPCB AQI sub-indices from raw pollutant concentrations. Open-Meteo does **not** provide CPCB AQI directly. |
| **Secondary AQI** | Retain US AQI and European AQI from Open-Meteo as references |
| **GRAP mapping** | Map CPCB AQI to Delhi-NCR GRAP stages (I–IV) |
| **Safe windows** | Identify hourly windows where AQI drops below sensitivity-adjusted thresholds |
| **Caching** | Server-side, 10–15 minute TTL per location |
| **Failure handling** | Return stale cache with "last updated" timestamp; show error state if no cache |

### F2: Household Risk Profile

**Priority:** Must Have

| Requirement | Detail |
|---|---|
| **Members** | Add/edit/remove members with: age group (`child` / `adult` / `older_adult`), sensitivities (`asthma` / `copd` / `heart_condition` / `pregnancy` / `allergies` / `none`), outdoor exposure (`low` / `medium` / `high`) |
| **Schedule** | Optional school/work start time for commute planning |
| **Resources** | HEPA purifier (yes/no), N95 masks (yes/no), car (yes/no), public transport access (yes/no) |
| **Language** | Preferred language: English or Hindi |
| **Consent** | Explicit consent toggle before storing health-related data |
| **Deletion** | "Delete my profile" removes all stored data |
| **No login** | Usable without authentication; profile stored in-memory on server (session-scoped) |

### F3: GenAI Daily Protection Plan

**Priority:** Must Have

| Requirement | Detail |
|---|---|
| **Format** | Time-windowed plan: 6:00 AM → 9:00 PM (or user-relevant range) |
| **Per recommendation** | Title, action, reason, impact, confidence (`high` / `medium` / `low`), category, evidence links |
| **Action constraint** | Only the 18 allowlisted action IDs permitted |
| **Validation** | Zod schema validation of every field |
| **Fallback** | Deterministic baseline on any validation failure |
| **Source indicator** | `source: 'ai' | 'deterministic'` in response |
| **Personalization** | Tailored to specific member sensitivities, resources, schedule, and language |
| **Disclaimer** | Medical disclaimer included in every plan |

### F4: Indoor Air Quality Coach

**Priority:** Must Have

| Requirement | Detail |
|---|---|
| **Room input** | Length × width in feet or metres |
| **CADR calculation** | EPA two-thirds rule: recommended CADR = area (sq ft) × ⅔ |
| **Purifier input** | User's purifier CADR or recommended room size |
| **Status output** | `underpowered` / `adequate` / `well_sized` / `no_purifier` |
| **Clean-room guide** | Room selection criteria: fewer windows/doors, no fireplace, adequate space |
| **Ventilation timing** | Recommend open-window windows from forecast; keep closed during Poor+ |
| **Source reduction** | No smoking, avoid incense/candles, use kitchen hoods, no waste burning |
| **Ozone warning** | Warn against ionizers and UV-based cleaners without HEPA |
| **Low-cost alternatives** | Wet mopping, damp cloth on vents, reducing sources — with limitation statements |
| **Disclaimer** | "Filtration reduces exposure but does not eliminate risk" |

### F5: Low-Emission Daily Routines

**Priority:** Must Have

| Requirement | Detail |
|---|---|
| **Trip input** | Purpose, distance (km), current transport mode |
| **Modes supported** | Walking, cycling, public transport, carpool, EV, petrol car, diesel car, two-wheeler |
| **AQI safety gate** | Suppress walking/cycling when AQI ≥ 201 (Poor+); suggest covered alternatives |
| **Errand combining** | Recommend batching when multiple trips entered |
| **Anti-idling** | Flag unnecessary idling with fuel/emission estimates |
| **Waste burning** | Recommend against open burning with impact explanation |
| **Impact estimates** | CO₂e savings (kg), fuel savings (litres) for mode shifts |
| **Transparency** | All estimates labeled "approximate"; assumptions in expandable panel |
| **Visualization** | Before/after comparison with clear icons |

### F6: Community Advisory Generator

**Priority:** Must Have

| Requirement | Detail |
|---|---|
| **Inputs** | Community name, location, audience (families/elderly/schools/outdoor workers), optional note |
| **Output** | Concise advisory text for WhatsApp/SMS |
| **Privacy** | Zero personal household data in advisory text |
| **Content** | AQI status, safe timing, sensitive-group precautions, indoor tips, emission requests, disclaimer |
| **Actions** | Copy to clipboard, WhatsApp share (URL-based), download as text |
| **Character count** | Displayed for SMS awareness |
| **Tone** | Non-alarmist, inclusive, practical |
| **Fallback** | Deterministic template if AI output is invalid |
| **Escalation** | "Report a local issue" guide with official channels (not confrontational) |

### F7: Explainable AI Panel

**Priority:** Must Have

| Requirement | Detail |
|---|---|
| **Trigger** | "Why this recommendation?" expandable on every recommendation card |
| **Content** | Input data used, decision rule applied, rationale, limitations/uncertainty, source links, medical disclaimer |
| **Accessibility** | Keyboard-operable accordion; `aria-expanded` state |

### F8: English & Hindi Support

**Priority:** Should Have (MVP: English default; Hindi for core UI)

| Requirement | Detail |
|---|---|
| **Implementation** | Lightweight dictionary object; no heavy i18n framework |
| **Scope** | UI labels, navigation, recommendation text, advisory templates, disclaimer |
| **Language context** | `preferredLanguage: 'en' | 'hi'` passed to deterministic templates and GenAI prompts |
| **Fallback** | Missing Hindi key → English shown |
| **Numbers** | Standard numerals (not Devanagari) for clarity |

### F9: Mobile-First Accessible UI

**Priority:** Must Have

See sections [18](#18-uiux-requirements) and [19](#19-accessibility-requirements) for full specifications.

---

## 9. Functional Requirements

### Data Ingestion & Processing

| ID | Requirement |
|---|---|
| FR-01 | Fetch current air-quality data from Open-Meteo Air Quality API on location selection |
| FR-02 | Fetch 5-day hourly forecast from Open-Meteo for the same location |
| FR-03 | Normalize all external API values into typed internal models (`AirQualitySnapshot`, `HourlyAirQuality`) |
| FR-04 | Compute Indian CPCB AQI sub-indices from raw PM₂.₅, PM₁₀, NO₂, O₃, CO concentrations using published CPCB breakpoint tables |
| FR-05 | Determine overall CPCB AQI as the maximum sub-index across all pollutants |
| FR-06 | Map CPCB AQI to category (`good` through `severe_plus`) and GRAP stage (`stage_1` through `stage_4`) |
| FR-07 | Handle missing pollutant values gracefully — compute AQI from available data only |
| FR-08 | Cache responses server-side for 10–15 minutes, keyed by rounded coordinates |
| FR-09 | Retry Open-Meteo calls once after 5-second timeout; return cached data on persistent failure |
| FR-10 | Never expose raw API errors or internal paths to the client |

### Risk Assessment

| ID | Requirement |
|---|---|
| FR-11 | Build `RiskContext` from: `AirQualitySnapshot` + `HourlyAirQuality[]` + `HouseholdProfile` + current time |
| FR-12 | Generate deterministic baseline recommendations from `RiskContext` using CPCB/GRAP threshold rules |
| FR-13 | Increase precaution level for members with: asthma, COPD, heart conditions, pregnancy, `child` or `older_adult` age groups, `high` outdoor exposure |
| FR-14 | Identify next safe outdoor window: first forecast hour where AQI drops below the sensitivity-adjusted threshold |
| FR-15 | Identify high-pollution windows: contiguous forecast hours above the worst household member's threshold |
| FR-16 | Recommend indoor filtration during Poor (201–300), Very Poor (301–400), Severe (401–450), and Severe+ (>450) conditions |
| FR-17 | Suppress outdoor walking/cycling recommendations during Poor+ AQI |
| FR-18 | Every recommendation must include: `title`, `action`, `reason`, `impact`, `confidence`, `category`, `evidenceLinks` |

### GenAI Layer

| ID | Requirement |
|---|---|
| FR-19 | Construct sanitized GenAI prompt containing only: location label, sensitivity categories, age groups, schedule, resources, air quality data, language preference, baseline recommendations |
| FR-20 | Strip all names, addresses, phone numbers, and medical history narratives before sending to the model |
| FR-21 | Call Google Gemini API server-side using structured output / JSON mode |
| FR-22 | System prompt must enforce: JSON-only output, allowlisted action IDs, non-diagnostic language, precautionary tone, medical disclaimer |
| FR-23 | Validate every field of the AI response using Zod schemas |
| FR-24 | Reject responses containing: unknown action IDs, fabricated AQI/PM₂.₅ values, medical diagnosis language, contradiction with the provided `RiskContext` |
| FR-25 | On any validation failure, return deterministic baseline recommendations with `source: 'deterministic'` |
| FR-26 | Log validation failures (without sensitive data) for monitoring |

### Profile Management

| ID | Requirement |
|---|---|
| FR-27 | Create household profile with Zod-validated input |
| FR-28 | Retrieve profile by ID |
| FR-29 | Delete profile and all associated data |
| FR-30 | Store profiles in-memory with repository-pattern interface (swappable to SQLite/Postgres) |
| FR-31 | Require explicit consent before storing health-related sensitivity data |

### Indoor Air

| ID | Requirement |
|---|---|
| FR-32 | Calculate minimum CADR = room area in sq ft × ⅔ |
| FR-33 | Convert sq metres to sq ft when user selects metres (1 m² = 10.764 ft²) |
| FR-34 | Accept user's purifier CADR and compare against recommended |
| FR-35 | Return status: `underpowered` (user < recommended), `adequate` (user ≥ recommended), `well_sized` (user ≥ 1.5× recommended), `no_purifier` |
| FR-36 | Determine ventilation window from forecast: first contiguous period where AQI < Moderate threshold |
| FR-37 | Return indoor source warnings and clean-room tips |

### Emissions

| ID | Requirement |
|---|---|
| FR-38 | Accept trip distance, current mode, and trip purpose |
| FR-39 | Calculate CO₂e emissions for current mode using documented emission factors |
| FR-40 | Calculate CO₂e emissions for each alternative mode |
| FR-41 | Return savings with explicit assumptions array |
| FR-42 | Check current AQI before recommending outdoor modes (walking, cycling) |
| FR-43 | Recommend combining multiple errands when applicable |

### Community Advisory

| ID | Requirement |
|---|---|
| FR-44 | Generate audience-tailored advisory text from `RiskContext` |
| FR-45 | Validate no personal household data appears in advisory output |
| FR-46 | Include medical disclaimer in every advisory |
| FR-47 | Calculate and display character count |
| FR-48 | Support copy-to-clipboard, WhatsApp URL share, and download-as-text |

---

## 10. Non-Functional Requirements

| Category | ID | Requirement | Target |
|---|---|---|---|
| **Performance** | NFR-01 | First meaningful paint | < 2 seconds |
| | NFR-02 | Time to interactive (AQI data visible) | < 3 seconds |
| | NFR-03 | Plan generation (including GenAI) | < 8 seconds |
| | NFR-04 | Plan generation (deterministic fallback) | < 1 second |
| **Caching** | NFR-05 | Air quality cache TTL | 10–15 minutes |
| | NFR-06 | Geocoding cache TTL | 60 minutes |
| **Reliability** | NFR-07 | Graceful degradation on Open-Meteo failure | Stale cache + "last updated" |
| | NFR-08 | Graceful degradation on Gemini failure | Deterministic fallback |
| | NFR-09 | App remains functional with AI layer disabled | 100% core features via deterministic path |
| **Scalability** | NFR-10 | Concurrent users (MVP) | 10–50 (in-memory store is sufficient) |
| **Mobile** | NFR-11 | Mobile-first responsive layout | 320px – 1440px+ |
| | NFR-12 | Touch-friendly targets | ≥ 44×44px |
| **Accessibility** | NFR-13 | WCAG compliance level | 2.2 AA |
| | NFR-14 | Keyboard navigability | 100% of interactive elements |
| **Security** | NFR-15 | API key exposure | Zero (server-side only) |
| | NFR-16 | Input validation | Zod on every endpoint |
| | NFR-17 | Rate limiting | Per-IP, configurable window/max |
| **Privacy** | NFR-18 | PII sent to GenAI | Zero (sensitivity categories only) |
| | NFR-19 | Data deletion | Immediate on request |
| **Repository** | NFR-20 | Branch count | 1 (single branch) |
| | NFR-21 | Repo size | < 10 MB |
| | NFR-22 | Committed secrets | Zero |
| **Bundle** | NFR-23 | JavaScript bundle (gzipped) | < 200 KB |
| | NFR-24 | Lazy-loaded routes | All routes except Home |

---

## 11. Data Model

### Core Types

```typescript
// ─── Household ───────────────────────────────────────────────

type HouseholdMember = {
  id: string;
  ageGroup: 'child' | 'adult' | 'older_adult';
  sensitivity: Array<
    'asthma' | 'copd' | 'heart_condition' | 'pregnancy' | 'allergies' | 'none'
  >;
  outdoorExposure: 'low' | 'medium' | 'high';
};

type HouseholdProfile = {
  id: string;
  location: {
    label: string;       // "Dwarka, Delhi" — sent to LLM
    latitude: number;
    longitude: number;
  };
  members: HouseholdMember[];
  schoolOrWorkTime?: string;  // "08:00" — 24h format
  availableResources: {
    hepaPurifier: boolean;
    n95Masks: boolean;
    car: boolean;
    publicTransportAccess: boolean;
  };
  preferredLanguage: 'en' | 'hi';
  consentGiven: boolean;      // Must be true before storing
  createdAt: string;          // ISO 8601
};

// ─── Air Quality ─────────────────────────────────────────────

type AqiCategory =
  | 'good'            // 0–50
  | 'satisfactory'    // 51–100
  | 'moderate'        // 101–200
  | 'poor'            // 201–300
  | 'very_poor'       // 301–400
  | 'severe'          // 401–450
  | 'severe_plus';    // >450

type GrapStage = 'stage_1' | 'stage_2' | 'stage_3' | 'stage_4';

type AirQualitySnapshot = {
  timestamp: string;         // ISO 8601
  pm25: number;              // µg/m³
  pm10: number;              // µg/m³
  no2?: number;              // µg/m³
  o3?: number;               // µg/m³
  co?: number;               // µg/m³
  dust?: number;             // µg/m³
  aqi: number;               // Computed CPCB AQI
  aqiCategory: AqiCategory;
  grapStage?: GrapStage;
  usAqi?: number;            // From Open-Meteo
  europeanAqi?: number;      // From Open-Meteo
  source: 'open-meteo';
};

type HourlyAirQuality = {
  time: string;              // ISO 8601
  pm25: number;
  pm10: number;
  no2?: number;
  o3?: number;
  co?: number;
  aqi: number;               // Computed CPCB AQI
  aqiCategory: AqiCategory;
};

// ─── Risk Assessment ─────────────────────────────────────────

type TimeWindow = {
  start: string;    // ISO 8601
  end: string;      // ISO 8601
  expectedAqi: number;
};

type RiskContext = {
  currentAir: AirQualitySnapshot;
  forecast: HourlyAirQuality[];
  household: HouseholdProfile;
  currentTime: string;
  nextSafeWindow?: TimeWindow;
  highPollutionWindows: TimeWindow[];
  grapStage?: GrapStage;
  baselineRecommendations: Recommendation[];
};

// ─── Recommendations ─────────────────────────────────────────

type ActionId =
  | 'delay_outdoor_activity'
  | 'choose_covered_commute'
  | 'avoid_outdoor_exercise'
  | 'use_clean_air_room'
  | 'run_purifier'
  | 'keep_windows_closed'
  | 'ventilate_during_clean_window'
  | 'use_mask_for_essential_travel'
  | 'keep_rescue_medication_accessible'
  | 'shift_errand_to_cleaner_window'
  | 'combine_errands'
  | 'choose_public_transport'
  | 'choose_walking_or_cycling'
  | 'choose_carpool'
  | 'avoid_idling'
  | 'avoid_open_waste_burning'
  | 'reduce_indoor_smoke_sources'
  | 'create_community_advisory';

type RecommendationCategory =
  | 'outdoor_activity'
  | 'commute'
  | 'indoor_air'
  | 'health_precaution'
  | 'low_emission';

type Recommendation = {
  id: string;                  // UUID
  actionId: ActionId;
  timeWindow: string;          // e.g., "7:00 AM – 9:00 AM"
  title: string;               // Max 100 chars
  action: string;              // Max 300 chars
  reason: string;              // Max 500 chars
  impact: string;              // Max 300 chars
  confidence: 'high' | 'medium' | 'low';
  category: RecommendationCategory;
  evidenceLinks: string[];     // Max 3 URLs
};

type DailyProtectionPlan = {
  id: string;
  generatedAt: string;        // ISO 8601
  locationLabel: string;
  aqiCategory: AqiCategory;
  currentAqi: number;
  grapStage?: GrapStage;
  recommendations: Recommendation[];  // 1–12 items
  medicalDisclaimer: string;
  source: 'ai' | 'deterministic';
};

// ─── Indoor Air ──────────────────────────────────────────────

type PurifierStatus = 'underpowered' | 'adequate' | 'well_sized' | 'no_purifier';

type IndoorAirAdvice = {
  roomAreaSqFt: number;
  recommendedCADR: number;      // = roomAreaSqFt × ⅔
  userCADR?: number;
  purifierStatus: PurifierStatus;
  cleanRoomTips: string[];
  ventilationWindow?: TimeWindow;
  indoorSourceWarnings: string[];
  lowCostAlternatives: string[];
  limitations: string[];
  disclaimer: string;
};

// ─── Emissions ───────────────────────────────────────────────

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
  safetyNote?: string;        // e.g., "Walking suppressed — AQI is 350"
};

// ─── Community ───────────────────────────────────────────────

type AdvisoryAudience = 'families' | 'elderly' | 'schools' | 'outdoor_workers';

type CommunityAdvisory = {
  id: string;
  communityName: string;
  generatedAt: string;
  audience: AdvisoryAudience;
  locationLabel: string;
  aqiCategory: AqiCategory;
  currentAqi: number;
  advisoryText: string;
  characterCount: number;
  medicalDisclaimer: string;
  source: 'ai' | 'deterministic';
};

// ─── API Error ───────────────────────────────────────────────

type ApiError = {
  error: string;               // Human-readable, safe message
  code: string;                // Machine-readable error code
  field?: string;              // Field that failed validation
};
```

### Emission Factors (Reference)

| Mode | CO₂e (g/km) | Fuel (L/km) | Source |
|---|---|---|---|
| Petrol car (solo) | 192 | 0.083 | IPCC defaults, 12 km/L avg |
| Diesel car (solo) | 171 | 0.071 | IPCC defaults, 14 km/L avg |
| Two-wheeler | 60 | 0.033 | Avg 100cc scooter, 30 km/L |
| Carpool (2 people) | 96 | 0.042 | Petrol car / 2 |
| Public transport (bus) | 68 | — | Per-passenger-km avg |
| Public transport (metro) | 40 | — | Delhi Metro published data |
| EV car | 50 | — | Grid emission factor (India avg) |
| Walking | 0 | 0 | — |
| Cycling | 0 | 0 | — |

All factors are approximate and documented. Shown in expandable assumptions panel.

---

## 12. API Contracts

### 12.1 `GET /api/air-quality`

Fetch current and forecast air-quality data for a location.

**Query Parameters:**

| Parameter | Type | Required | Validation |
|---|---|---|---|
| `lat` | number | Yes | -90 to 90, max 4 decimal places |
| `lon` | number | Yes | -180 to 180, max 4 decimal places |

**Success Response (200):**

```json
{
  "current": {
    "timestamp": "2026-11-29T06:30:00+05:30",
    "pm25": 182.4,
    "pm10": 298.1,
    "no2": 45.2,
    "o3": 12.8,
    "co": 1.2,
    "dust": 55.0,
    "aqi": 285,
    "aqiCategory": "poor",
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
      "aqi": 295,
      "aqiCategory": "poor"
    }
  ],
  "cachedAt": "2026-11-29T06:25:00+05:30"
}
```

**Error Responses:**

| Status | Condition | Body |
|---|---|---|
| 400 | Invalid coordinates | `{ "error": "Invalid coordinates", "code": "INVALID_COORDS" }` |
| 429 | Rate limited | `{ "error": "Too many requests. Please wait.", "code": "RATE_LIMITED" }` |
| 502 | Open-Meteo down, no cache | `{ "error": "Air quality data temporarily unavailable", "code": "UPSTREAM_ERROR" }` |

**Caching:** 10–15 min server-side. `cachedAt` indicates data freshness.

**Rate Limit:** Shared with other endpoints; configurable via env vars.

---

### 12.2 `POST /api/profile`

Create or update a household profile.

**Request Body:**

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

**Validation Rules:**
- `members`: 1–10 members required.
- `ageGroup`: Must be one of the enum values.
- `sensitivity`: Array of valid enum values; `none` cannot appear with other values.
- `consentGiven`: Must be `true` to proceed.
- `latitude/longitude`: Valid coordinate ranges.
- `schoolOrWorkTime`: 24-hour format `HH:MM` if provided.

**Success Response (201):**

```json
{
  "profile": {
    "id": "prof_a1b2c3d4",
    "location": { ... },
    "members": [ ... ],
    "createdAt": "2026-11-29T06:30:00Z"
  }
}
```

**Error Responses:**

| Status | Condition |
|---|---|
| 400 | Validation failure (field-specific errors) |
| 400 | `consentGiven` is `false` |

---

### 12.3 `GET /api/profile/:id`

**Success Response (200):** `{ "profile": HouseholdProfile }`

**Error Response (404):** `{ "error": "Profile not found", "code": "PROFILE_NOT_FOUND" }`

---

### 12.4 `DELETE /api/profile/:id`

**Success Response (200):** `{ "deleted": true }`

**Error Response (404):** `{ "error": "Profile not found", "code": "PROFILE_NOT_FOUND" }`

---

### 12.5 `POST /api/plan`

Generate a Daily Protection Plan.

**Request Body:**

```json
{
  "profileId": "prof_a1b2c3d4",
  "latitude": 28.5921,
  "longitude": 77.0460
}
```

**Success Response (200):**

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
        "reason": "PM₂.₅ is at 182 µg/m³ (12× WHO daily limit). Children with asthma are especially vulnerable during morning inversions when pollutant concentrations peak.",
        "impact": "Reduces direct PM₂.₅ exposure by approximately 50–70% compared to walking along main roads.",
        "confidence": "high",
        "category": "commute",
        "evidenceLinks": ["https://cpcb.nic.in/AQI_Bulletin.html"]
      }
    ],
    "medicalDisclaimer": "This is general air-quality guidance, not medical advice. Consult a healthcare provider for health concerns.",
    "source": "ai"
  }
}
```

**Error Responses:**

| Status | Condition |
|---|---|
| 400 | Missing or invalid `profileId` or coordinates |
| 404 | Profile not found |
| 429 | Rate limited |

---

### 12.6 `POST /api/indoor-advice`

**Request Body:**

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

**Validation:**
- `roomLength`, `roomWidth`: > 0, ≤ 100 (feet) or ≤ 30 (metres)
- `unit`: `feet` or `metres`
- `purifierCADR`: > 0 if `hasPurifier` is true
- `latitude`, `longitude`: valid ranges (for ventilation window forecast)

**Success Response (200):**

```json
{
  "advice": {
    "roomAreaSqFt": 120,
    "recommendedCADR": 80,
    "userCADR": 100,
    "purifierStatus": "adequate",
    "cleanRoomTips": [
      "Choose a room with the fewest windows and doors",
      "Close and seal all windows during Poor+ AQI",
      "Keep the door closed while running the purifier"
    ],
    "ventilationWindow": {
      "start": "2026-11-29T11:00:00+05:30",
      "end": "2026-11-29T13:00:00+05:30",
      "expectedAqi": 155
    },
    "indoorSourceWarnings": [
      "Avoid incense, candles, and dhoop during high-pollution days",
      "Use kitchen exhaust fan while cooking",
      "Do not smoke indoors"
    ],
    "lowCostAlternatives": [],
    "limitations": [
      "Air filtration reduces but does not eliminate particle exposure",
      "CADR effectiveness decreases with poor room sealing"
    ],
    "disclaimer": "This guidance is based on EPA recommendations. It is not a substitute for professional advice."
  }
}
```

---

### 12.7 `POST /api/emission-alternatives`

**Request Body:**

```json
{
  "currentMode": "petrol_car",
  "distanceKm": 6,
  "tripPurpose": "grocery shopping",
  "currentAqi": 285,
  "aqiCategory": "poor"
}
```

**Success Response (200):**

```json
{
  "alternatives": [
    {
      "currentMode": "petrol_car",
      "suggestedMode": "public_transport",
      "distanceKm": 6,
      "estimatedCo2eCurrentKg": 1.15,
      "estimatedCo2eSuggestedKg": 0.41,
      "estimatedCo2eSavedKg": 0.74,
      "estimatedFuelSavedLiters": 0.50,
      "assumptions": [
        "Petrol car: 192g CO₂e/km (avg mid-size, 12 km/L)",
        "Metro: 40g CO₂e/passenger-km (Delhi Metro data)",
        "Includes 1 km walk to/from station"
      ],
      "safetyNote": "Walking/cycling suppressed — AQI is 285 (Poor). Short walks to transit stops are acceptable with an N95 mask."
    }
  ]
}
```

---

### 12.8 `POST /api/community-advisory`

**Request Body:**

```json
{
  "communityName": "Green Valley Society, Sector 50",
  "latitude": 28.5700,
  "longitude": 77.3500,
  "audience": "families",
  "customNote": "School sports day is postponed to next week."
}
```

**Success Response (200):**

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
    "advisoryText": "🏠 Green Valley Society — Air Quality Advisory\n📊 AQI: 410 (Severe) | GRAP Stage III\n\n⏰ Avoid outdoor activity...",
    "characterCount": 580,
    "medicalDisclaimer": "This is general guidance, not medical advice.",
    "source": "ai"
  }
}
```

---

### 12.9 `GET /api/health`

**Success Response (200):**

```json
{
  "status": "ok",
  "timestamp": "2026-11-29T07:00:00Z",
  "version": "1.0.0",
  "services": {
    "openMeteo": "up",
    "genai": "up"
  }
}
```

Service status values: `up` | `degraded` | `down`.

---

## 13. AI Recommendation Logic

### Architecture: Deterministic + GenAI Hybrid

```
Step 1: Deterministic Data Pipeline
  Open-Meteo raw data
    → aqiMapper.ts: compute CPCB AQI sub-indices
    → riskEngine.ts: build RiskContext
    → riskEngine.ts: generate baseline recommendations

Step 2: GenAI Personalization (Optional Layer)
  RiskContext (sanitized)
    → promptTemplates.ts: build system + user prompts
    → aiClient.ts: call Gemini API (structured output)
    → aiResponse.ts: Zod validation

Step 3: Output Selection
  Zod passes → Return AI-personalized plan (source: 'ai')
  Zod fails  → Return deterministic baseline (source: 'deterministic')
```

### CPCB AQI Computation

The app must compute Indian CPCB AQI from raw pollutant concentrations because Open-Meteo does not provide CPCB AQI.

**Sub-index formula (linear interpolation):**

$$I_p = \frac{I_{HI} - I_{LO}}{BP_{HI} - BP_{LO}} \times (C_p - BP_{LO}) + I_{LO}$$

Where:
- $I_p$ = sub-index for pollutant $p$
- $C_p$ = concentration of pollutant $p$
- $BP_{HI}$, $BP_{LO}$ = breakpoint concentrations bracketing $C_p$
- $I_{HI}$, $I_{LO}$ = AQI values corresponding to those breakpoints

**Overall AQI** = max of all sub-indices.

### CPCB PM₂.₅ Breakpoints (24-hour average)

| AQI Range | Category | PM₂.₅ (µg/m³) |
|---|---|---|
| 0–50 | Good | 0–30 |
| 51–100 | Satisfactory | 31–60 |
| 101–200 | Moderate | 61–90 |
| 201–300 | Poor | 91–120 |
| 301–400 | Very Poor | 121–250 |
| 401–500 | Severe / Severe+ | 251+ |

*(Full breakpoint tables for PM₁₀, NO₂, O₃, CO to be implemented from CPCB published data.)*

### Baseline Recommendation Rules

| AQI Category | GRAP Stage | Baseline Actions |
|---|---|---|
| **Good** (0–50) | — | Normal outdoor activity; `choose_walking_or_cycling` encouraged |
| **Satisfactory** (51–100) | — | General outdoor activity suitable; sensitive members monitor symptoms |
| **Moderate** (101–200) | — | Reduce prolonged strenuous outdoor activity; `ventilate_during_clean_window` |
| **Poor** (201–300) | Stage I | `delay_outdoor_activity`, `choose_covered_commute`, `use_clean_air_room`, `run_purifier`, `keep_windows_closed`, `use_mask_for_essential_travel` |
| **Very Poor** (301–400) | Stage II | All Poor actions + `avoid_outdoor_exercise`, `keep_rescue_medication_accessible`, `shift_errand_to_cleaner_window` |
| **Severe** (401–450) | Stage III | All Very Poor actions + maximum indoor time, `create_community_advisory` suggested |
| **Severe+** (>450) | Stage IV | All Severe actions + urgent exposure reduction; vulnerable members must stay indoors |

### Sensitivity Escalation

Members with sensitivities trigger earlier and stronger recommendations:

| Sensitivity | Escalation |
|---|---|
| `child` | Outdoor restriction starts at Moderate (101+) instead of Poor (201+) |
| `older_adult` | Same as child |
| `asthma` | Add `keep_rescue_medication_accessible` from Moderate+; mask from Poor+ |
| `copd` | Add `keep_rescue_medication_accessible` from Satisfactory+; indoor-only from Poor+ |
| `heart_condition` | Reduce exertion from Moderate+; indoor-only from Very Poor+ |
| `pregnancy` | Apply child-level thresholds; avoid all outdoor exertion from Poor+ |
| `high` outdoor exposure | Add mask and break recommendations from Moderate+ |

---

## 14. Recommendation Safety Rules

### Absolute Prohibitions

| # | Rule | Enforcement Mechanism |
|---|---|---|
| 1 | **Never diagnose** a medical condition | System prompt rule; keyword detection in validation |
| 2 | **Never prescribe** treatment or medication dosage | System prompt rule; keyword detection |
| 3 | **Never claim** purifiers, masks, or any action **eliminates** pollution risk | Keyword filter: "eliminate", "remove all", "100% protection", "cure" |
| 4 | **Never invent** AQI, PM₂.₅, PM₁₀, or health-risk numerical values | Cross-check: AI output numbers must exist in input `RiskContext` |
| 5 | **Never recommend** unsafe DIY electrical modifications | System prompt rule; keyword filter: "rewire", "modify electrical" |
| 6 | **Never encourage** confronting polluters or taking vigilante action | System prompt rule |
| 7 | **Never fabricate** medical studies, statistics, or health facts | System prompt rule; absence of citations does not imply invention |
| 8 | **Never omit** medical disclaimer from any health-related output | Zod schema requires `medicalDisclaimer` field |

### Required Language Patterns

| Instead of... | Use... |
|---|---|
| "This will protect you from pollution" | "This helps reduce your exposure to air pollution" |
| "Safe to go outside" | "Conditions are relatively better for outdoor activity" |
| "Your purifier cleans all the air" | "Your purifier helps reduce particle levels in the room" |
| "You should take this medicine" | "Keep prescribed medication accessible as a precaution" |
| "Air quality is dangerous" | "Air quality is in the Poor/Very Poor/Severe range" |

### Confidence Levels

| Level | When to use | Display |
|---|---|---|
| **High** | Based on current measured data + established CPCB thresholds | Solid indicator |
| **Medium** | Based on forecast data (inherent uncertainty) or approximate calculations | Moderate indicator |
| **Low** | Based on extrapolation, limited data, or general guidance | Soft indicator + explicit uncertainty note |

---

## 15. Indoor Air-Quality Logic

### CADR Sizing (EPA Two-Thirds Rule)

**Formula:**

$$\text{Recommended CADR} = \text{Room Area (sq ft)} \times \frac{2}{3}$$

**Unit Conversion:**

$$\text{Area (sq ft)} = \text{Length (m)} \times \text{Width (m)} \times 10.764$$

**Examples:**

| Room | Area (sq ft) | Recommended CADR | User CADR | Status |
|---|---|---|---|---|
| 10×12 ft | 120 | 80 | 100 | ✅ Adequate |
| 10×12 ft | 120 | 80 | 50 | ⚠️ Underpowered |
| 10×12 ft | 120 | 80 | 150 | ✅ Well-sized |
| 15×20 ft | 300 | 200 | — | No purifier |
| 3×4 m | 139 | 93 | 90 | ⚠️ Underpowered |

**Status Thresholds:**

| Status | Condition |
|---|---|
| `underpowered` | User CADR < Recommended CADR |
| `adequate` | Recommended CADR ≤ User CADR < 1.5 × Recommended CADR |
| `well_sized` | User CADR ≥ 1.5 × Recommended CADR |
| `no_purifier` | `hasPurifier` is false |

### Clean-Air Room Selection Criteria

1. Choose the room with the fewest external windows and doors.
2. No fireplace or unvented heating.
3. Enough floor space for all household members to stay comfortably.
4. Place the purifier centrally, away from walls and obstructions.
5. Close and seal all windows; use damp towels to seal gaps if needed.
6. Keep the room door closed while the purifier runs.

### Ventilation Timing

- **When to ventilate:** Only during forecast windows where AQI drops below Moderate (100) for the household's most sensitive member.
- **How long:** 15–30 minutes is sufficient for a room exchange.
- **When to close:** Resume sealed mode as soon as outdoor AQI rises or the window ends.
- **If no clean window:** "No suitable ventilation window in the next 24 hours. Keep the room sealed and purifier running."

### Indoor Source Reduction Checklist

- ☐ No indoor smoking
- ☐ Avoid incense (agarbatti), candles, and dhoop during high-pollution days
- ☐ Use kitchen exhaust fan / chimney while cooking (especially with gas stoves)
- ☐ Do not burn waste indoors or outdoors
- ☐ Avoid harsh chemical cleaners; use damp mopping instead of dry sweeping
- ☐ Keep vehicle engines off in enclosed garages

### Ozone Warning

> ⚠️ **Avoid ozone-generating air cleaners** (some ionizers, UV-based purifiers without HEPA filtration, electrostatic precipitators). Ozone is a lung irritant and can worsen asthma and other respiratory conditions. Use HEPA-based filtration instead. — Source: US EPA

### Low-Cost Alternatives (When No Purifier Available)

| Alternative | Effectiveness | Limitation |
|---|---|---|
| Wet mopping floors 2× daily | Removes settled particles | Does not filter airborne particles |
| Damp cloth over window gaps | Traps some particles at entry | Limited filtration, needs frequent replacement |
| Reducing indoor sources (cooking, smoking) | Prevents adding to indoor load | Does not remove existing outdoor infiltration |
| Keeping windows/doors sealed | Reduces infiltration rate | Indoor CO₂ rises over time; ventilate when possible |
| Box fan + furnace filter (DIY Corsi-Rosenthal) | Moderate particle reduction | DIY assembly required; not a certified device |

> **Important:** These alternatives provide limited protection. They are significantly less effective than a properly sized HEPA purifier. Clearly state this limitation.

---

## 16. Low-Emission Recommendation Logic

### Mode Priority (Cleanest to Most Polluting)

1. Walking (when AQI < 200 and distance < 2 km)
2. Cycling (when AQI < 200 and distance < 5 km)
3. Public transport (metro > bus)
4. Carpool
5. EV
6. Two-wheeler
7. Petrol car (solo)
8. Diesel car (solo)

### AQI Safety Gate

| AQI Category | Walking/Cycling | Public Transport | Vehicle |
|---|---|---|---|
| Good / Satisfactory / Moderate | ✅ Recommended | ✅ Recommended | ⚠️ Show alternative |
| Poor (201–300) | ❌ Suppressed | ✅ Recommended | Show alternative |
| Very Poor (301–400) | ❌ Suppressed | ✅ With mask | Consider delaying |
| Severe / Severe+ (401+) | ❌ Suppressed | ⚠️ Essential only | Delay if possible |

**When walking/cycling is suppressed:** "Walking/cycling not recommended due to Poor air quality (AQI {value}). Consider metro or carpool instead."

### CO₂e Calculation

**Formula:**

$$\text{CO₂e saved} = (\text{current mode factor} - \text{suggested mode factor}) \times \text{distance (km)}$$

**Fuel savings:**

$$\text{Fuel saved (L)} = \text{current mode fuel rate (L/km)} \times \text{distance (km)}$$

### Anti-Idling Recommendation

**Trigger:** User reports waiting in vehicle.

**Estimate:** A passenger car idling for 10 minutes burns approximately 0.1–0.2 litres of fuel and emits approximately 0.23–0.46 kg CO₂.

**Recommendation:** "Turn off the engine if waiting more than 30 seconds. Idling a car for 10 minutes uses about 0.15 L of fuel and emits ~0.35 kg CO₂."

### Transparency Requirements

Every emission estimate must include:
1. The specific emission factor used (g CO₂e/km).
2. The source or basis for the factor.
3. Any assumptions (average vehicle size, fuel type, occupancy).
4. A statement that values are estimates.

---

## 17. Community Advisory Logic

### Advisory Structure

```
[Emoji] [Community Name] — Air Quality Advisory
[Emoji] AQI: [value] ([category]) | GRAP Stage [X]

[Emoji] Outdoor: [timing guidance]
[Emoji] Indoor: [filtration/sealing guidance]
[Emoji] Sensitive groups: [specific precautions]
[Emoji] Emissions: [community-level requests]
[Custom note if provided]

[Emoji] Medical disclaimer
[Emoji] Data source
```

### Audience Tailoring

| Audience | Focus Areas | Language Adjustments |
|---|---|---|
| **Families** | Children's outdoor play, school commute, clean-air room | Warm, protective tone |
| **Elderly** | Morning walks, medication, indoor time, ventilation | Respectful, clear, simple |
| **Schools** | Outdoor sports/recess, assembly, commute, classroom ventilation | Administrative, action-oriented |
| **Outdoor workers** | Break timing, mask use, hydration, shade/shelter, symptom awareness | Practical, direct, non-technical |

### Privacy Safeguards

The community advisory must **never** contain:
- Individual household member names or details.
- Specific apartment/house numbers.
- Personal health conditions of any resident.
- Specific medication or treatment references.
- Phone numbers or personal contact information.

It may contain:
- Community/society name (user-entered).
- General location (area/sector level).
- General statements about vulnerable groups (not identifying specific people).

### Deterministic Fallback Templates

If AI generation fails, the system uses pre-written templates per audience + AQI category. Example template for `families` + `severe`:

> 🏠 {communityName} — Air Quality Advisory
> 📊 AQI: {aqi} (Severe) | GRAP Stage III
>
> ⏰ Avoid all outdoor activity. Essential outings only with N95 masks.
> 🏡 Keep windows closed. Run air purifiers where available. Avoid incense and candles.
> 👶👴 Children, elderly, and those with asthma/COPD/heart conditions should stay indoors at all times.
> 🚗 Minimize vehicle use. Avoid idling. Report visible pollution sources to local authorities.
>
> ⚕️ This is general guidance, not medical advice. Consult a doctor for health concerns.
> 📡 Source: AarogyaAir via Open-Meteo & CPCB guidelines

---

## 18. UI/UX Requirements

### Visual Direction: "Calm Command Center"

**Product Personality:** Calm, protective, intelligent, trustworthy, modern, distinctly Indian-winter-urban. The app should feel like a competent family advisor, not an emergency alert system.

**Anti-Patterns (Explicitly Banned):**
- ❌ Generic purple/violet gradients (the "AI-generated" look)
- ❌ Glassmorphism with no purpose
- ❌ Cream/beige SaaS dashboard aesthetic
- ❌ Fear-based red/alarm design language
- ❌ Excessive animation or particle effects
- ❌ Generic tech startup aesthetic

### Color Palette

| Token | Color | Usage |
|---|---|---|
| `--surface-primary` | Deep indigo (`#1a1b3a` range) | Primary backgrounds, main surfaces |
| `--surface-secondary` | Mist grey (`#2a2d3e` range) | Card backgrounds, secondary surfaces |
| `--surface-elevated` | Slightly lighter indigo | Elevated cards, hover states |
| `--accent-warning` | Amber (`#f59e0b` range) | Caution states, pollution emphasis, Poor/Very Poor |
| `--accent-safe` | Clean teal (`#14b8a6` range) | Safe/positive states, Good AQI, action confirmations |
| `--accent-danger` | Deep red-orange (`#ef4444` range) | Severe/Severe+ only — used sparingly |
| `--text-primary` | Off-white (`#f0f0f5` range) | Primary text, headings |
| `--text-secondary` | Muted grey (`#9ca3af` range) | Secondary text, metadata, timestamps |
| `--text-on-accent` | Dark or white depending on accent | Text on colored badges/buttons |

### Typography

- **Heading font:** Inter or similar geometric sans (high readability, modern feel)
- **Body font:** Inter or system font stack
- **Scale:** Modular (1.25 ratio)
  - Display: 36px / 2.25rem
  - H1: 30px / 1.875rem
  - H2: 24px / 1.5rem
  - H3: 20px / 1.25rem
  - Body: 16px / 1rem
  - Small: 14px / 0.875rem
  - Micro: 12px / 0.75rem

### Key UI Components

| Component | Purpose | Design Notes |
|---|---|---|
| **Air Safety Dial** | Hero status indicator | Large, circular, color + text + number. Centers the home screen. |
| **Risk Timeline** | Day's plan visualization | Vertical timeline with time markers, recommendation cards at each slot. |
| **Recommendation Card** | Individual action | Title, action text, category badge, confidence indicator, expandable "Why?" panel. |
| **Impact Explanation** | "Why this recommendation?" | Expandable accordion: data trigger, rule, rationale, limitations, sources, disclaimer. |
| **Household Member Card** | Profile member display | Age group icon, sensitivity badges, exposure level. Editable. |
| **Clean Room Guide** | Indoor air visual | Room visualization, CADR comparison bar, checklist. |
| **Community Advisory Preview** | Advisory text preview | Live preview, character count, copy/share/download actions. |
| **Impact Card** | Emission comparison | Before/after visual, CO₂e bars, assumptions expander. |

### Information Hierarchy

Every screen answers these in order:
1. **What should I do now?** → Primary action cards, highlighted timeline slot
2. **Why?** → Expandable explanation panel
3. **What can I change?** → Alternative suggestions, low-emission choices, indoor setup

### Motion Design

- **Transitions:** 150–250ms ease-out for page transitions and card reveals.
- **Micro-interactions:** Subtle scale (1.02×) on card hover/focus. Smooth accordion open/close.
- **Loading:** Skeleton placeholders matching the layout shape. No spinning wheels.
- **Respect `prefers-reduced-motion`:** All animations reduced to instant transitions.

### Layout

- **Mobile-first:** Designed for 375px width; scales up to 1440px+.
- **Single-column mobile:** Stacked cards, full-width dial.
- **Two-column desktop:** Dial + status left; timeline + cards right.
- **Navigation:** Bottom tab bar on mobile; sidebar on desktop.
- **Spacing:** Consistent 8px grid system (8, 16, 24, 32, 48px).

---

## 19. Accessibility Requirements

### WCAG 2.2 AA Compliance

| Criterion | Requirement |
|---|---|
| **1.1.1 Non-text Content** | All images have `alt` text; decorative images use `alt=""` |
| **1.3.1 Info and Relationships** | Semantic HTML (`<main>`, `<nav>`, `<section>`, headings hierarchy) |
| **1.4.1 Use of Color** | Color is never the sole indicator; always paired with text, icon, or pattern |
| **1.4.3 Contrast** | ≥ 4.5:1 normal text, ≥ 3:1 large text |
| **1.4.11 Non-text Contrast** | ≥ 3:1 for UI components and graphical objects |
| **2.1.1 Keyboard** | All functionality accessible via keyboard |
| **2.1.2 No Keyboard Trap** | Focus never trapped (except modals with explicit escape) |
| **2.4.3 Focus Order** | Tab order follows visual/logical order |
| **2.4.7 Focus Visible** | Visible focus rings on all interactive elements |
| **2.4.11 Focus Not Obscured** | Focused element not hidden by sticky headers or overlays |
| **2.5.8 Target Size** | Minimum 44×44px touch/click targets |
| **3.3.2 Labels** | All inputs have visible labels (not placeholder-only) |
| **4.1.2 Name, Role, Value** | ARIA labels on icon-only buttons; `aria-expanded` on accordions |

### Screen Reader Support

- Air Safety Dial: `role="status"` with full text description.
- Recommendation cards: `<article>` with `aria-label`.
- Timeline: navigable with arrow keys; entries announced with time and action.
- Modals: `role="dialog"`, `aria-modal="true"`, focus trapped, `Escape` closes.
- Status changes: `aria-live="polite"` for AQI updates and loading states.

### Keyboard Navigation

- `Tab` / `Shift+Tab`: move between interactive elements.
- `Enter` / `Space`: activate buttons and toggles.
- `Escape`: close modals and dropdowns.
- Arrow keys: navigate within tab lists, accordions, and select menus.
- No single-character shortcuts without modifier.

### Color Independence

Every AQI-related color is paired with:
- **Text label:** "Good", "Satisfactory", "Moderate", "Poor", "Very Poor", "Severe", "Severe+"
- **Icon:** Checkmark, info, warning triangle, alert circle (escalating severity)
- **Screen reader text:** Full AQI category and value announced

---

## 20. Security & Privacy Requirements

### API Key Security

| Rule | Enforcement |
|---|---|
| GenAI API key stored in `GENAI_API_KEY` env var | Validated at server startup |
| Never in frontend code, Vite env, or client bundle | Build config excludes `GENAI_*` vars from client |
| Never in Git history | `.env` in `.gitignore` from commit #1; `.env.example` with placeholders |
| Never in server logs | Logger redacts env var values |
| Never in error responses | Error handler strips internal details |

### Input Validation

- Zod schemas validate every API request body and query parameter.
- Reject unexpected fields (`z.strict()`).
- Sanitize string inputs (trim, length limits, no HTML injection).
- Validate coordinate ranges, enum values, and array lengths.

### Rate Limiting

| Endpoint Group | Window | Max Requests | Response |
|---|---|---|---|
| AI endpoints (`/api/plan`, `/api/community-advisory`) | 60 seconds | `min(10, RATE_LIMIT_MAX_REQUESTS)` per IP (default 10) | 429 with `Retry-After` |
| Data & profile endpoints (`/api/air-quality`, `/api/profile`, `/api/indoor-advice`, `/api/emission-alternatives`) | 60 seconds | `RATE_LIMIT_MAX_REQUESTS` per IP (default 30) | 429 with `Retry-After` |
| Health endpoint (`/api/health`) | — | Exempt | 200 OK |

### Security Headers (`server/middleware/security.ts`)

- `Content-Security-Policy`: Restricts `default-src` and `script-src` to `'self'`, allowing only Open-Meteo geocoding connections and Google Fonts styles.
- `X-Content-Type-Options: nosniff`
- `X-Frame-Options: DENY`
- `Strict-Transport-Security` (when served over HTTPS / `x-forwarded-proto: https`)
- `Referrer-Policy: strict-origin-when-cross-origin`
- `Permissions-Policy: geolocation=(self)`

### CORS

- Development: Allow `localhost:5173` (Vite dev server).
- Production: Restrict to the deployment domain.

### Privacy

| Data | Stored? | Sent to GenAI? | Logging? |
|---|---|---|---|
| Member names | Never collected | No | No |
| Addresses | Never collected | No | No |
| Phone numbers | Never collected | No | No |
| Location label (e.g., "Dwarka, Delhi") | In profile (in-memory) | Yes (area-level) | No |
| Coordinates | In profile (in-memory) | No | No |
| Age groups | In profile (in-memory) | Yes | No |
| Sensitivity categories | In profile (in-memory, with consent) | Yes (enum values only) | No |
| Health history / narratives | Never collected | No | No |

### Consent & Deletion

- Profile creation requires `consentGiven: true`.
- `DELETE /api/profile/:id` removes all data immediately.
- In-memory storage means data is lost on server restart (acceptable for MVP).

---

## 21. Testing Requirements

### Test Stack

| Tool | Use |
|---|---|
| **Vitest** | Unit, React SSR accessibility, and Express route integration tests |
| **Playwright** | End-to-end Chromium browser tests with `page.route` HTTP boundary mocks |

### Unit Test Coverage (Vitest)

| Module | Key Tests | Target |
|---|---|---|
| `aqiMapper.ts` | Breakpoint interpolation for all pollutants; edge cases; missing data | ≥ 95% |
| `riskEngine.ts` | Baseline rules per AQI category; sensitivity escalation; safe window detection | ≥ 90% |
| `purifierSizing.ts` | CADR calculation; unit conversion; status thresholds; edge cases | ≥ 95% |
| `emissionCalculator.ts` | Mode comparisons; CO₂e math; AQI safety gate; assumptions | ≥ 90% |
| `aiResponseValidation.ts` | Valid response; unknown action; medical claim; data fabrication; fallback | ≥ 95% |
| `airQualityCache.ts` | Cache miss; hit; expiry; different locations; coordinate rounding | ≥ 90% |
| `promptTemplates.ts` | Prompt construction; PII stripping; language switching | ≥ 85% |
| `i18n.ts` | Key lookup; fallback; missing key behavior | ≥ 90% |

### Integration Tests (Vitest + MSW)

- API routes with mocked Open-Meteo and Gemini responses.
- Request validation (reject bad input).
- Rate limiting behavior.
- Cache behavior (hit, miss, stale).
- Error handling (timeout, upstream failure).
- No API key exposure in responses.

### E2E Tests (Playwright)

| Scenario | Coverage |
|---|---|
| Location selection → AQI display | Full happy path |
| Profile creation with sensitive child | Form validation, consent flow |
| Plan generation | Loading state, recommendations, source indicator |
| Indoor coach CADR calculator | Input, calculation, status display |
| Community advisory copy/share | Generation, preview, clipboard |
| API failure fallback | Graceful error state, cached data display |
| Keyboard navigation | Tab order, focus rings, Escape behavior |

### NPM Scripts

```json
{
  "test": "vitest run",
  "test:unit": "vitest run tests/unit",
  "test:watch": "vitest",
  "test:e2e": "playwright test",
  "test:coverage": "vitest run --coverage",
  "lint": "eslint .",
  "typecheck": "tsc --noEmit",
  "build": "vite build"
}
```

### Quality Gates

All must pass before any release:
1. `npm run typecheck` — zero TypeScript errors (strict mode)
2. `npm run lint` — zero ESLint errors
3. `npm run test` — all tests pass
4. `npm run build` — production build succeeds
5. Repo size < 10 MB
6. No `.env` or secrets committed

---

## 22. MVP Scope

### Must Have

- [x] Location detection (browser geolocation) + manual search
- [x] Current + forecast air quality display (PM₂.₅, PM₁₀, AQI, category)
- [x] CPCB AQI computation from raw pollutants
- [x] Household profile (members, sensitivities, resources)
- [x] Daily Protection Plan (time-windowed recommendations)
- [x] Deterministic baseline + GenAI personalization with fallback
- [x] Indoor air coach (CADR calculator, clean-room guide)
- [x] Low-emission alternatives with CO₂e estimates
- [x] Community advisory generator (copy/share)
- [x] Explainable AI panel ("Why this recommendation?")
- [x] Air Safety Dial
- [x] "Calm Command Center" dark-mode UI
- [x] WCAG 2.2 AA accessibility
- [x] Mobile-first responsive layout
- [x] Medical disclaimer on all health-related screens
- [x] Unit + integration tests for critical paths
- [x] Professional README

### Should Have

- [ ] Hindi language support (core UI + recommendations)
- [ ] Hourly timeline visualization with safe/unsafe windows
- [ ] Offline/cache fallback with "last updated" indicator
- [ ] Shareable advisory (WhatsApp URL share + download as text)
- [ ] Saved profile persistence (survives page refresh via localStorage sync)
- [ ] Loading skeleton states
- [ ] E2E tests (Playwright)

### Could Have

- [ ] GRAP stage display with official descriptions
- [ ] 5-day forecast chart/graph
- [ ] Multiple saved locations
- [ ] Dark/light mode toggle (default is dark)

---

## 23. Out-of-Scope Features

The following are explicitly **not** part of this project:

| Feature | Why Out of Scope |
|---|---|
| Live indoor IoT sensor integration | Requires hardware; different product category |
| Medical diagnosis or treatment | Liability; not qualified; explicitly prohibited |
| Emergency dispatch (ambulance/fire) | Critical safety; requires certified integrations |
| Guaranteed purification claims | Legally problematic; scientifically unsupportable |
| E-commerce / marketplace | Different product; adds complexity |
| User authentication / accounts | Unnecessary for MVP; privacy-friendlier without it |
| Push notifications | Requires service worker complexity; adds scope |
| Native mobile apps | Web-first; React Native is a future option |
| Multi-tenant SaaS | Single-user/household focus for MVP |
| Historical AQI trends | Interesting but not actionable for daily protection |
| Real-time AQI heatmaps | High data/rendering cost; low MVP value |
| Social features | Feeds, comments, following — not aligned with product |
| Gamification | Streaks, points — not appropriate for health/safety |
| Air quality comparison between cities | Interesting but doesn't help daily decisions |
| Integration with CPCB/SAFAR live APIs | Access complexity; Open-Meteo is sufficient for MVP |

---

## 24. Assumptions

| # | Assumption | Risk if Wrong |
|---|---|---|
| 1 | Open-Meteo Air Quality API remains free and returns PM₂.₅, PM₁₀, NO₂, O₃, CO, dust, EU AQI, US AQI | Need alternative data source |
| 2 | Open-Meteo does **not** provide CPCB AQI; we compute it from raw pollutant concentrations | If CPCB AQI becomes available, simplifies `aqiMapper.ts` |
| 3 | Google Gemini API free tier provides sufficient quota (~60 RPM for `gemini-2.0-flash`) | May need quota management or model downgrade |
| 4 | Gemini supports structured output / JSON mode | Fallback: parse JSON from text response |
| 5 | Users have modern mobile browsers (Chrome 90+, Safari 15+, Firefox 90+) | May need polyfills |
| 6 | English is the default language; Hindi coverage may be incomplete | Hindi users see English fallback for missing keys |
| 7 | Published emission factors (IPCC, Delhi Metro) are acceptable approximations | Exact city-specific factors would improve accuracy |
| 8 | In-memory storage is acceptable for MVP (data lost on restart) | Add localStorage sync or SQLite for persistence |
| 9 | Browser Geolocation API works on localhost (dev) and HTTPS (prod) | Manual search fallback covers all cases |
| 10 | CPCB breakpoint tables are publicly documented and stable | Hardcoded breakpoints need updates if standards change |

---

## 25. Success Metrics

### Functional Correctness

| Metric | Target | Measurement |
|---|---|---|
| AQI computation accuracy | Matches CPCB breakpoint tables for all pollutants | Unit tests against known input/output pairs |
| CADR calculation accuracy | Matches EPA two-thirds rule exactly | Unit tests |
| AI validation pass rate | > 95% of GenAI responses pass Zod | Logged metrics |
| Deterministic fallback rate | < 5% of plan requests | Logged metrics |
| Zero unsafe recommendations | 0 recommendations contradicting RiskContext | Validation tests + semantic checks |

### User Experience

| Metric | Target |
|---|---|
| Time to first useful information (AQI visible) | < 3 seconds |
| Time to complete plan generation | < 8 seconds (AI) / < 1 second (deterministic) |
| Steps to first plan | ≤ 4 (location → profile → generate → view) |
| Mobile usability | Passes manual touch-target and readability check |

### Code Quality

| Metric | Target |
|---|---|
| TypeScript strict mode | Zero errors |
| ESLint | Zero errors |
| Test pass rate | 100% |
| Critical path coverage | ≥ 90% |
| Repo size | < 10 MB |
| Accessibility audit | 0 critical WCAG 2.2 AA violations |

---

## 26. Risks & Mitigations

| # | Risk | Probability | Impact | Mitigation |
|---|---|---|---|---|
| 1 | **Open-Meteo API downtime** | Medium | High — no fresh data | Server-side cache (10–15 min TTL); stale cache fallback with "last updated" timestamp |
| 2 | **Gemini API quota exhaustion** | Medium | Medium — no AI personalization | Automatic deterministic fallback; all features work without AI |
| 3 | **LLM hallucination** (unsafe output) | Medium | Critical — user harm potential | 5-layer validation: allowlisted actions, Zod schemas, semantic checks, PII filtering, deterministic fallback |
| 4 | **Incorrect CPCB AQI mapping** | Low | High — wrong risk categorization | Comprehensive unit tests against published CPCB breakpoint tables; multiple pollutant cross-validation |
| 5 | **Repo size > 10 MB** | Low | Medium — submission rejection | SVG-only assets; no binaries; size check in quality gates |
| 6 | **Hindi translation gaps** | High | Low — English fallback works | Clearly labeled as MVP-quality; fallback to English for missing keys |
| 7 | **API key exposure** | Low | Critical — security breach | Server-side only; `.env` in `.gitignore`; no Vite client env exposure; build verification |
| 8 | **Open-Meteo data gaps** (missing pollutants for some locations) | Medium | Medium — incomplete AQI | Graceful handling: compute from available data; flag confidence as lower |
| 9 | **User misinterprets recommendations as medical advice** | Medium | High — liability | Persistent medical disclaimer; precautionary language; "confidence" and "limitations" on every card |
| 10 | **Slow GenAI response** (> 10s) | Low | Medium — poor UX | 15-second timeout; loading skeleton; deterministic fallback returns in < 1 second |

---

## 27. Future Roadmap

### v1.1 — Persistence & Notifications
- localStorage / SQLite persistence for profiles and settings.
- Service worker for offline caching of last-known AQI data.
- Optional browser push notifications for AQI threshold crossings.

### v1.2 — Enhanced Forecast Visualization
- Interactive hourly AQI chart (24h and 5-day views).
- Color-coded timeline with safe/unsafe window highlighting.
- PM₂.₅ trend arrows (improving / stable / worsening).

### v1.3 — Data Source Expansion
- Integration with CPCB SAMEER real-time station API (when accessible).
- SAFAR (System of Air Quality and Weather Forecasting) data for Indian cities.
- Fallback chain: CPCB → SAFAR → Open-Meteo.

### v2.0 — Native Mobile & Multi-City
- React Native apps for iOS and Android.
- Multi-city dashboard for users who travel between cities.
- Widget support (home screen AQI widget).

### v2.1 — Indoor IoT Integration
- Bluetooth / Wi-Fi PM₂.₅ sensor pairing (e.g., Kaiterra, IQAir, Purple Air).
- Real indoor vs. outdoor comparison.
- Purifier effectiveness monitoring.

### v2.2 — Community Platform
- Crowdsourced pollution source reporting with photo verification.
- Community AQI heatmap from user-contributed sensor data.
- Local action campaigns (anti-burning drives, carpool groups).

### v3.0 — Institutional & Enterprise
- School dashboard: manage advisories for all students.
- Corporate wellness: office air quality for remote/hybrid workers.
- API for third-party integrations.

---

*This PRD is the single source of truth for AarogyaAir implementation. All design, engineering, and testing decisions should reference this document. Update it when decisions change.*
