# AarogyaAir — UI Design System ("Calm Command Center")

> **Version:** 1.0 · **Status:** Approved — UI Foundation Implemented

---

## 1. Visual Rationale

During severe north Indian winter smog episodes, families wake up at 6:00 AM or return home in the evening to hazy air and conflicting alerts. Generic AQI dashboards heighten anxiety with flashing red banners, dense multi-chart grids, or trendy purple-gradient SaaS aesthetics that feel disconnected from household safety.

**Calm Command Center** is designed to feel like a composed, reliable winter-morning briefing:

1. **Deep Indigo & Mist Grey Surfaces:** Low-glare dark surfaces (`#0b0f1e`, `#11162a`, `#1a2136`) preserve night/early-morning visual comfort while providing crisp 1px structural separation instead of blurry glassmorphism.
2. **Amber & Clean Teal Semantic Signals:** Caution and pollution triggers use warm **Amber** (`#fbbf24`) rather than alarmist neon red; safe windows, filtration readiness, and primary actions use **Clean Teal** (`#2dd4bf`). Coral-rose (`#fb7185`) is reserved strictly for Severe / Severe+ conditions and destructive actions.
3. **Color-Independent Meaning:** Every severity signal pairs hue with an explicit text label, a consistent stroke SVG icon, and screen-reader context.
4. **Legibility First (English & Hindi):** **Atkinson Hyperlegible** paired with **Noto Sans Devanagari** ensures unmistakable character differentiation (`1`/`I`/`l`, `0`/`O`) and balanced Devanagari rendering, with `tabular-nums` on all AQI scores, pollutant readings, and CADR measurements.
5. **Action Hierarchy:** Every screen answers three questions in order:
   - *What should I do now?* → `AirSafetyDial` + active `RiskTimeline` slot
   - *Why?* → Expandable `ImpactExplanation` panel
   - *What can I change?* → `CleanRoomGuide`, low-emission choices, and `CommunityAdvisoryPreview`

---

## 2. Design Tokens (`src/styles/tokens.css`)

### 2.1 Surface & Border Tokens

| Token | Value | Usage |
|---|---|---|
| `--surface-base` | `#0b0f1e` | Page canvas / viewport ground |
| `--surface-primary` | `#11162a` | Primary shell, header, `AirSafetyDial`, input fields |
| `--surface-secondary` | `#1a2136` | Cards, timeline entries, secondary panels |
| `--surface-elevated` | `#222b44` | Active cards, popovers, dropdown menus, toasts |
| `--surface-interactive` | `#2a3452` | Hover / active control backgrounds |
| `--border-subtle` | `#2b3554` | Default 1px card and divider borders |
| `--border-default` | `#39466d` | Input borders, interactive containers |
| `--border-strong` | `#516294` | Hover borders and prominent separators |

### 2.2 Text & Contrast Tokens

| Token | Value | Contrast (vs Primary `#11162a` / Secondary `#1a2136`) |
|---|---|---|
| `--text-primary` | `#f2f5fa` | ~15.8:1 / ~13.9:1 (passes AAA) |
| `--text-secondary` | `#bcc6da` | ~9.8:1 / ~8.5:1 (passes AAA) |
| `--text-muted` | `#93a0bc` | ~6.2:1 / ~5.4:1 (passes AA ≥ 4.5:1) |
| `--text-on-teal` | `#051614` | ~10.9:1 on `--accent-teal` (`#2dd4bf`) |
| `--text-on-amber` | `#1b1102` | ~11.4:1 on `--accent-amber` (`#fbbf24`) |

### 2.3 Semantic & AQI Severity Tokens

| Token | Value | Paired Meaning |
|---|---|---|
| `--accent-teal` | `#2dd4bf` | Primary CTA, focus ring, safe windows, adequate filtration |
| `--accent-amber` | `#fbbf24` | Pollution emphasis, WHO limit exceedance, underpowered warnings |
| `--accent-severe` | `#fb7185` | Severe / Severe+ AQI, error alerts, destructive buttons |
| `--accent-info` | `#7dd3fc` | Informational badges, EPA CADR baseline bar, external links |

AQI categories (`--aqi-good` through `--aqi-severe-plus`) always render inside `Badge` or `AirSafetyDial` alongside a text label and SVG icon.

### 2.4 Spacing, Radii & Motion

- **Radii:** `--radius-control: 10px`, `--radius-card: 14px`, `--radius-panel: 16px`, `--radius-pill: 9999px`.
- **Elevation:** Cards declare either a 1px `--border-subtle` border or directional `--shadow-card` (`0 4px 16px -2px rgba(4, 7, 18, 0.45)`), avoiding zero-offset neon halos.
- **Motion:** `--ease-calm: cubic-bezier(0.16, 1, 0.3, 1)`, `--duration-fast: 150ms`, `--duration-base: 220ms`, `--duration-dial: 420ms`. All transitions collapse under `@media (prefers-reduced-motion: reduce)`.

---

## 3. Component Inventory

### 3.1 Accessible UI Primitives (`src/components/ui/`)

| Component | Backing Primitive | Key Accessibility Features |
|---|---|---|
| `Button` | Native `<button>` | ≥ 44px touch target (`md`/`lg`/`icon`), `aria-busy`, visible teal focus ring |
| `Card` | Semantic `<div>` / headings | Crisp 1px border or directional elevation, clear heading scale |
| `Badge` | `<span>` | Optional leading icon slot so status is never color-only |
| `Input` | Native `<input>` | Visible `<label>`, `16px` mobile text size, `aria-invalid`, `aria-describedby` |
| `Select` | Radix Select | Arrow-key navigation, focus ring, `aria-invalid` / `aria-describedby` |
| `Slider` | Radix Slider | `44px` track touch area, `aria-valuetext`, `tabular-nums` readout |
| `Toggle` | Radix Switch | `role="switch"`, `aria-checked`, description association |
| `Modal` | Radix Dialog | Focus trap, `Escape` closes, returns focus on close |
| `Tooltip` | Radix Tooltip | Accessible on keyboard focus and pointer hover |
| `Tabs` | Radix Tabs | `tablist`/`tab`/`tabpanel`, arrow-key navigation |
| `Accordion` | Radix Accordion | `aria-expanded`, `aria-controls`, reduced-motion safe |
| `EmptyState` | Semantic `<section>` | Geometric icon, clear next step CTA |
| `ErrorState` | `role="alert"` | Clear explanation, optional cached-data timestamp, retry button |
| `LoadingSkeleton` | `aria-busy="true"` | Shape-matched presets (`text`, `card`, `dial`, `timeline`) |
| `Toast` | Radix Toast | `aria-live="polite"`, ≥ 5.5s auto-dismiss, keyboard dismiss |

### 3.2 Domain Foundation Components

| Component | Path | Responsibility |
|---|---|---|
| `AirSafetyDial` | `src/components/air-status/AirSafetyDial.tsx` | 270° radial SVG gauge, CPCB AQI + GRAP badge, PM₂.₅ vs WHO 15 µg/m³ comparison, next cleaner window, screen-reader `role="status"` summary |
| `RiskTimeline` | `src/components/plan/RiskTimeline.tsx` | Semantic `<ol>` vertical daily plan with `ArrowUp`/`ArrowDown` keyboard navigation |
| `RecommendationCard` | `src/components/plan/RecommendationCard.tsx` | `<article>` card presenting category icon+badge, confidence, action, and `ImpactExplanation` |
| `ImpactExplanation` | `src/components/plan/ImpactExplanation.tsx` | Expandable disclosure showing data trigger, rationale, expected impact, limitations, source links, and medical disclaimer |
| `HouseholdMemberCard` | `src/components/household/HouseholdMemberCard.tsx` | Age group icon, outdoor exposure, sensitivity badges, 44×44px edit/remove controls |
| `CleanRoomGuide` | `src/components/indoor/CleanRoomGuide.tsx` | Proportional SVG room diagram, EPA ⅔ CADR comparison bar, status badge, setup checklist, ozone warning |
| `CommunityAdvisoryPreview` | `src/components/community/CommunityAdvisoryPreview.tsx` | WhatsApp/SMS preview, live character counter, Copy / WhatsApp share / `.txt` download with `aria-live` feedback |

---

## 4. Explicit Anti-Patterns Avoided

- No generic purple/violet gradients or glowing neon card shadows.
- No glassmorphism overlays obscuring text legibility.
- No thick colored `border-left` stripes on cards or alerts.
- No eyebrow kickers above headings.
- No Unicode emojis acting as UI icons — all icons are crisp `lucide-react` SVGs.

---

## 5. Implemented Application Screens

All seven routed views (`src/routes/`) inherit `AppShell` (skip-link, top utility header with city + EN/HI toggle, responsive desktop side rail / mobile bottom navigation, and persistent medical disclaimer):

1. **Onboarding (`/onboarding`)** — Browser geolocation, Open-Meteo city search, preset Indian cities, and one-click Delhi family demo ([screenshot](screenshots/02-onboarding.png)).
2. **Home / Daily Protection Plan (`/`)** — 270° `AirSafetyDial`, `"What should I do now?"` primary action, keyboard-navigable `RiskTimeline` with expandable `ImpactExplanation` cards, household summary, and offline/stale cache banner ([screenshot](screenshots/01-home-plan.png)).
3. **Household Risk Profile (`/profile`)** — Non-PII household member management (age bracket, sensitivity pills, outdoor exposure), departure schedule, resource toggles, explicit consent switch, and permanent delete dialog.
4. **Indoor Air Quality Coach (`/indoor`)** — Feet/metres room area calculator, EPA two-thirds CADR comparison bar (`Underpowered` / `Adequate` / `Well sized` / `No purifier`), clean-room guidance, forecast ventilation window, and indoor source checklist with ozone warning ([screenshot](screenshots/03-indoor-coach.png)).
5. **Low-Emission Choices (`/emissions`)** — 8 transport modes, transparent before/after CO₂e & fuel estimates, Poor-AQI outdoor cycling/walking suppression banner, idling calculator, and assumption disclosures ([screenshot](screenshots/04-low-emission.png)).
6. **Community Advisory (`/community`)** — Society/school/workplace notice builder with audience targeting, privacy-scrubbed live preview, character counter, Copy, WhatsApp share link, and `.txt` download ([screenshot](screenshots/05-community-advisory.png)).
7. **Settings & Privacy (`/settings`)** — Language toggle (`en` / `hi`), clear cached snapshot button, permanent profile deletion, and authoritative CPCB/CAQM/WHO/EPA/Open-Meteo references.
