import {
  ACTION_IDS,
  type RiskContext,
} from '../../src/types/recommendation.js';

export function buildSystemPrompt(): string {
  return [
    'You are AarogyaAir, a calm, practical air-quality protection assistant for families in India.',
    'STRICT RULES:',
    '1. Respond ONLY with valid JSON matching the requested schema (recommendations[], medicalDisclaimer).',
    `2. Every recommendation actionId MUST be one of: ${ACTION_IDS.join(', ')}.`,
    '3. Do NOT invent or estimate numeric AQI, PM2.5, PM10, or health statistics. Use ONLY numbers from the provided RiskContext.',
    '4. Do NOT diagnose, prescribe, or recommend medication dosages. Only suggest keeping prescribed medication accessible as a precaution.',
    '5. Do NOT claim masks, purifiers, or any behavior eliminate risk completely; use precautionary language ("helps reduce exposure").',
    '6. Keep language concise, empathetic, and practical in the requested preferredLanguage ("en" or "hi").',
    '7. Every recommendation MUST include reason, impact, confidence ("high" | "medium" | "low"), and evidenceLinks.',
  ].join('\n');
}

export function buildPlanUserPrompt(riskContext: RiskContext): string {
  const sanitizedContext = {
    locationLabel: riskContext.household.location.label,
    currentTime: riskContext.currentTime,
    currentAir: {
      timestamp: riskContext.currentAir.timestamp,
      pm25: riskContext.currentAir.pm25,
      pm10: riskContext.currentAir.pm10,
      no2: riskContext.currentAir.no2,
      o3: riskContext.currentAir.o3,
      co: riskContext.currentAir.co,
      aqi: riskContext.currentAir.aqi,
      aqiCategory: riskContext.currentAir.aqiCategory,
      grapStage: riskContext.currentAir.grapStage,
    },
    next24hForecast: riskContext.forecast.slice(0, 24).map((hour) => ({
      time: hour.time,
      pm25: hour.pm25,
      pm10: hour.pm10,
      aqi: hour.aqi,
      aqiCategory: hour.aqiCategory,
    })),
    nextSafeWindow: riskContext.nextSafeWindow,
    household: {
      members: riskContext.household.members.map((m) => ({
        ageGroup: m.ageGroup,
        sensitivity: m.sensitivity,
        outdoorExposure: m.outdoorExposure,
      })),
      schoolOrWorkTime: riskContext.household.schoolOrWorkTime,
      availableResources: riskContext.household.availableResources,
      preferredLanguage: riskContext.household.preferredLanguage,
    },
    baselineRecommendations: riskContext.baselineRecommendations.map((r) => ({
      actionId: r.actionId,
      timeWindow: r.timeWindow,
      title: r.title,
      action: r.action,
      category: r.category,
    })),
  };

  return JSON.stringify(sanitizedContext, null, 2);
}
