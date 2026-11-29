import { describe, expect, it } from 'vitest';
import { computeCpcbAqi } from '../../server/services/aqiMapper.js';
import { generateDailyProtectionPlan } from '../../server/services/planGenerator.js';
import { buildRiskContext } from '../../server/services/riskEngine.js';
import type { AirQualitySnapshot, HourlyAirQuality } from '../../src/types/airQuality.js';
import type { HouseholdProfile } from '../../src/types/household.js';
import { createGeminiClient } from '../../server/services/aiClient.js';

describe('Golden End-to-End Domain Journeys', () => {
  it('Delhi 6:30 AM, asthmatic child, PM2.5 182 produces urgent precautionary plan without medical diagnosis', async () => {
    const mapped = computeCpcbAqi({ pm25: 182, pm10: 298 });
    expect(mapped.aqi).toBeGreaterThanOrEqual(300);
    expect(mapped.aqiCategory).toBe('very_poor');
    expect(mapped.grapStage).toBe('stage_2');

    const snapshot: AirQualitySnapshot = {
      timestamp: '2026-11-29T06:30:00+05:30',
      pm25: 182,
      pm10: 298,
      aqi: mapped.aqi,
      aqiCategory: mapped.aqiCategory,
      dominantPollutant: mapped.dominantPollutant,
      grapStage: mapped.grapStage,
      source: 'open-meteo',
    };

    const forecast: HourlyAirQuality[] = [
      {
        time: '2026-11-29T07:00:00+05:30',
        pm25: 190,
        pm10: 310,
        aqi: 353,
        aqiCategory: 'very_poor',
      },
      {
        time: '2026-11-29T13:00:00+05:30',
        pm25: 55,
        pm10: 110,
        aqi: 107,
        aqiCategory: 'moderate',
      },
      {
        time: '2026-11-29T14:00:00+05:30',
        pm25: 42,
        pm10: 85,
        aqi: 85,
        aqiCategory: 'satisfactory',
      },
    ];

    const household: HouseholdProfile = {
      id: 'prof_golden_delhi',
      location: { label: 'Dwarka, New Delhi', latitude: 28.59, longitude: 77.05 },
      members: [
        {
          id: 'child_1',
          ageGroup: 'child',
          sensitivity: ['asthma'],
          outdoorExposure: 'medium',
        },
        {
          id: 'adult_1',
          ageGroup: 'adult',
          sensitivity: ['none'],
          outdoorExposure: 'medium',
        },
      ],
      schoolOrWorkTime: '08:00',
      availableResources: {
        hepaPurifier: true,
        n95Masks: true,
        car: false,
        publicTransportAccess: true,
      },
      preferredLanguage: 'en',
      consentGiven: true,
      createdAt: '2026-11-29T06:00:00+05:30',
    };

    const riskContext = buildRiskContext(
      snapshot,
      forecast,
      household,
      '2026-11-29T06:30:00+05:30',
    );
    expect(riskContext.nextSafeWindow?.expectedAqi).toBe(85);
    expect(
      riskContext.baselineRecommendations.some(
        (r) => r.actionId === 'keep_rescue_medication_accessible',
      ),
    ).toBe(true);
    expect(
      riskContext.baselineRecommendations.some((r) => r.actionId === 'run_purifier'),
    ).toBe(true);
    expect(
      riskContext.baselineRecommendations.some(
        (r) => r.actionId === 'choose_walking_or_cycling',
      ),
    ).toBe(false);

    const plan = await generateDailyProtectionPlan(
      riskContext,
      createGeminiClient({ provider: 'mock', apiKey: '' }),
    );
    expect(plan.currentAqi).toBe(mapped.aqi);
    expect(plan.aqiCategory).toBe('very_poor');
    expect(plan.medicalDisclaimer.toLowerCase()).toContain('not medical advice');
    expect(JSON.stringify(plan)).not.toMatch(/\b(prescribe|diagnose|steroid|dosage)\b/i);
  });
});
