# Threat Model & Security Controls — AarogyaAir 2.1

## 1. System Assets & Privacy Classification

| Asset | Sensitivity | Storage / Transit Rule |
| ----- | ----------- | ---------------------- |
| Gemini API Key (`GENAI_API_KEY`) | **High (Secret)** | Backend memory only (`server/services/aiClient.ts`); sent only via `x-goog-api-key` header; verified absent from client `src/` & `dist/assets/` via `scripts/check-client-secrets.mjs`. |
| Firebase ID Token (RS256 JWT) | **High (Session Auth)** | Client Bearer token in `Authorization` header; verified server-side via JWKS (`jose`) in `server/middleware/auth.ts`. |
| Household Risk Categories (age group, respiratory sensitivity) | **Moderate (Non-clinical health categories)** | Opt-in consent enforced (`consentGiven: true`); zero names, zero exact home addresses, zero medical records collected; anonymized before AI prompts. |
| School / Institutional Records | **Moderate (Tenant-isolated)** | Isolated per `institutionId` + `members/{uid}` RBAC roles; zero student health records stored. |
| Air Quality Telemetry (Open-Meteo) | **Public / Non-sensitive** | Area coordinates rounded to 2 decimal places for caching/anonymity. |

## 2. Trust Boundaries

1. **Browser Client <-> Express API (`/api/*`):** Untrusted boundary; strict JSON body cap (`100kb`), HTML/control-char recursive sanitization, strict Zod schemas (`.strict()` rejecting unknown keys), Helmet security headers + CSP, strict CORS allowlist, per-IP rate limiting, request timeout (`15s`).
2. **Express API <-> Gemini REST API:** Untrusted LLM output boundary; system prompt strictly separated from user data, response parsed against Zod schema, allowlisted action IDs only, numeric cross-checks against `RiskContext`, medical/absolute-claim rejection, automatic fallback to deterministic engine.
3. **Express API <-> Open-Meteo / OSRM:** External network boundary; abort timeouts (`8s`), in-flight request coalescing, stale-cache graceful degradation.
4. **Browser Client <-> Firestore (`firestore.rules`):** Default deny; strict `request.auth.uid == uid` user isolation and member-role RBAC for institutions.

## 3. Threat Matrix & Implemented Mitigations

| Threat | Vector | Implemented Control & Evidence |
| ------ | ------ | ------------------------------ |
| **API Key Leakage** | Exposing `GENAI_API_KEY` in Vite `VITE_*` env or logs | Backend-only proxy + `x-goog-api-key` header + `redactSecrets()` + `scripts/check-client-secrets.mjs` |
| **IDOR / Cross-User Probing** | Guessing `prof_*`, `exp_*`, `alt_*`, `scn_*` IDs across users | `ownerUid` ownership check returns uniform `404 Not Found` (`server/routes/{profile,exposure,alerts,scenarios}.ts`, `tests/integration/adversarialSecurity.test.ts`) |
| **Auth Bypass in Strict Mode** | Accessing `/api/profile`, `/api/exposure`, `/api/alerts`, `/api/institutions` unauthenticated when `ALLOW_GUEST_DEMO=false` | `requireAuth()` enforces `401` (`AUTH_REQUIRED`) when guest demo disabled |
| **Privilege Escalation (Schools)** | Viewer (`member`) publishing parent advisories or promoting themselves to `admin`/`owner` | `hasInstitutionRole` server check + `firestore.rules` preventing non-owner promotion |
| **Prompt Injection / Hallucination** | Malicious notes attempting to inject dosage/cure instructions or alter AQI numbers | Input sanitization + allowlisted `actionId` + regex filters + numeric ground-truth check (`server/validation/aiResponse.ts`, `tests/unit/aiResponseValidation.test.ts`) |
| **Stored/Reflected XSS** | Script tags in `tripPurpose`, `locationArea`, `customNote`, `name` | Recursive tag/control-char stripper (`server/middleware/sanitize.ts`) + React auto-escaping |
| **Payload / DoS Abuse** | Large JSON bodies, burst traffic, duplicate concurrent AQ fan-out | `100kb` JSON limit (`413`), per-IP rate limiter (`429` + `Retry-After`), AQ in-flight request coalescing (`server/services/airQualityService.ts`), AI concurrency cap (`3`) |
