import type {
  AirQualitySnapshot,
  HourlyAirQuality,
  TimeWindow,
} from '../../src/types/airQuality.js';
import type { HouseholdProfile } from '../../src/types/household.js';
import type { RiskContext } from '../../src/types/recommendation.js';
import {
  buildBaselineRecommendations,
  type HouseholdRiskSummary,
} from './riskRecommendations.js';

export const MEDICAL_DISCLAIMER_EN =
  'General air-quality guidance only — not medical advice, diagnosis, or treatment. Consult a healthcare provider if symptoms occur.';
export const MEDICAL_DISCLAIMER_HI =
  'यह केवल सामान्य वायु-गुणवत्ता मार्गदर्शन है — चिकित्सा सलाह, निदान या उपचार नहीं। लक्षण होने पर चिकित्सक से संपर्क करें।';

function analyzeHousehold(household: HouseholdProfile): HouseholdRiskSummary {
  let hasChild = false;
  let hasOlderAdult = false;
  let hasRespiratoryOrCardiac = false;
  let hasPregnancy = false;
  let hasHighExposure = false;

  for (const member of household.members) {
    if (member.ageGroup === 'child') hasChild = true;
    if (member.ageGroup === 'older_adult') hasOlderAdult = true;
    if (member.outdoorExposure === 'high') hasHighExposure = true;
    if (
      member.sensitivity.includes('asthma') ||
      member.sensitivity.includes('copd') ||
      member.sensitivity.includes('heart_condition')
    ) {
      hasRespiratoryOrCardiac = true;
    }
    if (member.sensitivity.includes('pregnancy')) hasPregnancy = true;
  }

  return {
    isSensitive:
      hasChild ||
      hasOlderAdult ||
      hasRespiratoryOrCardiac ||
      hasPregnancy ||
      hasHighExposure,
    hasChild,
    hasOlderAdult,
    hasRespiratoryOrCardiac,
    hasPregnancy,
    hasHighExposure,
  };
}

function buildWindow(slice: HourlyAirQuality[]): TimeWindow {
  const first = slice[0];
  const last = slice[slice.length - 1];
  const avgAqi = Math.round(
    slice.reduce((sum, item) => sum + item.aqi, 0) / Math.max(1, slice.length),
  );
  return {
    start: first ? first.time : '',
    end: last ? last.time : '',
    expectedAqi: avgAqi,
  };
}

function findNextSafeWindow(
  forecast: HourlyAirQuality[],
  currentTimeMs: number,
  thresholdAqi: number,
): TimeWindow | undefined {
  const future = forecast.filter((h) => Date.parse(h.time) >= currentTimeMs);
  let startIdx = -1;

  for (let i = 0; i < future.length; i++) {
    const item = future[i];
    if (!item) continue;
    if (item.aqi <= thresholdAqi) {
      if (startIdx === -1) startIdx = i;
    } else if (startIdx !== -1) {
      return buildWindow(future.slice(startIdx, i));
    }
  }

  return startIdx !== -1 ? buildWindow(future.slice(startIdx)) : undefined;
}

function findHighPollutionWindows(
  forecast: HourlyAirQuality[],
  currentTimeMs: number,
  thresholdAqi: number,
): TimeWindow[] {
  const future = forecast.filter((h) => Date.parse(h.time) >= currentTimeMs);
  const windows: TimeWindow[] = [];
  let startIdx = -1;

  for (let i = 0; i < future.length; i++) {
    const item = future[i];
    if (!item) continue;
    if (item.aqi >= thresholdAqi) {
      if (startIdx === -1) startIdx = i;
    } else if (startIdx !== -1) {
      windows.push(buildWindow(future.slice(startIdx, i)));
      startIdx = -1;
    }
  }

  if (startIdx !== -1) {
    windows.push(buildWindow(future.slice(startIdx)));
  }
  return windows;
}

export function buildRiskContext(
  currentAir: AirQualitySnapshot,
  forecast: HourlyAirQuality[],
  household: HouseholdProfile,
  currentTime: string,
): RiskContext {
  const parsedTime = Date.parse(currentTime);
  const currentTimeMs = Number.isNaN(parsedTime) ? Date.now() : parsedTime;
  const summary = analyzeHousehold(household);
  const safeThreshold = summary.isSensitive ? 100 : 150;
  const highThreshold = summary.isSensitive ? 201 : 301;

  const nextSafeWindow = findNextSafeWindow(forecast, currentTimeMs, safeThreshold);
  const highPollutionWindows = findHighPollutionWindows(
    forecast,
    currentTimeMs,
    highThreshold,
  );
  const lang = household.preferredLanguage;
  const dataTrigger = `CPCB AQI ${currentAir.aqi} (${currentAir.aqiCategory}) · PM2.5 ${currentAir.pm25} µg/m³`;
  const limitationNote =
    lang === 'hi'
      ? 'Open-Meteo मॉडल डेटा पर आधारित सामान्य मार्गदर्शन; चिकित्सा सलाह नहीं।'
      : 'Based on Open-Meteo regional air-quality estimates. General guidance, not medical advice.';

  return {
    currentAir,
    forecast,
    household,
    currentTime: new Date(currentTimeMs).toISOString(),
    nextSafeWindow,
    highPollutionWindows,
    grapStage: currentAir.grapStage,
    baselineRecommendations: buildBaselineRecommendations({
      currentAir,
      household,
      summary,
      nextSafeWindow,
      dataTrigger,
      limitationNote,
      lang,
    }),
    medicalDisclaimer: lang === 'hi' ? MEDICAL_DISCLAIMER_HI : MEDICAL_DISCLAIMER_EN,
  };
}
