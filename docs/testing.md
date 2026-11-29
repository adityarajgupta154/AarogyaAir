# AarogyaAir 2.1 — Testing & Quality Strategy (`docs/testing.md`)

> **Last Verified:** `2026-11-30`

## 1. Single Preflight Gate (`npm run preflight` / `pnpm preflight`)

`scripts/preflight.mjs` runs every mandatory gate sequentially and exits non-zero on failure:

1. `npm run typecheck` — Strict TypeScript (`noImplicitReturns`, `useUnknownInCatchVariables`, `noUncheckedIndexedAccess`, `strict: true`).
2. `npm run lint` — ESLint flat config (`no-explicit-any`, `no-non-null-assertion`, `jsx-a11y` strict, `no-console` client, `max-lines: 400`, `complexity: 15`, `max-depth: 4`, `max-params: 5`, `max-lines-per-function: 120`).
3. `npm run format:check` — Prettier formatting consistency across `src/`, `server/`, `tests/`.
4. `npm run check:deps` — Verifies every production dependency in `package.json` is imported.
5. `npm run check:contrast` — Validates WCAG 2.2 AA contrast ratios across all 31 semantic token pairs in `src/styles/tokens.css`.
6. `npm run test:coverage` — Vitest unit & integration suite with `@vitest/coverage-v8` thresholds (`statements >= 85%`, `branches >= 75%`, `functions >= 85%`, `lines >= 87%`).
7. `npm run build` — Vite 7 client build (`dist/`) + TypeScript server compilation (`dist-server/`).
8. `npm run check:bundle` — Enforces client initial JS `<= 180 KB` gzip, lazy chunks `<= 120 KB` gzip, and `hero-family-scene.webp` `<= 150 KB`.
9. `npm run check:secrets` — Scans `src/`, `server/`, built `dist/assets/*.js`, and `.gitignore` for leaked server secrets or hardcoded API key literals.
10. `npm run check:repo-size` — Enforces total source tree and tracked git size `< 10 MB`.

## 2. Test Layers

- **Unit & Domain Golden Suites (`tests/unit/`):** CPCB breakpoints (`aqiMapper`), `Delhi 6:30 AM, asthmatic child, PM2.5 182` golden flow (`goldenJourneys.test.ts`), request coalescing & LLM plan cache (`efficiencyCaching.test.ts`), US EPA CADR sizing, emission gates, exposure math, alert dedup/quiet hours, route comparison, What-If simulator, bilingual voice intents, institutional RBAC, and `validateAIResponse` safety filters.
- **API Integration & Adversarial Security (`tests/integration/`):** In-process Express suites validating cross-user `404` isolation, full account purge (`DELETE /api/profile/account`), oversized payloads (`413`), malformed JSON (`400`), unknown key rejection (`.strict()`), XSS stripping, prompt-injection neutralization, strict `401` enforcement when `ALLOW_GUEST_DEMO=false`, and offline `AUTH_PROVIDER=mock` / `LLM_PROVIDER=mock` modes.
- **Firestore Security Rules (`tests/rules/firestoreRules.test.ts`):** `@firebase/rules-unit-testing` suite isolating private `/users/{uid}` subcollections and `/institutions/{id}` member RBAC. Runs automatically in GitHub Actions CI (`actions/setup-java@v4` + `firebase emulators:exec`); skipped locally when Java runtime is absent.
- **Browser E2E & Accessibility (`tests/e2e/`):**
  - `aarogyaAir.spec.ts` — Full journeys across `/` hero, onboarding, household profile, daily plan, indoor coach, low emission, community share, API failure/stale cache recovery, `390px` mobile pass without overflow, and all 6 AarogyaAir 2.1 modules.
  - `accessibility.spec.ts` — `@axe-core/playwright` WCAG 2.2 AA scan across all 15 public and workspace routes + programmatic focus on `<h1>` and skip link checks.
