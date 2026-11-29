# AarogyaAir 2.1 — Environmental Wellness Light Design System

AarogyaAir 2.1 replaces the original dark navy dashboard with a calm, high-contrast **Environmental Wellness Light Theme** engineered for readability, outdoor/indoor glanceability, and WCAG 2.2 AA accessibility.

---

## 1. Colour Palette (`src/styles/tokens.css`)

| Token | Hex | CSS Variable | Usage |
| --- | --- | --- | --- |
| Main Background | `#F7FAF8` | `--surface-base` | Calm mint-tinted page canvas |
| Card / Shell Surface | `#FFFFFF` | `--surface-primary` / `--surface-secondary` | Crisp cards, forms, sidebar, and header |
| Soft Mint | `#EAF4EF` | `--surface-mint` / `--accent-teal-surface` | Active spotlight panels & selected navigation |
| Soft Sky | `#EAF3F8` | `--surface-sky` / `--accent-info-surface` | Secondary informational & next-window panels |
| Elevated Neutral | `#F1F7F4` | `--surface-elevated` | Nested form sub-panels and controls |
| Forest Teal | `#176B63` | `--accent-teal` | Primary CTAs, active tabs, and focus rings |
| Deep Evergreen | `#124E49` | `--text-heading` / `--accent-teal-solid` | Headings, strong metrics, CTA hover state |
| Sage | `#A8C7B5` | `--accent-sage` | Subtle mint panel borders and highlights |
| Fresh Mint | `#D4E9DE` | `--accent-mint-fresh` | Slider tracks & hover tints |
| Warm Coral | `#E58A62` | `--accent-coral` | Secondary chart & comparison emphasis |
| Soft Amber | `#E8B95D` | `--accent-amber-fill` | Caution emphasis (`#946200` for WCAG-safe text) |
| Main Text | `#24343A` | `--text-primary` | Primary body copy (~12.6:1 contrast on `#FFFFFF`) |
| Secondary Text | `#53666B` / `#63757A` | `--text-secondary` / `--text-muted` | Descriptions and metadata (>= 4.6:1 on `#FFFFFF`) |
| Border | `#DCE7E2` | `--border-subtle` | 1px calm structural separation |
| Success | `#287A58` | `--accent-success` | Verified safe & positive confirmations |
| Error / Severe | `#B94A48` | `--accent-severe` | Form errors and Severe AQI alerts |

---

## 2. Typography (`index.html`, `src/styles/globals.css`)
- **Headings (`font-heading`):** `Manrope`, fallback `Inter`, `Noto Sans Devanagari`, `sans-serif`.
- **Body (`font-sans`):** `Inter`, `Noto Sans Devanagari`, `system-ui`, `sans-serif`.
- **Numbers:** `.tabular-nums` applied to AQI values, pollutant readouts, CADR CFM, CO₂e estimates, and durations to prevent layout jitter.

---

## 3. Shared UI Primitives (`src/components/ui/`)
15 accessible primitives built on Radix UI and Tailwind CSS:
`Accordion`, `Badge`, `Button`, `Card` (`primary`, `secondary`, `elevated`, `mint`, `sky`), `EmptyState`, `ErrorState`, `Input`, `LoadingSkeleton`, `Modal`, `Select`, `Slider`, `Tabs`, `Toast`, `Toggle`, `Tooltip`.
