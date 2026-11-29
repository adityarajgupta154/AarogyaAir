# AarogyaAir — Accessibility Document

> **Version:** 1.1 · **Compliance Target:** WCAG 2.2 AA · **Status:** Implemented in UI Foundation

---

## 1. Accessibility Commitment

AarogyaAir serves families including children, older adults, and individuals with respiratory or cardiac sensitivities during severe winter smog events. Accessibility is a safety requirement: every status readout, form control, and recommendation must work cleanly with keyboard navigation, screen readers, high zoom, and reduced-motion preferences.

---

## 2. WCAG 2.2 AA Implementation

### 2.1 Perceivable

- **Color & Contrast:** All text and UI tokens in `src/styles/tokens.css` meet or exceed WCAG 2.2 AA (≥ 4.5:1 normal text, ≥ 3:1 large text and UI components):
  - `--text-primary` (`#f2f5fa`) on `--surface-primary` (`#11162a`): ~15.8:1
  - `--text-secondary` (`#bcc6da`) on `--surface-secondary` (`#1a2136`): ~8.5:1
  - `--text-muted` (`#93a0bc`) on `--surface-secondary` (`#1a2136`): ~5.4:1
  - `--text-on-teal` (`#051614`) on `--accent-teal` (`#2dd4bf`): ~10.9:1
  - `--text-on-amber` (`#1b1102`) on `--accent-amber` (`#fbbf24`): ~11.4:1
- **Color Independence:** AQI categories, purifier adequacy (`Underpowered` / `Adequate` / `Well sized`), recommendation categories, and toast notifications always pair color with an explicit text label and a drawn SVG icon (`lucide-react`).
- **Typography:** Base font size is `16px` (`1rem`) using **Atkinson Hyperlegible** + **Noto Sans Devanagari**, with `tabular-nums` for numeric readouts and `line-height: 1.55`.

### 2.2 Operable

- **Full Keyboard Access:**
  - All Radix primitives (`Select`, `Slider`, `Toggle`, `Modal`, `Tooltip`, `Tabs`, `Accordion`, `Toast`) provide standard WAI-ARIA keyboard patterns (`Tab`, `Enter`/`Space`, `Escape`, and arrow keys).
  - `RiskTimeline` supports `ArrowUp` and `ArrowDown` navigation across focused timeline entries.
- **Visible Focus Rings:** Global `:focus-visible` and component-level focus styles render a crisp `2px` `--focus-ring` (`#2dd4bf`) outline with `2px` offset against `--surface-base`.
- **Touch Targets:** Interactive `Button` (`md`, `lg`, `icon`), `Input`, `Select`, and `Slider` controls enforce a minimum `44px` height/hit area; `Input` uses `16px` (`text-base`) font size to prevent iOS Safari auto-zoom.

### 2.3 Understandable

- **Visible Labels & Error Association:** Every `Input` and `Select` renders an explicit `<label>`, associates helper/error text via `aria-describedby`, sets `aria-invalid`, and announces validation failures with `role="alert"`.
- **Language Support (`en` | `hi`):** `src/lib/i18n.ts` provides lightweight English and Hindi strings across the dial, explanation panels, household cards, indoor guide, and advisory preview, using standard numerals for numeric clarity.

### 2.4 Robust

- **Semantic Landmarks & Headings:** `<header>`, `<main>`, `<section>`, `<article>`, and `<ol>` timeline lists provide clean document structure.
- **ARIA Live Regions:**
  - `AirSafetyDial` includes a `role="status"` `aria-live="polite"` summary conveying location, CPCB AQI, category, GRAP stage, PM₂.₅ vs WHO 24h limit, and next cleaner window.
  - `ImpactExplanation` toggles `aria-expanded` and `aria-controls` on a `role="region"` panel.
  - `CommunityAdvisoryPreview` announces clipboard copy confirmation via `aria-live="polite"`.
  - `LoadingSkeleton` exposes `role="status"` and `aria-busy="true"`.
  - `ErrorState` uses `role="alert"`.

---

## 3. Reduced Motion

`src/styles/globals.css` enforces `@media (prefers-reduced-motion: reduce)`, collapsing animations and transitions to `0.01ms` and pausing `.skeleton-pulse` animation while keeping skeleton placeholders visible.

---

## 4. Verification Status

- [x] Visible focus ring, semantic headings (`<h1>`), `<label>` associations, ARIA live regions (`role="status"`, `aria-live="polite"`), `role="switch"` states, and safe `rel="noopener noreferrer"` links verified in [accessibilityBasics.test.ts](file:///c:/Users/adity/OneDrive/Desktop/aryogair/tests/unit/accessibilityBasics.test.ts), [indoorComponents.test.ts](file:///c:/Users/adity/OneDrive/Desktop/aryogair/tests/unit/indoorComponents.test.ts), [emissionComponents.test.ts](file:///c:/Users/adity/OneDrive/Desktop/aryogair/tests/unit/emissionComponents.test.ts), and [communityComponents.test.ts](file:///c:/Users/adity/OneDrive/Desktop/aryogair/tests/unit/communityComponents.test.ts).
- [x] Real Chromium browser E2E checks across Onboarding, Profile Modal dialog, Home Dial & expandable explanation panels, Indoor Coach, Low Emission assumptions, and Community Advisory verified via Playwright (`tests/e2e/aarogyaAir.spec.ts`).
- [x] `prefers-reduced-motion: reduce` CSS media query implemented in `src/styles/globals.css`.
- [ ] Manual screen-reader QA pass (NVDA / VoiceOver on physical devices) recommended prior to public rollout.
