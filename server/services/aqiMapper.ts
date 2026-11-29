import type {
  AqiCategory,
  DominantPollutant,
  GrapStage,
} from '../../src/types/airQuality.js';

interface Breakpoint {
  aqiLo: number;
  aqiHi: number;
  bpLo: number;
  bpHi: number;
}

// Published CPCB National AQI breakpoints (24h avg for PM2.5/PM10/NO2, 8h for O3/CO in mg/m3).
const BREAKPOINTS: Record<DominantPollutant, Breakpoint[]> = {
  pm25: [
    { aqiLo: 0, aqiHi: 50, bpLo: 0, bpHi: 30 },
    { aqiLo: 51, aqiHi: 100, bpLo: 31, bpHi: 60 },
    { aqiLo: 101, aqiHi: 200, bpLo: 61, bpHi: 90 },
    { aqiLo: 201, aqiHi: 300, bpLo: 91, bpHi: 120 },
    { aqiLo: 301, aqiHi: 400, bpLo: 121, bpHi: 250 },
    { aqiLo: 401, aqiHi: 500, bpLo: 251, bpHi: 380 },
  ],
  pm10: [
    { aqiLo: 0, aqiHi: 50, bpLo: 0, bpHi: 50 },
    { aqiLo: 51, aqiHi: 100, bpLo: 51, bpHi: 100 },
    { aqiLo: 101, aqiHi: 200, bpLo: 101, bpHi: 250 },
    { aqiLo: 201, aqiHi: 300, bpLo: 251, bpHi: 350 },
    { aqiLo: 301, aqiHi: 400, bpLo: 351, bpHi: 430 },
    { aqiLo: 401, aqiHi: 500, bpLo: 431, bpHi: 510 },
  ],
  no2: [
    { aqiLo: 0, aqiHi: 50, bpLo: 0, bpHi: 40 },
    { aqiLo: 51, aqiHi: 100, bpLo: 41, bpHi: 80 },
    { aqiLo: 101, aqiHi: 200, bpLo: 81, bpHi: 180 },
    { aqiLo: 201, aqiHi: 300, bpLo: 181, bpHi: 280 },
    { aqiLo: 301, aqiHi: 400, bpLo: 281, bpHi: 400 },
    { aqiLo: 401, aqiHi: 500, bpLo: 401, bpHi: 500 },
  ],
  o3: [
    { aqiLo: 0, aqiHi: 50, bpLo: 0, bpHi: 50 },
    { aqiLo: 51, aqiHi: 100, bpLo: 51, bpHi: 100 },
    { aqiLo: 101, aqiHi: 200, bpLo: 101, bpHi: 168 },
    { aqiLo: 201, aqiHi: 300, bpLo: 169, bpHi: 208 },
    { aqiLo: 301, aqiHi: 400, bpLo: 209, bpHi: 748 },
    { aqiLo: 401, aqiHi: 500, bpLo: 749, bpHi: 940 },
  ],
  co: [
    { aqiLo: 0, aqiHi: 50, bpLo: 0, bpHi: 1.0 },
    { aqiLo: 51, aqiHi: 100, bpLo: 1.1, bpHi: 2.0 },
    { aqiLo: 101, aqiHi: 200, bpLo: 2.1, bpHi: 10 },
    { aqiLo: 201, aqiHi: 300, bpLo: 10.1, bpHi: 17 },
    { aqiLo: 301, aqiHi: 400, bpLo: 17.1, bpHi: 34 },
    { aqiLo: 401, aqiHi: 500, bpLo: 34.1, bpHi: 46 },
  ],
};

export function computeSubIndex(
  pollutant: DominantPollutant,
  concentration: number,
): number {
  if (!Number.isFinite(concentration) || concentration <= 0) {
    return 0;
  }

  const table = BREAKPOINTS[pollutant];
  for (const band of table) {
    if (concentration <= band.bpHi) {
      const clamped = Math.max(concentration, band.bpLo);
      const ratio = (band.aqiHi - band.aqiLo) / (band.bpHi - band.bpLo);
      return Math.round(ratio * (clamped - band.bpLo) + band.aqiLo);
    }
  }

  // Extrapolate linearly above the highest breakpoint so Severe+ values remain ordered.
  const top = table[table.length - 1];
  if (!top) return 0;
  const slope = (top.aqiHi - top.aqiLo) / (top.bpHi - top.bpLo);
  return Math.round(slope * (concentration - top.bpLo) + top.aqiLo);
}

export function categorizeAqi(aqi: number): AqiCategory {
  if (aqi <= 50) return 'good';
  if (aqi <= 100) return 'satisfactory';
  if (aqi <= 200) return 'moderate';
  if (aqi <= 300) return 'poor';
  if (aqi <= 400) return 'very_poor';
  if (aqi <= 450) return 'severe';
  return 'severe_plus';
}

export function mapGrapStage(aqi: number): GrapStage | undefined {
  if (aqi <= 200) return undefined;
  if (aqi <= 300) return 'stage_1';
  if (aqi <= 400) return 'stage_2';
  if (aqi <= 450) return 'stage_3';
  return 'stage_4';
}

export interface PollutantInput {
  pm25?: number;
  pm10?: number;
  no2?: number;
  o3?: number;
  /** CO concentration in µg/m³ (as returned by Open-Meteo). */
  coUgM3?: number;
}

export interface MappedAqiResult {
  aqi: number;
  aqiCategory: AqiCategory;
  dominantPollutant: DominantPollutant;
  grapStage?: GrapStage;
}

export function computeCpcbAqi(input: PollutantInput): MappedAqiResult {
  const candidates: Array<[DominantPollutant, number | undefined]> = [
    ['pm25', input.pm25],
    ['pm10', input.pm10],
    ['no2', input.no2],
    ['o3', input.o3],
    // CPCB CO breakpoints are in mg/m³, while Open-Meteo supplies µg/m³.
    ['co', input.coUgM3 !== undefined ? input.coUgM3 / 1000 : undefined],
  ];

  let maxAqi = 0;
  let dominant: DominantPollutant = 'pm25';

  for (const [pollutant, value] of candidates) {
    if (value === undefined || !Number.isFinite(value) || value < 0) continue;
    const sub = computeSubIndex(pollutant, value);
    if (sub >= maxAqi) {
      maxAqi = sub;
      dominant = pollutant;
    }
  }

  return {
    aqi: maxAqi,
    aqiCategory: categorizeAqi(maxAqi),
    dominantPollutant: dominant,
    grapStage: mapGrapStage(maxAqi),
  };
}
