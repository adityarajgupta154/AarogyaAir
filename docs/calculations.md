# Mathematical & Domain Calculations — AarogyaAir 2.1

Every quantitative output in AarogyaAir is computed deterministically in shared/backend engines before optional LLM phrasing. Missing measurements stay `null` ("unknown") rather than silent zero substitutions.

## 1. Indian CPCB AQI Linear Sub-Index & GRAP Mapping
**Implementation:** [`server/services/aqiMapper.ts`](../server/services/aqiMapper.ts)

For each pollutant concentration $C_p$ (`PM2.5`, `PM10`, `NO2`, `O3`, `CO` converted from $\mu\text{g/m}^3$ to $\text{mg/m}^3$ by $\div 1000$):

$$I_p = \frac{I_{\text{hi}} - I_{\text{lo}}}{BP_{\text{hi}} - BP_{\text{lo}}} \times (C_p - BP_{\text{lo}}) + I_{\text{lo}}$$

- Overall **CPCB AQI** = $\max_p(I_p)$, reporting `dominantPollutant = argmax_p(I_p)`.
- Categories: Good (`0–50`), Satisfactory (`51–100`), Moderate (`101–200`), Poor (`201–300`), Very Poor (`301–400`), Severe (`401–450`), Severe+ (`>450`).
- **CAQM GRAP Stages:** `stage_1` (`>= 201`), `stage_2` (`>= 301`), `stage_3` (`>= 401`), `stage_4` (`>= 451`).
- Concentrations above top CPCB breakpoints extrapolate along the final segment slope rather than capping artificially.

## 2. Indoor Air Purifier Sizing (US EPA Two-Thirds CADR Rule)
**Implementation:** [`src/lib/purifierMath.ts`](../src/lib/purifierMath.ts)

Based on the US EPA *Guide to Air Cleaners in the Home* assuming an 8-foot (2.44 m) ceiling:
1. Convert room dimensions to square feet ($A_{\text{sq ft}}$; metres converted via $\times 10.7639$).
2. Minimum recommended tobacco-smoke CADR:
   $$\text{Minimum CADR (CFM)} = \left\lceil \frac{2}{3} \times A_{\text{sq ft}} \right\rceil$$
3. Status classification: `Adequate` ($\text{CADR} \ge \text{Minimum}$), `Marginal` ($\ge 0.7 \times \text{Minimum}$), or `Underpowered` ($< 0.7 \times \text{Minimum}$).
4. Effective air changes per hour: $\text{ACH} = \frac{\text{CADR} \times 60}{A_{\text{sq ft}} \times 8}$.
5. Safe ventilation windows require 2+ consecutive forecast hours with $\text{AQI} \le 100$.

## 3. Low-Emission Travel & Idling Estimates
**Implementation:** [`src/lib/emissionMath.ts`](../src/lib/emissionMath.ts)

Mode emission factors ($\text{g CO}_2\text{e/passenger-km}$): Petrol car `192`, Diesel car `171`, Two-wheeler `72`, Carpool `96`, Public transport `41`, EV `58` (grid-weighted estimate), Cycling `0`, Walking `0`.
- **Poor-AQI Safety Gate:** Walking and cycling are **suppressed** when `currentAqi >= 201` (CPCB Poor or worse) so families are never advised to breathe heavily outdoors in toxic air; covered transit/carpool/EV remain eligible.
- **Idling avoided:** Fuel-idling estimates assume $0.8\text{ L/hr} \times 2.31\text{ kg CO}_2\text{e/L}$ (`~1.85 kg/hr`) scaled linearly by avoided idle minutes.

## 4. Personal Exposure Index (Relative Environmental Routine Score)
**Implementation:** [`server/services/exposureEngine.ts`](../server/services/exposureEngine.ts)

For each logged activity with duration $d$ minutes and recorded regional AQI $Q$:
- Activity weight $w_{\text{act}}$: outdoor exercise/cycling `1.45`, walking `1.2`, commuting/school travel/outdoor work `1.0`, indoor `0.35`.
- Protection multiplier $m_{\text{prot}}$: `0.55` for outdoor N95 mask, `0.45` combined indoor HEPA + clean-room + closed windows, `1.0` unprotected.
- Relative index contribution:
  $$E = \frac{Q}{100} \times \frac{d}{60} \times w_{\text{act}} \times m_{\text{prot}} \times 10$$
- Explicitly labelled as a **relative environmental routine indicator**, never actual clinical inhaled dose; activities with `aqiAtTime: null` remain `dataStatus: 'unknown'` and are excluded from fake numeric sums.

## 5. Route Corridor Exposure Comparison
**Implementation:** [`server/services/routePlanner.ts`](../server/services/routePlanner.ts)

- Attempts OSRM road corridor geometry; falls back transparently to curved geometric corridors labelled `geometric_fallback` when routing upstream is unavailable.
- Regional AQ fetched at origin & destination (in-flight coalesced Open-Meteo telemetry); labels alternatives `Lower estimate`, `Baseline estimate`, `Higher estimate`, or `Unavailable`. Road-level hotspot data is never fabricated.
