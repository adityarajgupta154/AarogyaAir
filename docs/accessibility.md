# Accessibility Compliance & Verification — AarogyaAir 2.1

AarogyaAir targets **WCAG 2.2 AA** compliance and calm low-vision / keyboard-first usability across all public pages and `/app/*` copilot modules.

## Verified Accessibility Architecture

1. **Dual Light-Mode Contrast (`scripts/check-contrast.mjs`):**
   - All **31** semantic surface-to-text and UI focus ring pairings in [`src/styles/tokens.css`](../src/styles/tokens.css) pass automated WCAG 2.2 AA contrast verification (`>= 4.5:1` normal text, `>= 3.0:1` UI borders/focus rings).
   - Verified highlights:
     - `--text-primary` (`#24343A`) on white (`#FFFFFF`): **12.90:1**
     - `--text-heading` (`#124E49`) on white (`#FFFFFF`): **9.50:1**, on `--surface-mint` (`#EAF4EF`): **8.45:1**
     - `--text-muted` (`#55676C`) on `--surface-elevated` (`#F1F7F4`): **5.46:1**, on `--surface-mint`: **5.27:1**
     - `--accent-severe` (`#9F3836`) on `--accent-severe-surface` (`#FBEAEA`): **5.84:1**
2. **Automated Browser Audit (`tests/e2e/accessibility.spec.ts`):**
   - Verified with `@axe-core/playwright` (`wcag2a`, `wcag2aa`, `wcag21a`, `wcag21aa`, `wcag22aa`) across all **15 routes** (`/`, `/login`, `/signup`, `/app`, `/app/exposure`, `/app/routes`, `/app/alerts`, `/app/simulator`, `/app/voice`, `/app/school`, `/app/profile`, `/app/indoor`, `/app/emissions`, `/app/community`, `/app/settings`): **0 serious/critical violations**.
   - Catches and prevents WCAG 2.1 `label-content-name-mismatch` (bilingual language toggle includes visible text inside accessible name) and WCAG 2.2 `target-size` (footer and interactive links enforce `min-h-[28px]` / `40px`+ controls).
3. **Programmatic Route Focus & Skip Links:**
   - [`src/hooks/useRouteMetadata.ts`](../src/hooks/useRouteMetadata.ts) sets unique per-route `<title>` and moves focus onto each route's `<h1>` heading (`tabindex="-1"`) on SPA transitions.
   - Skip-to-main links (`Skip to main content` / `मुख्य सामग्री पर जाएँ`) render above navigation on both public landing (`#landing-main`) and workspace shell (`#main-content`).
4. **Non-Color Coding & Chart Screen-Reader Alternatives:**
   - AQI categories combine color, icon, text category badge, and live polite announcements (`AirSafetyDial`).
   - All visual charts/maps (6-hour forecast bars, 7-day exposure trend bars, baseline vs. alternative simulator bars, route SVG map) ship structured semantic `<table>` or descriptive ARIA alternatives.
5. **Typed Fallbacks & Bilingual Equity:**
   - Every UI control, form error, disclaimer, and Voice AI flow supports both **English** and **हिन्दी (Hindi)**, with typed input fallbacks whenever Web Speech recognition is unavailable or permission is denied.

## Verification Log

| Check | Command | Last Run | Result |
| ----- | ------- | -------- | ------ |
| Static Token Contrast Gate | `npm run check:contrast` | 2026-11-30 | **Passed** (31/31 token pairs) |
| Component A11y Unit Suite | `npx vitest run tests/unit/accessibilityBasics.test.ts` | 2026-11-30 | **Passed** (5/5 tests) |
| Live Browser Axe WCAG 2.2 AA | `npx playwright test tests/e2e/accessibility.spec.ts` | 2026-11-30 | **Passed** (0 serious/critical violations on 15 routes) |
| Manual Keyboard Navigation Pass | Tested via Playwright `.focus()`, `Tab`, mobile `390px` viewport | 2026-11-30 | **Passed** (0 horizontal overflow, focus rings visible) |
