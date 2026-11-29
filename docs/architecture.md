# AarogyaAir — Architecture Document

> **Version:** 2.1 · **Status:** Verified against Implemented Codebase
> **Stack:** React 19 + TypeScript + Vite · Radix UI + Tailwind CSS · Express 5 + Zod v4 · Gemini REST API + Open-Meteo

---

## 1. System Overview

AarogyaAir is a client-server web application pairing a calm React SPA with a hardened Node.js/Express backend. The backend fetches and caches Open-Meteo pollutant readings, maps concentrations to India's CPCB National AQI breakpoints and Delhi-NCR GRAP stages, runs deterministic risk and impact engines, and optionally personalizes plans/advisories via the Google Gemini REST API behind strict schema, semantic, and fallback guardrails.

```
┌──────────────────────────────────────────────────────────────────┐
│                     CLIENT  (Browser)                            │
│  React 19 · TypeScript strict · Vite 7 · Tailwind · Radix UI     │
│  React Router v7 · TanStack Query v5 · React Context             │
│                                                                  │
│  ┌────────────┐ ┌──────────┐ ┌──────────┐ ┌────────────────┐   │
│  │ Air Safety │ │ Risk     │ │ Indoor   │ │ Community      │   │
│  │ Dial       │ │ Timeline │ │ Coach    │ │ Advisory       │   │
│  └────────────┘ └──────────┘ └──────────┘ └────────────────┘   │
│                         │ HTTP / JSON (/api proxy in dev)        │
└─────────────────────────┼────────────────────────────────────────┘
                          │
┌─────────────────────────┼────────────────────────────────────────┐
│                     SERVER  (Express 5)                           │
│  Node.js 20+ · TypeScript strict · Zod v4                        │
│                                                                   │
│  ┌────────────────────────────────────────────────────────────┐  │
│  │  Middleware Pipeline                                        │  │
│  │  CORS → Security Headers → JSON (16kb) → Sanitizer →        │  │
│  │  Tiered Rate Limiter → Route Zod Validation → Error Handler │  │
│  └────────────────────────────────────────────────────────────┘  │
│                                                                   │
│  ┌─ Routes ──────────────────┐  ┌─ Services ──────────────────┐ │
│  │ GET  /api/health          │  │ openMeteo.ts (retry/5s)     │ │
│  │ GET  /api/air-quality     │  │ airQualityCache.ts (15m TTL)│ │
│  │ POST/GET/DEL /api/profile │  │ airQualityService.ts        │ │
│  │ POST /api/plan            │  │ aqiMapper.ts (CPCB/GRAP)    │ │
│  │ POST /api/indoor-advice   │  │ riskEngine.ts (baseline)    │ │
│  │ POST /api/emission-alt*   │  │ aiClient.ts (Gemini REST)   │ │
│  │ POST /api/community-adv*  │  │ promptTemplates.ts (no PII) │ │
│  └───────────────────────────┘  │ planGenerator.ts (hybrid)   │ │
│                                 │ purifierSizing.ts (EPA 2/3) │ │
│  ┌─ Validation ──────────────┐  │ emissionCalculator.ts       │ │
│  │ aiResponse.ts (Zod+checks)│  │ lowEmissionEngine.ts        │ │
│  │ env.ts (EnvSchema+redact) │  │ communityAdvisory.ts        │ │
│  └───────────────────────────┘  └─────────────────────────────┘ │
│                                                                   │
│  ┌─ Store ───────────────────┐                                    │
│  │ profileStore.ts           │ (In-memory Map<string, Profile>)   │
│  └───────────────────────────┘                                    │
└──────────────────────────────────────────────────────────────────┘
          │                                   │
   ┌──────▼──────────┐             ┌──────────▼──────────┐
   │ Open-Meteo      │             │ Google Gemini API   │
   │ Air Quality API │             │ REST v1beta (15s)   │
   │ + Geocoding API │             │ JSON response mode  │
   │ (free, no key)  │             │ GENAI_API_KEY env   │
   └─────────────────┘             └─────────────────────┘
```

---

## 2. Frontend Architecture

### 2.1 Stack

| Layer | Choice | Why |
|---|---|---|
| Framework | React 19 | Modern component model, concurrent rendering, TypeScript strict support |
| Language | TypeScript (strict) | Compile-time safety (`noUncheckedIndexedAccess`, `noUnusedLocals`) |
| Build | Vite 7 | Fast HMR, chunk splitting, `/api` dev proxy |
| Styling | Tailwind CSS + CSS tokens | Design-token-driven Calm Command Center theme (`src/styles/tokens.css`) |
| Components | Custom primitives + Radix UI | Accessible Dialog, Select, Slider, Switch, Tabs, Accordion, Toast, Tooltip |
| Routing | React Router v7 | Lazy-loaded routes wrapped in `AppShell` |
| Server state | TanStack Query v5 | Caching (`15m staleTime`), retry, and seamless localStorage offline fallback |
| Client state | React Context (`ProfileContext`) | Household profile, `en`/`hi` language toggle, explicit consent & delete flows |

### 2.2 Directory Structure

```
src/
├── main.tsx                        Mounts App + global stylesheet
├── App.tsx                         QueryClientProvider + ProfileProvider + BrowserRouter + lazy routes
├── routes/
│   ├── Onboarding.tsx              City search (Open-Meteo Geocoding), preset Indian cities, geolocation, demo
│   ├── Home.tsx                    Air Safety Dial, "What should I do now?", RiskTimeline, offline banner
│   ├── Profile.tsx                 Add/edit/remove members, schedule, resources, consent toggle, delete dialog
│   ├── IndoorCoach.tsx             EPA CADR calculator, ventilation window, indoor source checklist
│   ├── Emissions.tsx               Trip mode comparison, CO2e savings, AQI safety gate
│   ├── Community.tsx               Society/school WhatsApp & SMS advisory builder
│   └── Settings.tsx                EN/HI language switcher, clear cache, delete profile, authoritative sources
├── components/
│   ├── ui/                         15 accessible primitives (Button, Card, Badge, Input, Select, Modal, Toggle, ...)
│   ├── layout/AppShell.tsx         Skip-link, header, desktop nav rail, mobile tab bar, persistent medical disclaimer
│   ├── air-status/AirSafetyDial.tsx 270° radial SVG gauge, WHO comparison, screen-reader live status
│   ├── household/HouseholdMemberCard.tsx
│   ├── plan/
│   │   ├── RiskTimeline.tsx        Semantic <ol> timeline with ArrowUp/ArrowDown keyboard support
│   │   ├── RecommendationCard.tsx
│   │   └── ImpactExplanation.tsx   Expandable rationale, data trigger, limitations, CPCB/WHO/EPA links
│   ├── indoor/
│   │   ├── PurifierSizer.tsx       Form + live CADR math
│   │   ├── CleanRoomGuide.tsx      Room SVG + CADR status + low-cost fallback
│   │   ├── VentilationAdvisor.tsx  Window opening advice & clean window display
│   │   └── IndoorSourceChecklist.tsx
│   ├── emissions/
│   │   ├── LowEmissionChoices.tsx
│   │   └── ImpactCard.tsx          Before/after CO2e bars + transparent factor assumptions
│   └── community/
│       ├── CommunityAdvisoryBuilder.tsx
│       ├── CommunityAdvisoryPreview.tsx
│       ├── AdvisoryPreview.tsx
│       └── ShareActions.tsx        Copy to clipboard, wa.me share link, .txt download
├── context/ProfileContext.tsx      localStorage + `/api/profile` sync + sample Delhi family loader
├── hooks/
│   ├── useAirQuality.ts            TanStack Query + localStorage stale snapshot fallback
│   └── useGeolocation.ts           Browser Geolocation wrapper with bilingual errors
├── lib/
│   ├── api.ts                      Typed fetch wrappers + preset Indian cities + geocoding search
│   ├── aqiMeta.ts                  7 CPCB categories + 4 GRAP stage labels & color tokens
│   ├── purifierMath.ts             Shared EPA two-thirds CADR & ventilation window logic
│   ├── emissionMath.ts             Shared CO2e factor math, idling calculation, AQI safety gate
│   ├── communityTemplates.ts       Shared privacy sanitizer (`sanitizePublicText`) & advisory templates
│   ├── i18n.ts                     EN/HI dictionary (`t()`) with English fallback
│   └── utils.ts                    `cn()` class merge helper
├── types/                          Shared frontend + backend TypeScript contracts
└── styles/                         `tokens.css` & `globals.css` (reduced motion, focus rings)
```

---

## 3. Backend Architecture

### 3.1 Stack & Middleware Pipeline

- **Runtime:** Node.js 20+, **Express 5**, **TypeScript** (`tsconfig.server.json` with `NodeNext`).
- **Validation:** Zod v4 (`z.strict()` schemas inline on each route + `aiResponse.ts` + `env.ts` + `OpenMeteoResponseSchema`).
- **HTTP & GenAI:** Native `fetch` to Open-Meteo and Google Gemini REST API (`generativelanguage.googleapis.com/v1beta`).

Middleware order in `server/index.ts`:
1. `createCorsMiddleware(allowedOrigins)` — restricts CORS origins via `ALLOWED_ORIGIN`
2. `securityHeaders` (`server/middleware/security.ts`) — sets CSP, `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy`, `Permissions-Policy`, and conditional HSTS
3. `express.json({ limit: '16kb' })`
4. `sanitizeRequest` (`server/middleware/sanitize.ts`) — strips HTML tags and control characters from inputs
5. Tiered `createRateLimiter` (`server/middleware/rateLimiter.ts`):
   - `/api/health`: exempt
   - `/api/air-quality`, `/api/profile`, `/api/indoor-advice`, `/api/emission-alternatives`: `RATE_LIMIT_MAX_REQUESTS` (default `30` / `60s`)
   - `/api/plan`, `/api/community-advisory`: `min(10, RATE_LIMIT_MAX_REQUESTS)` (default `10` / `60s`)
6. Route handlers with inline Zod request validation
7. `errorHandler` (`server/middleware/errorHandler.ts`) — handles `SyntaxError` JSON errors (400) and uncaught exceptions (500) without exposing stack traces or secrets

### 3.2 Caching & Fault Tolerance

| Mechanism | Scope | TTL / Timeout | Fallback |
|---|---|---|---|
| `AirQualityCache` | `aq:${lat.toFixed(2)},${lon.toFixed(2)}` | 15 min TTL | `getStale(key)` returned with `isStale: true` if Open-Meteo fails |
| `fetchOpenMeteoAirQuality` | Open-Meteo HTTP call | 5s timeout, 1 retry | Throws `UpstreamAirQualityError` → route serves stale cache or safe `502 UPSTREAM_ERROR` |
| `createGeminiClient` | Gemini REST call | 15s timeout | Throws `AiClientError` → `planGenerator` / `communityAdvisory` return deterministic rule-based output (`source: 'deterministic'`) |
| Client `useAirQuality` | `aarogyaair_last_aqi_v1` in `localStorage` | Fallback only | Serves last saved snapshot with `isStale: true` if server is unreachable |

### 3.3 Persistence

`server/store/profileStore.ts` stores consenting household profiles in an in-memory `Map<string, HouseholdProfile>` behind a `ProfileRepository` interface (`create`, `findById`, `delete`), paired with browser `localStorage` persistence in `ProfileContext.tsx`. This keeps the repository footprint under 1 MB with zero native binary dependencies while keeping storage cleanly swappable in future versions.

---

## 4. Development & Build Scripts

| Script | Command | Purpose |
|---|---|---|
| `npm run dev` | `concurrently "npm run dev:client" "npm run dev:server"` | Vite (`5173`) + Express API (`3001`) |
| `npm run build` | `vite build && tsc -p tsconfig.server.json` | Production client & server compilation |
| `npm run typecheck` | `tsc --noEmit && tsc -p tsconfig.server.json --noEmit` | Strict TS checks (client + server) |
| `npm run lint` | `eslint src server tests` | ESLint across client, server, and tests |
| `npm run test` | `vitest run` | All unit + route integration tests |
| `npm run test:unit` | `vitest run tests/unit` | Unit tests only |
| `npm run test:integration` | `vitest run tests/integration` | API route integration tests only |
| `npm run test:e2e` | `playwright test` | 4 Playwright E2E suites (7 scenarios) |
| `npm run quality` | `typecheck && lint && test && build` | Full pre-release quality gate |
