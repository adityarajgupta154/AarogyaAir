import type {
  ActivityCategory,
  ActivityRecord,
  DailyExposureOverview,
  DailyTrendPoint,
  ExposureTimelineEntry,
  HourlyAirQuality,
  PreferredLanguage,
  WeeklyExposureInsights,
} from '../../src/types/index.js';

/**
 * Documented activity weights (dimensionless exertion/ventilation multipliers):
 * - indoor resting/typical: 0.35 (attenuated indoor infiltration baseline)
 * - commuting (transit/car): 0.95
 * - school_travel: 1.00
 * - walking: 1.20
 * - outdoor_work: 1.30
 * - cycling: 1.45
 * - outdoor_exercise: 1.60
 */
export const ACTIVITY_WEIGHTS: Record<ActivityCategory, number> = {
  indoor: 0.35,
  commuting: 0.95,
  school_travel: 1.0,
  walking: 1.2,
  outdoor_work: 1.3,
  cycling: 1.45,
  outdoor_exercise: 1.6,
};

/**
 * Normalized PM2.5 pollution indicator:
 * Uses WHO 24h reference baseline (15 µg/m³) when PM2.5 is known,
 * else falls back to normalized CPCB AQI / 50 when only AQI is known.
 * Returns null if both PM2.5 and AQI are unavailable (never zero!).
 */
export function computePollutionIndicator(
  pm25: number | null,
  aqi: number | null,
): number | null {
  if (pm25 !== null && Number.isFinite(pm25) && pm25 >= 0) {
    return Math.round((pm25 / 15) * 100) / 100;
  }
  if (aqi !== null && Number.isFinite(aqi) && aqi >= 0) {
    return Math.round((aqi / 50) * 100) / 100;
  }
  return null;
}

export function computeProtectionMultiplier(record: ActivityRecord): number {
  let multiplier = 1.0;

  if (record.environment === 'outdoor') {
    if (record.protectionActions.includes('n95_mask')) {
      multiplier *= 0.65; // Assumes well-fitting N95 filtration attenuation
    }
  } else {
    if (record.protectionActions.includes('hepa_purifier')) {
      multiplier *= 0.55;
    }
    if (record.protectionActions.includes('clean_room')) {
      multiplier *= 0.75;
    }
    if (record.protectionActions.includes('windows_closed')) {
      multiplier *= 0.85;
    }
  }

  // Clamp conservatively so indoor/protection never implies 0 exposure.
  return Math.max(0.25, Math.round(multiplier * 100) / 100);
}

export function evaluateActivityExposure(record: ActivityRecord): ExposureTimelineEntry {
  const baseWeight = ACTIVITY_WEIGHTS[record.category];
  // If user logged a non-indoor activity explicitly indoors (e.g. indoor gym), dampen base factor.
  const activityWeight =
    record.environment === 'indoor' && record.category !== 'indoor'
      ? Math.min(baseWeight, 0.55)
      : baseWeight;

  const protectionMultiplier = computeProtectionMultiplier(record);
  const indicator = computePollutionIndicator(record.pm25AtTime, record.aqiAtTime);

  if (indicator === null) {
    return {
      activity: record,
      activityWeight,
      protectionMultiplier,
      estimatedContribution: null,
      dataStatus: 'unknown',
    };
  }

  const durationHours = record.durationMinutes / 60;
  const contribution =
    Math.round(indicator * durationHours * activityWeight * protectionMultiplier * 100) /
    100;

  return {
    activity: record,
    activityWeight,
    protectionMultiplier,
    estimatedContribution: contribution,
    dataStatus: 'available',
  };
}

function classifyExposureBand(
  index: number | null,
): DailyExposureOverview['exposureBand'] {
  if (index === null) return 'unknown';
  if (index <= 8) return 'low';
  if (index <= 20) return 'moderate';
  if (index <= 40) return 'elevated';
  return 'high';
}

function findBestForecastSuggestion(
  forecast: HourlyAirQuality[] | undefined,
  lang: PreferredLanguage,
): string | null {
  if (!forecast || forecast.length === 0) return null;
  const cleanHour = forecast.find((h) => h.aqi <= 120);
  if (!cleanHour) return null;
  const dt = new Date(cleanHour.time);
  const label = Number.isNaN(dt.getTime())
    ? cleanHour.time
    : dt.toLocaleTimeString('en-IN', {
        hour: 'numeric',
        minute: '2-digit',
        hour12: true,
      });
  return lang === 'hi'
    ? `बाहरी गतिविधि को लगभग ${label} (अनुमानित AQI ${cleanHour.aqi}) की स्वच्छ अवधि में करने पर विचार करें।`
    : `Consider shifting discretionary outdoor activity toward ${label} when forecast AQI improves to ~${cleanHour.aqi}.`;
}

function buildDailyExposureSuggestions(
  outdoorMinutes: number,
  forecast: HourlyAirQuality[] | undefined,
  lang: PreferredLanguage,
): string[] {
  const suggestions: string[] = [];
  const forecastTip = findBestForecastSuggestion(forecast, lang);
  if (forecastTip) suggestions.push(forecastTip);

  if (outdoorMinutes >= 60) {
    suggestions.push(
      lang === 'hi'
        ? 'छोटी बाहरी यात्राओं को एक साथ करने का प्रयास करें ताकि कुल सड़क-किनारे संपर्क कम हो।'
        : 'Combine short outdoor errands into a single trip to reduce repeated peak-smog exposure.',
    );
  }
  suggestions.push(
    lang === 'hi'
      ? 'घर के अंदर की हवा सुधारने के लिए इनडोर वायु कोच में HEPA क्लीन-रूम जाँचें।'
      : 'Use Indoor Air Coach to size your HEPA clean room and schedule closed-window intervals.',
  );
  return suggestions;
}

function summarizeTimelineMinutes(
  timeline: ReturnType<typeof evaluateActivityExposure>[],
) {
  let outdoorMinutes = 0;
  let indoorMinutes = 0;
  let outdoorActivityMinutes = 0;
  let knownCount = 0;
  let sumIndex = 0;

  for (const item of timeline) {
    if (item.activity.environment === 'outdoor') {
      outdoorMinutes += item.activity.durationMinutes;
      if (item.activity.category !== 'commuting') {
        outdoorActivityMinutes += item.activity.durationMinutes;
      }
    } else {
      indoorMinutes += item.activity.durationMinutes;
    }
    if (item.estimatedContribution !== null) {
      knownCount += 1;
      sumIndex += item.estimatedContribution;
    }
  }
  return { outdoorMinutes, indoorMinutes, outdoorActivityMinutes, knownCount, sumIndex };
}

export function buildDailyExposureOverview(params: {
  date: string;
  activities: ActivityRecord[];
  forecast?: HourlyAirQuality[];
  lang?: PreferredLanguage;
}): DailyExposureOverview {
  const lang = params.lang ?? 'en';
  const sorted = [...params.activities].sort((a, b) =>
    a.startTime.localeCompare(b.startTime),
  );
  const timeline = sorted.map(evaluateActivityExposure);
  const totals = summarizeTimelineMinutes(timeline);

  const knownRatio = timeline.length > 0 ? totals.knownCount / timeline.length : 0;
  const routineCoverage = Math.min(
    1,
    (totals.outdoorMinutes + totals.indoorMinutes) / 480,
  );
  const dataCompletenessPercent =
    timeline.length === 0
      ? 0
      : Math.round((knownRatio * 0.65 + routineCoverage * 0.35) * 100);

  const estimatedExposureIndex =
    totals.knownCount > 0 ? Math.round(totals.sumIndex * 10) / 10 : null;

  const confidence: DailyExposureOverview['confidence'] =
    totals.knownCount === 0 || dataCompletenessPercent < 40
      ? 'low'
      : dataCompletenessPercent >= 75
        ? 'high'
        : 'medium';

  return {
    date: params.date,
    estimatedExposureIndex,
    exposureBand: classifyExposureBand(estimatedExposureIndex),
    outdoorMinutes: totals.outdoorMinutes,
    indoorMinutes: totals.indoorMinutes,
    outdoorActivityMinutes: totals.outdoorActivityMinutes,
    dataCompletenessPercent,
    confidence,
    timeline,
    suggestions: buildDailyExposureSuggestions(
      totals.outdoorMinutes,
      params.forecast,
      lang,
    ),
    assumptions: [
      lang === 'hi'
        ? 'सूत्र: Σ (प्रदूषण सूचक × अवधि घंटे × गतिविधि भार × सुरक्षा गुणांक)।'
        : 'Formula: Σ (Pollution Indicator × Duration Hours × Activity Weight × Protection Factor).',
      lang === 'hi'
        ? 'प्रदूषण सूचक: PM2.5 / 15 µg/m³ (WHO 24-घंटे मानक संदर्भ), या PM2.5 अनुपस्थित होने पर AQI / 50।'
        : 'Pollution Indicator normalizes regional PM2.5 against the 15 µg/m³ WHO 24h reference (or CPCB AQI / 50 if PM2.5 is absent).',
      lang === 'hi'
        ? 'अनुमानित इनडोर घुसपैठ आधार: 0.35×; N95 मास्क: 0.65×; HEPA प्यूरीफ़ायर: 0.55× (न्यूनतम 0.25× पर सीमित)।'
        : 'Baseline indoor infiltration factor: 0.35×; N95 mask outdoor factor: 0.65×; HEPA purifier indoor factor: 0.55× (clamped >= 0.25×).',
    ],
    limitations: [
      lang === 'hi'
        ? 'यह एक सापेक्ष पर्यावरणीय संपर्क सूचकांक है — वास्तविक साँस ली गई खुराक या नैदानिक माप नहीं।'
        : 'This index is a relative environmental indicator — NOT actual inhaled dose or a clinical health measurement.',
      lang === 'hi'
        ? 'अनुपलब्ध वायु गुणवत्ता डेटा को शून्य नहीं, बल्कि अज्ञात माना जाता है।'
        : 'Missing air-quality observations are treated as unknown and excluded from numeric totals rather than assumed to be zero.',
    ],
    disclaimer:
      lang === 'hi'
        ? 'केवल सूचनात्मक पर्यावरणीय अनुमान — चिकित्सा निदान या उपचार सलाह नहीं।'
        : 'Informational exposure estimate only — not a personal medical measurement or diagnosis.',
  };
}

function getTimeBucketLabel(startTime: string, lang: PreferredLanguage): string {
  const hour = Number(startTime.split(':')[0] ?? 12);
  if (hour < 11) return lang === 'hi' ? 'सुबह (06:00–11:00)' : 'Morning (06:00–11:00)';
  if (hour < 16) return lang === 'hi' ? 'दोपहर (11:00–16:00)' : 'Midday (11:00–16:00)';
  if (hour < 20) return lang === 'hi' ? 'शाम (16:00–20:00)' : 'Evening (16:00–20:00)';
  return lang === 'hi' ? 'रात (20:00+)' : 'Night (20:00+)';
}

export function buildWeeklyExposureInsights(params: {
  activities: ActivityRecord[];
  referenceDate: string;
  lang?: PreferredLanguage;
}): WeeklyExposureInsights {
  const lang = params.lang ?? 'en';
  const refMs = Date.parse(`${params.referenceDate}T00:00:00Z`);
  const dayDates: string[] = [];

  for (let offset = 6; offset >= 0; offset--) {
    const dt = new Date(refMs - offset * 86_400_000);
    dayDates.push(dt.toISOString().slice(0, 10));
  }

  const byDate = new Map<string, ActivityRecord[]>();
  for (const date of dayDates) byDate.set(date, []);
  for (const act of params.activities) {
    const bucket = byDate.get(act.date);
    if (bucket) bucket.push(act);
  }

  const outdoorDistribution: Record<ActivityCategory, number> = {
    walking: 0,
    cycling: 0,
    commuting: 0,
    outdoor_exercise: 0,
    school_travel: 0,
    outdoor_work: 0,
    indoor: 0,
  };

  const bucketScores = new Map<string, number>();

  const days: DailyTrendPoint[] = dayDates.map((date) => {
    const items = byDate.get(date) ?? [];
    let known = 0;
    let sum = 0;
    let outdoorMinutes = 0;

    for (const act of items) {
      if (act.environment === 'outdoor') {
        outdoorMinutes += act.durationMinutes;
        outdoorDistribution[act.category] += act.durationMinutes;
      } else {
        outdoorDistribution.indoor += act.durationMinutes;
      }
      const evalEntry = evaluateActivityExposure(act);
      if (evalEntry.estimatedContribution !== null) {
        known += 1;
        sum += evalEntry.estimatedContribution;
        const bucketLabel = getTimeBucketLabel(act.startTime, lang);
        bucketScores.set(
          bucketLabel,
          (bucketScores.get(bucketLabel) ?? 0) + evalEntry.estimatedContribution,
        );
      }
    }

    return {
      date,
      estimatedExposureIndex: known > 0 ? Math.round(sum * 10) / 10 : null,
      outdoorMinutes,
      activityCount: items.length,
    };
  });

  let peakPeriodLabel = lang === 'hi' ? 'डेटा उपलब्ध नहीं' : 'No exposed periods logged';
  let bestScore = -1;
  for (const [label, score] of bucketScores.entries()) {
    if (score > bestScore) {
      bestScore = score;
      peakPeriodLabel = label;
    }
  }

  // Compare recent 3 days average vs prior 4 days average when data exists
  const priorVals = days
    .slice(0, 4)
    .map((d) => d.estimatedExposureIndex)
    .filter((v): v is number => v !== null);
  const recentVals = days
    .slice(4)
    .map((d) => d.estimatedExposureIndex)
    .filter((v): v is number => v !== null);

  let changeVsPriorPercent: number | null = null;
  if (priorVals.length > 0 && recentVals.length > 0) {
    const priorAvg = priorVals.reduce((s, v) => s + v, 0) / priorVals.length;
    const recentAvg = recentVals.reduce((s, v) => s + v, 0) / recentVals.length;
    if (priorAvg > 0) {
      changeVsPriorPercent = Math.round(((recentAvg - priorAvg) / priorAvg) * 100);
    }
  }

  const suggestions: string[] = [];
  if (bestScore > 0) {
    suggestions.push(
      lang === 'hi'
        ? `आपका सर्वाधिक अनुमानित संपर्क ${peakPeriodLabel} के दौरान रहा है — संभव हो तो बाहरी व्यायाम का समय बदलें।`
        : `Highest estimated exposure occurred during ${peakPeriodLabel} — consider rescheduling discretionary exertion when forecasts improve.`,
    );
  }
  suggestions.push(
    lang === 'hi'
      ? 'यदि बाहरी कार्य अनिवार्य हो, तो N95 मास्क का उपयोग और छोटे काम एक साथ करने से अनुमानित संपर्क घट सकता है।'
      : 'When essential outdoor errands cannot be shifted, combining trips and using a well-fitting N95 mask helps reduce estimated exposure.',
  );

  return {
    days,
    peakPeriodLabel,
    outdoorDistribution,
    changeVsPriorPercent,
    suggestions,
  };
}
