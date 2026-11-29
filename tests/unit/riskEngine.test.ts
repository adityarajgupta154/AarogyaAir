import { describe, expect, it } from 'vitest';
import { buildRiskContext } from '../../server/services/riskEngine.js';
import type { AirQualitySnapshot, HourlyAirQuality } from '../../src/types/airQuality.js';
import type { HouseholdProfile } from '../../src/types/household.js';

const BASE_HOUSEHOLD: HouseholdProfile = {
  id: 'prof_test_1',
  location: { label: 'Dwarka, Delhi', latitude: 28.59, longitude: 77.05 },
  members: [
    { id: 'm1', ageGroup: 'child', sensitivity: ['asthma'], outdoorExposure: 'medium' },
    { id: 'm2', ageGroup: 'older_adult', sensitivity: ['copd'], outdoorExposure: 'low' },
  ],
  schoolOrWorkTime: '08:00',
  availableResources: {
    hepaPurifier: true,
    n95Masks: true,
    car: true,
    publicTransportAccess: true,
  },
  preferredLanguage: 'en',
  consentGiven: true,
  createdAt: '2026-11-29T06:00:00Z',
};

const POOR_AIR: AirQualitySnapshot = {
  timestamp: '2026-11-29T06:00:00+05:30',
  pm25: 115,
  pm10: 220,
  aqi: 285,
  aqiCategory: 'poor',
  dominantPollutant: 'pm25',
  grapStage: 'stage_1',
  usAqi: 190,
  europeanAqi: 85,
  source: 'open-meteo',
};

const FORECAST: HourlyAirQuality[] = [
  {
    time: '2026-11-29T07:00:00+05:30',
    pm25: 130,
    pm10: 260,
    aqi: 310,
    aqiCategory: 'very_poor',
  },
  {
    time: '2026-11-29T08:00:00+05:30',
    pm25: 135,
    pm10: 270,
    aqi: 315,
    aqiCategory: 'very_poor',
  },
  {
    time: '2026-11-29T11:00:00+05:30',
    pm25: 45,
    pm10: 80,
    aqi: 80,
    aqiCategory: 'satisfactory',
  },
  {
    time: '2026-11-29T12:00:00+05:30',
    pm25: 50,
    pm10: 85,
    aqi: 85,
    aqiCategory: 'satisfactory',
  },
];

describe('riskEngine', () => {
  it('identifies next safe window, high-pollution windows, and required recommendation fields', () => {
    const ctx = buildRiskContext(
      POOR_AIR,
      FORECAST,
      BASE_HOUSEHOLD,
      '2026-11-29T06:30:00+05:30',
    );

    expect(ctx.grapStage).toBe('stage_1');
    expect(ctx.nextSafeWindow).toEqual({
      start: '2026-11-29T11:00:00+05:30',
      end: '2026-11-29T12:00:00+05:30',
      expectedAqi: 83,
    });
    expect(ctx.highPollutionWindows).toHaveLength(1);
    expect(ctx.medicalDisclaimer).toMatch(/not medical advice/i);

    const actionIds = ctx.baselineRecommendations.map((r) => r.actionId);
    expect(actionIds).toContain('run_purifier');
    expect(actionIds).toContain('keep_rescue_medication_accessible');
    expect(actionIds).toContain('choose_public_transport');
    expect(actionIds).not.toContain('choose_walking_or_cycling');

    for (const rec of ctx.baselineRecommendations) {
      expect(rec.title.length).toBeGreaterThan(0);
      expect(rec.action.length).toBeGreaterThan(0);
      expect(rec.reason.length).toBeGreaterThan(0);
      expect(rec.impact.length).toBeGreaterThan(0);
      expect(rec.evidenceLinks.length).toBeGreaterThan(0);
    }
  });

  it('encourages active travel when AQI is Good for healthy adults and uses Hindi when requested', () => {
    const healthyHindi: HouseholdProfile = {
      ...BASE_HOUSEHOLD,
      members: [
        { id: 'a1', ageGroup: 'adult', sensitivity: ['none'], outdoorExposure: 'medium' },
      ],
      preferredLanguage: 'hi',
    };
    const goodAir: AirQualitySnapshot = {
      ...POOR_AIR,
      pm25: 18,
      pm10: 35,
      aqi: 35,
      aqiCategory: 'good',
      grapStage: undefined,
    };

    const ctx = buildRiskContext(
      goodAir,
      FORECAST,
      healthyHindi,
      '2026-11-29T06:30:00+05:30',
    );

    expect(ctx.baselineRecommendations[0]?.actionId).toBe('choose_walking_or_cycling');
    expect(ctx.medicalDisclaimer).toContain('चिकित्सा सलाह');
  });
});
