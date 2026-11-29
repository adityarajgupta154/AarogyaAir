# AarogyaAir — Your Family’s Winter Smog Copilot

[![CI Pipeline](https://github.com/adityarajgupta154/AarogyaAir/actions/workflows/ci.yml/badge.svg)](https://github.com/adityarajgupta154/AarogyaAir/actions/workflows/ci.yml)
[![TypeScript Strict](https://img.shields.io/badge/TypeScript-5.9%20Strict-blue.svg)](tsconfig.base.json)
[![ESLint Zero-Warning](https://img.shields.io/badge/ESLint-0%20Errors%20%2F%200%20Warnings-success.svg)](eslint.config.js)
[![Vitest V8 Coverage](https://img.shields.io/badge/Coverage-89.35%25%20Stmts-brightgreen.svg)](docs/testing.md)
[![WCAG 2.2 AA](https://img.shields.io/badge/A11y-WCAG%202.2%20AA%20Compliant-teal.svg)](docs/accessibility.md)
[![Bundle Size](https://img.shields.io/badge/Initial%20JS-103.3%20KB%20gzip-informational.svg)](scripts/check-bundle-size.mjs)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

> **One-Line Pitch:** A safety-first, hybrid-AI environmental intelligence copilot translating live pollutant telemetry, hourly forecasts, and household/school context into calm, explainable daily protection plans in English and हिन्दी.

> [!IMPORTANT]
> **Medical Disclaimer:** AarogyaAir provides general environmental precautionary guidance aligned with published CPCB, CAQM, WHO, and US EPA references. It does **not** provide medical diagnoses, clinical prescriptions, or personalized medical treatment advice, and estimated exposure indices do not measure clinical inhaled dose. Consult a qualified clinician for any respiratory symptoms or health conditions.

---

## Table of Contents

- [1. Problem Statement & Solution Pitch](#1-problem-statement--solution-pitch)
  - [The Northern India Winter Smog Crisis](#the-northern-india-winter-smog-crisis)
  - [Chosen Vertical & Golden Persona](#chosen-vertical--golden-persona)
- [2. Walkthrough Showcase & Screenshots](#2-walkthrough-showcase--screenshots)
- [3. Complete System Architecture](#3-complete-system-architecture)
  - [Multi-Tier Architecture Diagram](#multi-tier-architecture-diagram)
  - [Dynamic GenAI Decision-Making Engine](#dynamic-genai-decision-making-engine)
  - [Golden Journey Sequence Diagram](#golden-journey-sequence-diagram)
  - [Security, Privacy & Threat Model Architecture](#security-privacy--threat-model-architecture)
  - [Protection Plan Lifecycle State Machine](#protection-plan-lifecycle-state-machine)
  - [Component Layout & User Navigation Flow](#component-layout--user-navigation-flow)
- [4. Key Features & Module Deep-Dives](#4-key-features--module-deep-dives)
- [5. Mathematical & Domain Calculations](#5-mathematical--domain-calculations)
- [6. Accessibility & Inclusive Design (WCAG 2.2 AA)](#6-accessibility--inclusive-design-wcag-22-aa)
- [7. Machine-Checkable Evidence & Quality Measurements](#7-machine-checkable-evidence--quality-measurements)
- [8. Requirements Traceability Matrix](#8-requirements-traceability-matrix)
- [9. Quickstart & Local Setup](#9-quickstart--local-setup)
  - [Zero-External-Key Offline Mode](#zero-external-key-offline-mode)
  - [Environment Variables Reference](#environment-variables-reference)
  - [Available Scripts](#available-scripts)
- [10. Project Directory Structure](#10-project-directory-structure)
- [11. Data Sources & Authoritative Citations](#11-data-sources--authoritative-citations)
- [12. Honest Assumptions & Limitations](#12-honest-assumptions--limitations)
- [13. Future Roadmap](#13-future-roadmap)
- [14. License](#14-license)

---

## 1. Problem Statement & Solution Pitch

### The Northern India Winter Smog Crisis

Every winter, the Indo-Gangetic Plain experiences hazardous air pollution driven by crop residue burning, vehicular emissions, industrial discharge, low wind speeds, and severe atmospheric thermal inversion. Pollutant concentrations frequently exceed **300 to 500 µg/m³** of fine particulate matter ($\text{PM}_{2.5}$)—more than **20 to 30 times** the WHO 24-hour health guideline ($15\ \mu\text{g/m}^3$).

While raw AQI dashboards and government bulletins exist, they suffer from critical gaps for ordinary families and schools:
1. **The "Number Without Context" Trap:** Showing a parent "AQI 384" causes panic without answering operational questions: *Should my 8-year-old with asthma attend outdoor sports today?* *At what time between 11 AM and 3 PM is air cleanest for groceries?*
2. **Indoor Air Misconceptions:** Families frequently run purifiers with open windows or operate underpowered units in large halls, unaware of the **US EPA Two-Thirds CADR** sizing rule.
3. **Flawed Generic AI Advice:** Unguarded general-purpose LLMs hallucinate medical dosages, contradict real-time telemetry, or recklessly suggest outdoor jogging during Severe air episodes.

**AarogyaAir 2.1** solves this through a **hybrid deterministic-AI architecture**:
- A strict mathematical rules engine computes official CPCB sub-indices, CAQM GRAP stages, EPA air cleaner sizing, and exposure scores.
- An optional Gemini GenAI layer synthesizes empathetic, calm action wording strictly within allowlisted actions and verified numeric bounds.
- If the AI fails, times out, or hallucinates, the system automatically falls back to deterministic safety rules—ensuring zero downtime and zero unsafe recommendations.

### Chosen Vertical & Golden Persona

- **Vertical:** Consumer Environmental Health Resilience, Family Protection & School Air Safety.
- **Golden Persona:** A Dwarka, New Delhi household checking the copilot at **6:30 AM** during peak winter smog:
  - **Environment:** Live $\text{PM}_{2.5} = 182\ \mu\text{g/m}^3$ (CPCB AQI: **348**, Category: **Very Poor**, **CAQM GRAP Stage II**).
  - **Household Profile:** Mother, father, and a primary-school **child with mild asthma**.
  - **Available Resources:** One bedroom HEPA air purifier, pack of N95 masks, public transit access, no personal car.
  - **Immediate Copilot Actions:**
    - Identifies the child's asthma vulnerability and generates a high-priority advisory to keep rescue medication accessible.
    - Flags walking/cycling as unadvisable ($\text{AQI} \ge 201$ safety gate) and recommends public transit.
    - Sizes the bedroom HEPA purifier using the EPA two-thirds rule ($2/3 \times 180\ \text{sq ft} = 120\ \text{CFM}$) and provides a DIY box-fan clean-room checklist.
    - Analyzes the 5-day hourly forecast to highlight the afternoon cleaner window ($1:00\ \text{PM} - 3:00\ \text{PM}$, $\text{AQI} \approx 85$) for essential outdoor errands.

---

## 2. Walkthrough Showcase & Screenshots

All walkthrough screenshots are captured from the production build and optimized as WebP images ($< 90\ \text{KB}$ each):

| Public Landing Page (`/` — Desktop) | Delhi 6:30 AM Family Plan (`/app`) |
| :---: | :---: |
| ![AarogyaAir Public Landing Hero](docs/screenshots/landing-hero.webp) | ![Delhi 6:30 AM Asthma-Sensitive Family Plan](docs/screenshots/delhi-dashboard.webp) |
| *Visual landing page with bilingual toggle, brand atmosphere, and guest demo entrance.* | *Live CPCB AQI dial, next safe window (1:00 PM), primary actions, and hourly timeline.* |
| **Personal Exposure Tracker (`/app/exposure`)** | **Mobile 390px Responsive Workspace** |
| ![Personal Exposure Timeline and Weekly Chart](docs/screenshots/exposure-tracker.webp) | ![Mobile 390px Responsive Dashboard](docs/screenshots/mobile-dashboard.webp) |
| *Daily activity logging, protection multipliers, and accessible 7-day trend table.* | *Touch-friendly controls, responsive dials, and bottom mobile navigation bar.* |

---

## 3. Complete System Architecture

### Multi-Tier Architecture Diagram

```mermaid
flowchart TD
  subgraph ClientTier["Client Tier (React 19 + TypeScript + Vite 7)"]
    LandingPage["Public Landing Page (/)"]
    AuthView["Firebase Auth / Demo Workspace (/login)"]
    subgraph FeatureModules["Feature-Sliced Workspaces (/app/*)"]
      HomeMod["Live Dashboard (/app)"]
      IndoorMod["Indoor Air Coach (/app/indoor)"]
      EmissionsMod["Low-Emission Choices (/app/emissions)"]
      CommunityMod["Community Advisories (/app/community)"]
      ExposureMod["Personal Exposure Tracker (/app/exposure)"]
      RoutesMod["Smart Route Planner (/app/routes)"]
      AlertsMod["Predictive Alerts (/app/alerts)"]
      SimulatorMod["What-If Air Simulator (/app/simulator)"]
      VoiceMod["Voice AI Copilot (/app/voice)"]
      SchoolMod["School & Institution Safety (/app/school)"]
      ProfileMod["Household Profile & Resources (/app/profile)"]
      SettingsMod["Privacy, Cache & Account Purge (/app/settings)"]
    end
    TanStack["TanStack Query + localStorage Cache (15m TTL)"]
    TokensCSS["Design Tokens (WCAG 2.2 AA Contrast Tokens)"]
  end

  subgraph ServerTier["Backend Tier (Node.js 20 + Express 5)"]
    subgraph SecurityPipeline["Security & Reliability Middleware"]
      HelmetMW["Helmet CSP & Security Headers"]
      CorsMW["Strict CORS Policy"]
      SanitizeMW["XSS & Unicode Sanitizer"]
      RateLimitMW["Per-IP Rate Limiter (30 req/min)"]
      TimeoutMW["Request Timeout Guard (15s)"]
      AuthMW["Firebase JWKS / Mock Bearer Validator"]
    end

    subgraph DomainEngines["Deterministic Domain & Risk Engines"]
      AqiEngine["CPCB AQI & GRAP Mapper (server/services/aqiMapper.ts)"]
      AirService["Telemetry Coalescer & Cache (server/services/airQualityService.ts)"]
      RiskEngine["Deterministic Risk Engine (server/services/riskEngine.ts)"]
      PurifierMath["EPA 2/3 CADR Sizing (src/lib/purifierMath.ts)"]
      EmissionEngine["Emission Calculator & Safety Gate (src/lib/emissionMath.ts)"]
      ExposureEngine["Exposure Activity Engine (server/services/exposureEngine.ts)"]
      RoutePlanner["Corridor Route Planner (server/services/routePlanner.ts)"]
      AlertEngine["Predictive Alert Engine (server/services/alertEngine.ts)"]
      ScenarioEngine["What-If Scenario Simulator (server/services/scenarioEngine.ts)"]
      InstitutionEngine["School RBAC & Advisory (server/services/institutionService.ts)"]
      VoiceEngine["Voice Assistant NLP (server/services/voiceAssistant.ts)"]
    end

    subgraph AISafetyLayer["AI Orchestration & Guardrails"]
      PlanGen["Plan Generator (server/services/planGenerator.ts)"]
      PlanCache["15-Min In-Memory Plan Cache"]
      ZodGuard["Strict Zod Schema & RiskContext Validator"]
      ActionAllowlist["Curated Action Allowlist & Dosage Stripper"]
      GeminiClient["Gemini REST Client (server/services/aiClient.ts)"]
    end

    subgraph DataStorage["Data Persistence Layer"]
      MemStores["In-Memory Stores (Profile, Exposure, Alerts, Scenarios, Institutions)"]
      FirestoreRules["Firestore Security Rules (firestore.rules)"]
    end
  end

  subgraph ExternalServices["External Endpoints & Providers"]
    OpenMeteo["Open-Meteo Air Quality API (No Key Required)"]
    OSRMAPI["OSRM Routing Engine"]
    GoogleGemini["Google Gemini 1.5 Flash / 2.0 API"]
    FirebaseAuth["Firebase Authentication & Cloud Firestore"]
  end

  ClientTier -->|"HTTPS + Bearer Token"| SecurityPipeline
  SecurityPipeline --> DomainEngines
  AirService -->|"In-Flight Coalesced HTTP"| OpenMeteo
  RoutePlanner -->|"Route Geometry"| OSRMAPI
  ClientTier <-->|"SDK Sync & Firestore Rules"| FirebaseAuth
  DomainEngines --> PlanGen
  PlanGen --> PlanCache
  PlanGen -->|"Sanitized RiskContext (No PII)"| GeminiClient
  GeminiClient -->|"REST API"| GoogleGemini
  GoogleGemini -->|"Raw JSON"| ZodGuard
  ZodGuard --> ActionAllowlist
  ActionAllowlist -->|"Verified Safe Plan"| DomainEngines
  DomainEngines <--> DataStorage
```

---

### Dynamic GenAI Decision-Making Engine

The flowchart below demonstrates how AarogyaAir decides whether to serve a cached plan, invoke the constrained Gemini GenAI model, or fall back to the deterministic rules engine:

```mermaid
flowchart TD
  Start(["User requests Daily Protection Plan"]) --> CheckProfile{"Household profile and location exist?"}
  CheckProfile -- No --> DefaultDelhi["Load Dwarka, New Delhi baseline"]
  CheckProfile -- Yes --> FetchTelemetry["Fetch live AQI & 5-day hourly forecast"]

  DefaultDelhi --> FetchTelemetry
  FetchTelemetry --> CoalesceCheck{"Active in-flight fetch for coords?"}
  CoalesceCheck -- Yes --> AwaitExisting["Join existing Promise"]
  CoalesceCheck -- No --> CallOpenMeteo["Call Open-Meteo API"]

  AwaitExisting --> TelemetryResult{"Telemetry fetched successfully?"}
  CallOpenMeteo --> TelemetryResult

  TelemetryResult -- Failure --> ServeStale{"Is cached snapshot available?"}
  ServeStale -- Yes --> MarkStale["Serve with isStale: true"]
  ServeStale -- No --> ErrState["Return standard ApiError (503 / 500)"]

  TelemetryResult -- Success --> ComputeCPCB["Compute CPCB sub-indices: PM2.5, PM10, NO2, O3, CO"]
  ComputeCPCB --> DetermineGRAP["Determine CAQM GRAP Stage (I, II, III, or IV)"]
  DetermineGRAP --> FindWindow["Scan forecast for cleaner window (AQI <= 100)"]
  FindWindow --> BuildRiskContext["Assemble RiskContext: sensitive members, resources, language"]

  BuildRiskContext --> CheckPlanCache{"Plan cache hit for (hash, aqiBand, date)?"}
  CheckPlanCache -- Hit --> ReturnPlan(["Return cached Daily Protection Plan"])
  CheckPlanCache -- Miss --> CheckLLMConfig{"LLM_PROVIDER == 'gemini' and GENAI_API_KEY set?"}

  CheckLLMConfig -- No / Mock --> GenDeterministic["Generate deterministic safety plan from rule matrix"]
  GenDeterministic --> CacheAndReturn(["Cache 15m and return verified plan"])

  CheckLLMConfig -- Yes --> BuildPrompt["Format prompt with strict schema, allowlisted actions & zero PII"]
  BuildPrompt --> CallGemini["Execute Gemini REST call with 8s timeout"]
  CallGemini --> LLMResult{"HTTP 200 and valid JSON received?"}

  LLMResult -- No (Timeout / Quota / Bad JSON) --> FallbackDet1["Log warning; fall back to deterministic safety plan"]
  FallbackDet1 --> CacheAndReturn

  LLMResult -- Yes --> ValidateZod{"Passes Zod schema validation?"}
  ValidateZod -- No --> FallbackDet2["Reject malformed structure; fall back to deterministic plan"]
  FallbackDet2 --> CacheAndReturn

  ValidateZod -- Yes --> ValidateRules{"Actions within allowlist & numbers within RiskContext tolerances?"}
  ValidateRules -- Contradiction or Dosage detected --> FallbackDet3["Suppress unverified claim; fall back to deterministic plan"]
  FallbackDet3 --> CacheAndReturn

  ValidateRules -- Verified Clean --> AttachSource["Set source: 'gemini' and format localized text"]
  AttachSource --> CacheAndReturn
```

---

### Golden Journey Sequence Diagram

A high-fidelity sequence diagram showing the **Delhi 6:30 AM Asthmatic Child** golden user journey:

```mermaid
sequenceDiagram
  autonumber
  actor User as Parent (Dwarka, New Delhi)
  participant Client as React 19 Frontend
  participant Security as Express Security & RateLimiter
  participant AirSvc as Air Quality Service
  participant OpenMeteo as Open-Meteo AQ API
  participant RiskEng as Deterministic Risk Engine
  participant PlanGen as Plan Generator & Cache
  participant Gemini as Google Gemini REST API

  User->>Client: Opens /app at 6:30 AM
  Client->>Security: GET /api/air-quality?lat=28.59&lon=77.05
  Security->>AirSvc: Authenticate request & check rate limit
  AirSvc->>OpenMeteo: Fetch PM2.5, PM10, NO2, O3, CO & 120h forecast
  OpenMeteo-->>AirSvc: 200 OK (PM2.5 = 182 µg/m³, hourly forecast)
  AirSvc->>AirSvc: Calculate CPCB AQI (348: Very Poor, GRAP Stage II)
  AirSvc-->>Client: Return AirQualityResponse with nextSafeWindow: "1:00 PM – 3:00 PM"

  Client->>Security: GET /api/plan?lat=28.59&lon=77.05&lang=en
  Security->>PlanGen: Evaluate daily plan with household context
  PlanGen->>PlanGen: Check 15m plan cache (Miss)
  PlanGen->>RiskEng: Evaluate child asthma + N95 + HEPA + no-car context
  RiskEng->>RiskEng: Enforce walking/cycling suppressed (AQI >= 201)
  RiskEng->>RiskEng: Calculate EPA CADR (120 CFM needed for 180 sq ft bedroom)
  RiskEng-->>PlanGen: Returns deterministic baseline actions

  PlanGen->>Gemini: POST /v1beta/models/gemini-1.5-flash:generateContent
  Note over PlanGen,Gemini: Zero PII: Only numeric AQI, member age group & available resources
  Gemini-->>PlanGen: Raw JSON response with recommendations
  PlanGen->>PlanGen: Validate with Zod + match actions against allowlist
  PlanGen->>PlanGen: Verify numerical claims match RiskContext
  PlanGen-->>Client: 200 OK (Personalized Protection Plan, source: 'gemini')

  Client-->>User: Displays Air Dial (348), Action: "Keep rescue inhaler ready", Cleaner window: 1 PM
```

---

### Security, Privacy & Threat Model Architecture

A detailed diagram showing security barriers, sanitization pipelines, and data boundary controls:

```mermaid
flowchart LR
  subgraph PublicBoundary["Public / Untrusted Zone"]
    Browser["User Browser"]
  end

  subgraph EdgePipeline["Express Security Perimeter (server/middleware/)"]
    direction TB
    CSP["Helmet Content Security Policy"]
    CORS["Strict Origin CORS Guard"]
    RateLimiter["Per-IP Sliding-Window Rate Limiter (30 req/min)"]
    Sanitizer["XSS & Tag Stripping Sanitizer"]
    Timeout["15s Abort Controller"]
  end

  subgraph AuthIsolation["Authentication & Resource Isolation (server/middleware/auth.ts)"]
    direction TB
    TokenVerify["Firebase JWKS RS256 Verification"]
    GuestCheck["ALLOW_GUEST_DEMO Evaluation"]
    AntiProbing["Uniform 404 Anti-Probing on Foreign Resource ID"]
    CrossStorePurge["Cross-Store Account Cascade Purge (DELETE /api/profile/account)"]
  end

  subgraph GenAIGuardrails["AI Safety Boundary (server/validation/aiResponse.ts)"]
    direction TB
    ZeroPII["Zero PII Serialization (No names, emails, addresses)"]
    ZodParser["Strict Zod Schema Validation"]
    Allowlist["Curated Action Allowlist Matching"]
    DosageFilter["Medical Claim & Dosage Suppression"]
    NumericTolerance["Numeric Tolerance Cross-Check (+-10% of RiskContext)"]
  end

  subgraph Persistence["Storage Boundary"]
    direction TB
    MemoryStore["In-Memory Store (Ephemeral per process)"]
    Firestore["Cloud Firestore with User-Scoped Rules"]
  end

  Browser -->|"HTTPS"| EdgePipeline
  EdgePipeline --> AuthIsolation
  AuthIsolation --> GenAIGuardrails
  AuthIsolation <--> Persistence
  GenAIGuardrails -->|"Safe Payload"| Browser
```

---

### Protection Plan Lifecycle State Machine

```mermaid
stateDiagram-v2
  [*] --> Idle
  Idle --> FetchingTelemetry: User navigation or periodic refresh
  FetchingTelemetry --> Coalescing: Duplicate request in flight
  Coalescing --> TelemetryReady: Existing Promise resolves
  FetchingTelemetry --> TelemetryReady: Fresh Open-Meteo call succeeds
  FetchingTelemetry --> StaleTelemetry: Network error & cached snapshot exists
  FetchingTelemetry --> TelemetryFailed: Network error & no cache

  TelemetryFailed --> ErrorState: Render Retryable Error State
  StaleTelemetry --> EvaluatingRisk: Warn user with offline badge
  TelemetryReady --> EvaluatingRisk: Normal workflow

  EvaluatingRisk --> CheckingPlanCache: Compute CPCB sub-indices & GRAP
  CheckingPlanCache --> ActivePlan: Cache Hit (Serve instantly)
  CheckingPlanCache --> InvokingGenAI: Cache Miss & LLM enabled
  CheckingPlanCache --> DeterministicPlan: Cache Miss & LLM disabled

  InvokingGenAI --> ValidatingResponse: LLM returns JSON
  InvokingGenAI --> DeterministicPlan: LLM timeout (8s) / 500 error / Quota

  ValidatingResponse --> ActivePlan: Passes Zod + Allowlist + Numeric checks
  ValidatingResponse --> DeterministicPlan: Schema fail / Hallucination / Contradiction

  DeterministicPlan --> ActivePlan: Cache baseline rules for 15m
  ActivePlan --> [*]
```

---

### Component Layout & User Navigation Flow

```mermaid
flowchart LR
  subgraph PublicLayout["Public Space"]
    Landing["/ (Hero, Live Preview, Audience Trust, FAQ)"]
    Login["/login (Email/Password, Google OAuth, Demo Workspace)"]
    Signup["/signup (Create Account)"]
    Reset["/reset-password (Password Recovery)"]
  end

  subgraph AppShellView["Authenticated / Demo AppShell (/app)"]
    NavHeader["App Header (Bilingual Toggle, Location Selector, Profile Avatar)"]
    BottomNav["Mobile 390px Navigation Bar"]

    subgraph CoreViews["Core Dashboards & Intelligence"]
      Dashboard["/app (Live AQ Dial, GRAP Status, Safe Window, Daily Plan)"]
      Indoor["/app/indoor (EPA 2/3 CADR Purifier Sizer, DIY Box-Fan Guide)"]
      Emissions["/app/emissions (Low-Emission Alternatives, Commute Comparison)"]
      Community["/app/community (Advisory Builder, WhatsApp/SMS Templates)"]
    end

    subgraph AdvancedModules["Advanced 2.1 Modules"]
      Exposure["/app/exposure (Activity Log, 7-Day Relative Trend)"]
      Routes["/app/routes (Corridor Geometry, Exposure Comparison)"]
      Alerts["/app/alerts (Threshold Alerts, Predictive Push)"]
      Simulator["/app/simulator (What-If Policy & Weather Scenarios)"]
      Voice["/app/voice (Bilingual Speech Recognition & Synthesis)"]
      School["/app/school (Institution Multi-Member RBAC)"]
    end

    subgraph AccountManagement["Settings & Account"]
      Profile["/app/profile (Family Members, Sensitivities, Resources)"]
      Settings["/app/settings (Cache Controls, Account Purge)"]
    end
  end

  Landing -->|"Get Started"| Dashboard
  Landing -->|"Sign In"| Login
  Login -->|"Demo Mode"| Dashboard
  Login -->|"Auth Success"| Dashboard
  Dashboard <--> CoreViews
  Dashboard <--> AdvancedModules
  Dashboard <--> AccountManagement
```

---

## 4. Key Features & Module Deep-Dives

| Feature Module | Key Capabilities | Technical Guardrail & Safety Gate |
| --- | --- | --- |
| **Live AQ & CPCB GRAP Dashboard** | Displays official CPCB AQI, category colors, dominant pollutant, CAQM GRAP stage (I–IV), and the next safe outdoor window. | Extrapolates severe breakpoints deterministically; zero fake zeros. Stale fallback on network drop. |
| **Indoor Clean-Air Room Coach** | Recommends clean-air sanctuary room setup, calculates required CADR, verifies purifier sufficiency, and provides DIY Box-Fan instructions. | Strict **US EPA Two-Thirds CADR** sizing rule ($A \times 2/3$). Never suggests ozone-generating ionizers. |
| **Low-Emission Commute Choices** | Compares $\text{g CO}_2\text{e}$ across petrol, diesel, EV, public transport, and carpooling, with fuel idling savings. | **Safety Gate:** Walking and cycling options are **suppressed** when $\text{AQI} \ge 201$ to prevent deep inhalation of toxins. |
| **Community Air Advisories** | Generates verified, actionable public advisories in English and हिन्दी for housing societies, WhatsApp groups, and schools. | 1-click clipboard copy with character counts, clear source attribution, and medical disclaimers. |
| **Personal Exposure Tracker** | Logs daily activities (outdoor run, school transit, indoor work) with duration and calculates relative cumulative environmental exposure index. | Explicitly labelled as a **relative environmental routine score**, never a clinical inhaled dose. |
| **Smart Route Planner** | Evaluates commute routes between origin and destination, displaying corridor road geometry and relative exposure comparisons. | Uses real OSRM geometry with smooth curved fallbacks. Never fabricates road-level sensor hotspots. |
| **Predictive Air Alerts** | Monitored alert center warning of upcoming evening smog spikes, GRAP threshold shifts, and morning cleaner windows. | User-configurable quiet hours, SMS/WhatsApp payload formatting, and push notification toggles. |
| **What-If Air Simulator** | Simulates future air quality scenarios: rain washout, stubble burning shifts, odd-even vehicular restrictions, or school closures. | Bounded percentage adjustments cross-checked against baseline meteorological limits. |
| **Voice AI Copilot** | Hands-free bilingual voice assistant supporting speech recognition and synthesis in Hindi and English. | Sanitized speech queries routed through the same allowlist guardrail as text. |
| **School & Institution Mode** | Multi-member institutional air management with Role-Based Access Control (**Owner**, **Admin**, **Coordinator**, **Parent**). | Owners manage memberships; coordinators issue advisories; parent notifications are read-only. |

---

## 5. Mathematical & Domain Calculations

Every quantitative output in AarogyaAir is computed deterministically in shared and backend engines before optional LLM phrasing:

### 1. Indian CPCB AQI Linear Sub-Index Formula
**Implementation:** [`server/services/aqiMapper.ts`](server/services/aqiMapper.ts)

For each pollutant concentration $C_p$ ($\text{PM}_{2.5}$, $\text{PM}_{10}$, $\text{NO}_2$, $\text{O}_3$, $\text{CO}$):

$$I_p = \frac{I_{\text{hi}} - I_{\text{lo}}}{BP_{\text{hi}} - BP_{\text{lo}}} \times (C_p - BP_{\text{lo}}) + I_{\text{lo}}$$

- Overall **CPCB AQI** = $\max_p(I_p)$, with `dominantPollutant = argmax_p(I_p)`.
- **CAQM GRAP Triggers:** Stage I ($\text{AQI} \ge 201$), Stage II ($\text{AQI} \ge 301$), Stage III ($\text{AQI} \ge 401$), Stage IV ($\text{AQI} \ge 451$).
- Concentrations exceeding the top breakpoint extrapolate along the final segment slope rather than capping artificially.

### 2. US EPA Two-Thirds CADR Air Purifier Sizing
**Implementation:** [`src/lib/purifierMath.ts`](src/lib/purifierMath.ts)

Based on the US EPA *Guide to Air Cleaners in the Home* (assuming standard 8-foot / 2.44 m ceilings):
1. Convert room dimensions to square feet ($A_{\text{sq ft}}$).
2. Calculate minimum recommended tobacco-smoke Clean Air Delivery Rate (CADR):

$$\text{Minimum CADR (CFM)} = \left\lceil \frac{2}{3} \times A_{\text{sq ft}} \right\rceil$$

3. Status rating:
   - **Adequate:** $\text{CADR} \ge \text{Minimum CADR}$
   - **Marginal:** $0.7 \times \text{Minimum} \le \text{CADR} < \text{Minimum}$
   - **Underpowered:** $\text{CADR} < 0.7 \times \text{Minimum}$
4. Air Changes per Hour: $\text{ACH} = \frac{\text{CADR} \times 60}{A_{\text{sq ft}} \times 8}$.

### 3. WHO 2021 Guideline Comparison
**Implementation:** [`src/components/plan/ImpactExplanation.tsx`](src/components/plan/ImpactExplanation.tsx)

$$\text{WHO 24h Multiple} = \frac{C_{\text{PM2.5}}}{15\ \mu\text{g/m}^3}$$

*(e.g., at $\text{PM}_{2.5} = 182\ \mu\text{g/m}^3$, the air contains $12.1\times$ the WHO recommended 24-hour limit).*

### 4. Relative Environmental Exposure Routine Index
**Implementation:** [`server/services/exposureEngine.ts`](server/services/exposureEngine.ts)

For an activity with duration $d$ (minutes) and recorded regional AQI $Q$:

$$E = \frac{Q}{100} \times \frac{d}{60} \times w_{\text{act}} \times m_{\text{prot}} \times 10$$

- Activity weight $w_{\text{act}}$: Outdoor strenuous `1.45`, Walking `1.20`, Commuting `1.00`, Indoor `0.35`.
- Protection multiplier $m_{\text{prot}}$: N95 respirator `0.55`, Indoor HEPA room `0.45`, Unprotected `1.00`.

---

## 6. Accessibility & Inclusive Design (WCAG 2.2 AA)

AarogyaAir is engineered from the ground up for full compliance with **WCAG 2.2 AA**:

1. **Semantic Color Tokens & Calm Aesthetics:**
   - Designed to avoid sensory panic during severe smog episodes. Uses mint `#EAF4EF`, deep forest teal `#124E49`, warm amber `#E8B95D`, and muted slate `#55676C`.
   - Darkened `--text-muted` to `#55676C` ($5.27:1$ on mint) and `--accent-severe` to `#9F3836` ($5.84:1$ on `#FBEAEA`).
2. **Automated Contrast Audit:** All **31 semantic token pairs** pass WCAG AA:

| Token Pair | Foreground | Background | Measured Ratio | WCAG AA Req | Status |
| --- | --- | --- | --- | --- | --- |
| `text-primary` on `surface-primary` | `#24343A` | `#FFFFFF` | **12.90:1** | 4.5:1 | **Pass** |
| `text-primary` on `surface-mint` | `#24343A` | `#EAF4EF` | **11.48:1** | 4.5:1 | **Pass** |
| `text-heading` on `surface-primary` | `#124E49` | `#FFFFFF` | **9.50:1** | 4.5:1 | **Pass** |
| `text-secondary` on `surface-primary` | `#53666B` | `#FFFFFF` | **6.03:1** | 4.5:1 | **Pass** |
| `text-muted` on `surface-mint` | `#55676C` | `#EAF4EF` | **5.27:1** | 4.5:1 | **Pass** |
| `accent-severe` on `accent-severe-surface` | `#9F3836` | `#FBEAEA` | **5.84:1** | 4.5:1 | **Pass** |
| `focus-ring` on `surface-primary` | `#176B63` | `#FFFFFF` | **6.33:1** | 3.0:1 | **Pass** |

3. **Screen Reader & Keyboard Navigation:**
   - Route transitions trigger automatic `<title>` updates and programmatically move keyboard focus to the page `<h1>` heading.
   - Includes a visible `Skip to main content` keyboard link.
   - Interactive SVG charts (Exposure trend, Risk timeline) provide accessible `<table>` fallback summaries.
   - Zero serious or critical violations across all 15 routes verified via `@axe-core/playwright`.

---

## 7. Machine-Checkable Evidence & Quality Measurements

Every claim in this repository is verified through automated gates. Executed and confirmed on **2026-11-30**:

| Judging Criterion | Gate / Command | Measured Output (`2026-11-30`) | Status |
| --- | --- | --- | :---: |
| **Code Quality** | `npm run typecheck` | `tsc --noEmit && tsc -p tsconfig.server.json --noEmit` — 0 errors | **Passed** |
| **Code Quality** | `npm run lint` | ESLint strict (`max-lines: 400`, `complexity: 15`, `max-lines-per-function: 120`) — 0 errors, 0 warnings, 0 `eslint-disable`, 0 `@ts-ignore` | **Passed** |
| **Code Quality** | `npm run format:check` | Prettier check across `src/`, `server/`, `tests/` — all files formatted | **Passed** |
| **Efficiency** | `npm run check:deps` | Scanned all `20` production dependencies — 20/20 actively referenced | **Passed** |
| **Accessibility** | `npm run check:contrast` | Automated token contrast suite — 31/31 pairs pass WCAG AA ($4.66:1$ – $12.90:1$) | **Passed** |
| **Testing** | `npm run test:coverage` | Vitest + V8 engine: **43 suites passed, 103 tests passed** (1 suite CI-only) | **Passed** |
| **V8 Coverage** | `npm run test:coverage` | **Statements: 89.35%** ($\ge 85\%$), **Branches: 75.14%** ($\ge 75\%$), **Functions: 92.98%** ($\ge 85\%$), **Lines: 91.15%** ($\ge 87\%$) | **Passed** |
| **Testing & A11y** | `npx playwright test` | **7/7 Chromium E2E specs passed (`53.2s`)** — 0 axe serious/critical violations | **Passed** |
| **Efficiency** | `npm run check:bundle` | Initial JS: **103.3 KB** gzip ($\le 180\ \text{KB}$); largest chunk: **117.1 KB** gzip ($\le 120\ \text{KB}$) | **Passed** |
| **Security** | `npm run check:secrets` | Regex scan of `src/` and `dist/` — **0** API keys or secrets detected | **Passed** |
| **Hackathon Limit** | `npm run check:repo-size` | Source tree: **1.95 MB**; Tracked git: **0.89 MB** (136 files, limit: $< 10\ \text{MB}$) | **Passed** |

---

## 8. Requirements Traceability Matrix

| Requirement | Implementation File(s) | Automated Test / Verification |
| --- | --- | --- |
| **Live AQ & CPCB GRAP** | [`server/services/openMeteo.ts`](server/services/openMeteo.ts), [`aqiMapper.ts`](server/services/aqiMapper.ts) | `tests/unit/aqiMapper.test.ts`, `tests/unit/openMeteo.test.ts` |
| **Household Profile & Purge** | [`server/routes/profile.ts`](server/routes/profile.ts), [`src/routes/Profile.tsx`](src/routes/Profile.tsx) | `tests/integration/profileRoute.test.ts`, `accountPurge.test.ts` |
| **Hybrid AI Plan & Guardrails**| [`server/services/planGenerator.ts`](server/services/planGenerator.ts), [`aiResponse.ts`](server/validation/aiResponse.ts) | `tests/unit/goldenJourneys.test.ts`, `aiResponseValidation.test.ts` |
| **Indoor Air Coach (EPA 2/3)** | [`src/lib/purifierMath.ts`](src/lib/purifierMath.ts), [`src/components/indoor/`](src/components/indoor/PurifierSizer.tsx) | `tests/unit/purifierSizing.test.ts`, `tests/unit/indoorAdviceRoute.test.ts` |
| **Low-Emission Commute** | [`src/lib/emissionMath.ts`](src/lib/emissionMath.ts), [`src/components/emissions/`](src/components/emissions/LowEmissionChoices.tsx) | `tests/unit/emissionCalculator.test.ts`, `lowEmissionEngine.test.ts` |
| **Community Advisories** | [`server/services/communityAdvisory.ts`](server/services/communityAdvisory.ts), [`src/components/community/`](src/components/community/CommunityAdvisoryBuilder.tsx) | `tests/unit/communityAdvisory.test.ts`, `communityAdvisoryRoute.test.ts` |
| **Personal Exposure Tracker** | [`server/services/exposureEngine.ts`](server/services/exposureEngine.ts), [`src/features/exposure/`](src/features/exposure/useExposureTracker.ts) | `tests/unit/exposureEngine.test.ts`, `tests/integration/exposureRoute.test.ts` |
| **Smart Route Planner** | [`server/services/routePlanner.ts`](server/services/routePlanner.ts), [`src/features/routes/`](src/features/routes/RouteGeometryMap.tsx) | `tests/unit/routePlanner.test.ts`, `routesCompareRoute.test.ts` |
| **Predictive Air Alerts** | [`server/services/alertEngine.ts`](server/services/alertEngine.ts), [`src/features/alerts/`](src/features/alerts/useAlertsCentre.ts) | `tests/unit/alertEngine.test.ts`, `tests/integration/alertsRoute.test.ts` |
| **What-If Air Simulator** | [`server/services/scenarioEngine.ts`](server/services/scenarioEngine.ts), [`src/features/simulator/`](src/features/simulator/useWhatIfSimulator.ts) | `tests/unit/scenarioEngine.test.ts`, `scenariosRoute.test.ts` |
| **Voice AI Copilot** | [`server/services/voiceAssistant.ts`](server/services/voiceAssistant.ts), [`src/features/voice/`](src/features/voice/useVoiceCopilot.ts) | `tests/unit/voiceAssistant.test.ts`, `tests/integration/voiceRoute.test.ts` |
| **School Safety Mode & RBAC** | [`server/services/institutionService.ts`](server/services/institutionService.ts), [`src/features/school/`](src/features/school/useSchoolMode.ts) | `tests/unit/institutionService.test.ts`, `institutionsRoute.test.ts` |
| **WCAG 2.2 AA Accessibility** | [`src/styles/tokens.css`](src/styles/tokens.css), [`src/hooks/useRouteMetadata.ts`](src/hooks/useRouteMetadata.ts) | `npm run check:contrast`, `tests/e2e/accessibility.spec.ts` |

---

## 9. Quickstart & Local Setup

### Zero-External-Key Offline Mode

AarogyaAir runs completely offline without external credentials for judges and developers:

```bash
# 1. Clone repository
git clone https://github.com/adityarajgupta154/AarogyaAir.git
cd AarogyaAir

# 2. Install dependencies
npm install

# 3. Copy sample environment file
cp .env.example .env

# 4. Start local development environment (Client: 5173, Server: 3001)
AUTH_PROVIDER=mock LLM_PROVIDER=mock npm run dev
```

- **Web Application:** `http://localhost:5173/`
- **Demo Workspace Direct Link:** `http://localhost:5173/app`
- **Backend Health Check:** `http://localhost:3001/api/health`

### Environment Variables Reference

See [`.env.example`](.env.example) for all configurable keys:

| Variable | Default / Example | Purpose |
| --- | --- | --- |
| `PORT` | `3001` | Express server port |
| `OPENMETEO_BASE_URL` | `https://air-quality-api.open-meteo.com/v1/air-quality` | Telemetry endpoint (No API key needed) |
| `GENAI_API_KEY` | `""` | Optional Google Gemini API key (never sent to client) |
| `LLM_PROVIDER` | `gemini` \| `mock` | `mock` enables 100% deterministic offline protection plans |
| `AUTH_PROVIDER` | `firebase` \| `mock` | `mock` enables guest demo access and local testing tokens |
| `ALLOW_GUEST_DEMO` | `true` | Allows one-click guest access without credentials |
| `DATABASE_URL` | `memory` | In-memory backend storage for fast zero-database local dev |
| `RATE_LIMIT_WINDOW_MS` | `60000` | Rate limiting sliding window in ms (1 minute) |
| `RATE_LIMIT_MAX` | `30` | Maximum requests per IP per window |
| `VITE_FIREBASE_*` | Firebase project config | Public Firebase Web SDK configuration (client runtime) |

### Available Scripts

| Command | Action |
| --- | --- |
| `npm run dev` | Runs both client (Vite) and backend (Express) concurrently |
| `npm run preflight` | **Master 10-Gate CI Suite:** TS, Lint, Prettier, Deps, A11y, Coverage, Build, Bundle, Secrets, Size |
| `npm run test` | Runs all Vitest unit and integration suites |
| `npm run test:coverage` | Runs Vitest with V8 coverage enforcement ($> 85\%$ threshold) |
| `npm run test:e2e` | Runs Playwright Chromium end-to-end and axe-core accessibility tests |
| `npm run check:contrast` | Audits all 31 color token combinations against WCAG 2.2 AA |
| `npm run check:bundle` | Validates gzipped production bundle size against performance budgets |
| `npm run check:secrets` | Scans client source and production build for leaked API secrets |
| `npm run check:repo-size`| Verifies repository size remains under the $< 10\ \text{MB}$ limit |

---

## 10. Project Directory Structure

```text
AarogyaAir/
├── .github/
│   ├── dependabot.yml              # Automated dependency vulnerability scanning
│   └── workflows/ci.yml            # GitHub Actions CI with full 10-gate preflight pipeline
├── docs/
│   ├── aarogyaair-2.1-audit.md     # Initial deep architecture audit
│   ├── accessibility.md            # WCAG 2.2 AA token & screen-reader audit
│   ├── architecture.md             # System architecture & key design decisions
│   ├── audit-100.md                # 100/100 criteria evidence report
│   ├── calculations.md             # Mathematical foundations & formulas
│   ├── PRD.md                      # Product Requirements Document
│   ├── requirements-matrix.md      # Full requirement traceability table
│   ├── screenshots/                # WebP compressed walkthrough visuals (< 90 KB)
│   └── threat-model.md             # STRIDE security & privacy threat model
├── public/
│   ├── images/hero-family-scene.webp # Optimized 66 KB family visual
│   └── firebase-messaging-sw.js    # Service worker for push alerts
├── scripts/
│   ├── check-bundle-size.mjs       # Production bundle gzip budget validator
│   ├── check-client-secrets.mjs    # Secret leak detection scanner
│   ├── check-contrast.mjs          # WCAG 2.2 AA color contrast token checker
│   ├── check-repo-size.mjs         # Repository total size checker (< 10 MB)
│   ├── check-unused-deps.mjs       # Production dependency usage scanner
│   └── preflight.mjs               # Master 10-gate sequential preflight runner
├── server/
│   ├── middleware/                 # Security, auth, sanitization, rate limiting
│   ├── routes/                     # Validated Express routes (AQ, Plan, Exposure, etc.)
│   ├── services/                   # CPCB mapper, risk engine, purifier sizing, AI client
│   ├── store/                      # Memory stores for profile, alerts, scenarios, etc.
│   └── validation/                 # Zod schemas, AI response guardrails, env checks
├── src/
│   ├── components/                 # Reusable UI primitives (Radix UI + Tailwind)
│   ├── context/                    # AuthContext and ProfileContext
│   ├── contracts/                  # Shared Zod API contracts across client & server
│   ├── features/                   # Feature-sliced modules (Exposure, School, Routes, etc.)
│   ├── hooks/                      # useAirQuality, useGeolocation, useRouteMetadata
│   ├── lib/                        # Math libraries (purifier, emissions, AQI meta, i18n)
│   ├── routes/                     # Lean route view composers (< 180 lines)
│   └── styles/tokens.css           # Semantic color & spacing tokens (WCAG AA)
├── tests/
│   ├── e2e/                        # Playwright user journeys & axe-core a11y tests
│   ├── integration/                # Adversarial security, account purge, route tests
│   ├── rules/                      # Firestore security rules emulator tests
│   └── unit/                       # Unit tests for CPCB AQI, CADR, Risk, AI validation
├── .env.example                    # Comprehensive environment template
├── firestore.rules                 # Cloud Firestore security rules
├── package.json                    # Project metadata, dependencies, scripts
├── tsconfig.base.json              # Strict TypeScript base configuration
└── vite.config.ts                  # Vite 7 build configuration with lazy chunks
```

---

## 11. Data Sources & Authoritative Citations

1. **Air Quality Telemetry & Forecasts:** [Open-Meteo Air Quality API](https://open-meteo.com/en/docs/air-quality-api) — Open data licensed under Non-Commercial/Attribution; provides hourly $\text{PM}_{2.5}$, $\text{PM}_{10}$, $\text{NO}_2$, $\text{O}_3$, and $\text{CO}$ forecasts.
2. **Indian National AQI & Breakpoints:** [Central Pollution Control Board (CPCB)](https://cpcb.nic.in/AQI_Bulletin.html) — Breakpoints and dominant pollutant criteria implemented in `server/services/aqiMapper.ts`.
3. **Emergency Response Framework:** [Commission for Air Quality Management (CAQM)](https://caqm.nic.in) — Graded Response Action Plan (GRAP Stages I–IV) triggers.
4. **Health Guideline Reference:** [WHO Global Air Quality Guidelines (2021)](https://www.who.int/publications/i/item/9789240034228) — $15\ \mu\text{g/m}^3$ 24-hour mean $\text{PM}_{2.5}$ benchmark.
5. **Indoor Air Filtration:** [US EPA Guide to Air Cleaners in the Home (2nd Ed.)](https://www.epa.gov/indoor-air-quality-iaq/guide-air-cleaners-home) — Clean Air Delivery Rate (CADR) Two-Thirds Room Sizing Rule.

*Disclaimer:* AarogyaAir is an independent open-source project and is not officially affiliated with or endorsed by CPCB, CAQM, WHO, US EPA, or Open-Meteo.

---

## 12. Honest Assumptions & Limitations

1. **Regional Gridded Telemetry vs. Hyperlocal Sensor Nodes:** Open-Meteo telemetry provides regional modeled grid data ($\approx 11\ \text{km}$ resolution). Street-level micro-hotspots are not fabricated; where local sensors are absent, the copilot clearly labels data as regional estimates.
2. **Ephemeral In-Memory Server State:** Default deployment uses in-memory backend storage (`Map`) for rapid zero-dependency demonstration. In production, persistent records sync to Cloud Firestore when configured.
3. **Local Java Requirement for Firestore Rules:** `tests/rules/firestoreRules.test.ts` uses `@firebase/rules-unit-testing`, which requires Java 17+ to run the local Firestore emulator. When Java is not installed locally, these two tests are skipped gracefully and executed in [GitHub Actions CI](.github/workflows/ci.yml).
4. **Upstream Transitive Dependency Advisories:** `npm audit --omit=dev` reports 4 high-severity transitive advisories in `@grpc/grpc-js <= 1.13.5` bundled deep inside `firebase@13.4.0/@firebase/firestore` for Node.js fallback (the browser runtime uses standard HTTPS WebChannel).
5. **Performance Measurement Environment:** Performance is verified via Playwright Chromium E2E headless benchmarks and Vite bundle gzip budgets ($103.3\ \text{KB}$ initial JS, $66.3\ \text{KB}$ WebP hero). Standalone mobile Lighthouse CLI scores are not claimed here.

---

## 13. Future Roadmap

- [ ] **CPCB CAAQMS Station Integration:** Direct ingestion of public continuous ambient air quality monitoring station feeds alongside Open-Meteo regional models.
- [ ] **Community Clean-Air Spaces Directory:** Crowdsourced, verified directory of clean-air public sanctuaries (libraries, metro stations, shopping complexes) with verified HEPA filtration.
- [ ] **Wearable & Sensor BLE Sync:** Optional Bluetooth Low Energy (BLE) integration with portable $\text{PM}_{2.5}$ monitors (Atmotube, Sensirion) for personalized micro-exposure tracking.
- [ ] **Regional Language Voice Models:** Expanding speech recognition and synthesis beyond Hindi and English to Punjabi, Bengali, Marathi, and Tamil.

---

## 14. License

Distributed under the **MIT License**. See [`LICENSE`](LICENSE) for details.
