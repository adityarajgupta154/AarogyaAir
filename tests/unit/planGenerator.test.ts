import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { AiClient } from '../../server/services/aiClient.js';
import {
  clearPlanCacheForTest,
  generateDailyProtectionPlan,
} from '../../server/services/planGenerator.js';
import { buildRiskContext } from '../../server/services/riskEngine.js';
import type { AirQualitySnapshot } from '../../src/types/airQuality.js';
import type { HouseholdProfile } from '../../src/types/household.js';

const AIR: AirQualitySnapshot = {
  timestamp: '2026-11-29T06:30:00+05:30',
  pm25: 182,
  pm10: 298,
  aqi: 285,
  aqiCategory: 'poor',
  dominantPollutant: 'pm25',
  grapStage: 'stage_1',
  source: 'open-meteo',
};

const HOUSEHOLD: HouseholdProfile = {
  id: 'prof_1',
  location: { label: 'Dwarka, Delhi', latitude: 28.59, longitude: 77.05 },
  members: [
    { id: 'm1', ageGroup: 'child', sensitivity: ['asthma'], outdoorExposure: 'medium' },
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

describe('planGenerator', () => {
  beforeEach(() => {
    clearPlanCacheForTest();
  });

  it('returns an AI-personalized DailyProtectionPlan when GenAI output passes validation', async () => {
    const riskContext = buildRiskContext(AIR, [], HOUSEHOLD, '2026-11-29T06:30:00+05:30');
    const aiClient: AiClient = {
      generateJson: vi.fn().mockResolvedValue({
        recommendations: [
          {
            actionId: 'run_purifier',
            timeWindow: 'All day',
            title: 'Keep bedroom HEPA purifier running',
            action: 'Seal bedroom windows and run the HEPA purifier continuously.',
            reason:
              'AQI is 285 (Poor) with PM2.5 at 182 µg/m³, raising indoor infiltration.',
            impact: 'Helps lower indoor fine-particle exposure for your child.',
            confidence: 'high',
            category: 'indoor_air',
            evidenceLinks: [
              'https://www.epa.gov/indoor-air-quality-iaq/guide-air-cleaners-home',
            ],
          },
        ],
        medicalDisclaimer: 'General guidance only — not medical advice.',
      }),
    };

    const plan = await generateDailyProtectionPlan(riskContext, aiClient);
    expect(plan.source).toBe('ai');
    expect(plan.recommendations[0]?.actionId).toBe('run_purifier');
  });

  it('falls back to deterministic baseline recommendations when AI output is invalid or fails', async () => {
    const riskContext = buildRiskContext(AIR, [], HOUSEHOLD, '2026-11-29T06:30:00+05:30');

    const invalidClient: AiClient = {
      generateJson: vi.fn().mockResolvedValue({
        recommendations: [
          {
            actionId: 'unknown_hack',
            timeWindow: 'Now',
            title: 'Invalid',
            action: 'Invalid',
            reason: 'Invalid',
            impact: 'Invalid',
            confidence: 'high',
            category: 'indoor_air',
            evidenceLinks: [],
          },
        ],
        medicalDisclaimer: 'General guidance only.',
      }),
    };

    const fallbackPlan = await generateDailyProtectionPlan(riskContext, invalidClient);
    expect(fallbackPlan.source).toBe('deterministic');
    expect(fallbackPlan.recommendations).toEqual(riskContext.baselineRecommendations);

    const failingClient: AiClient = {
      generateJson: vi.fn().mockRejectedValue(new Error('GENAI_API_KEY=AIzaSecretLeak')),
    };

    const errorFallback = await generateDailyProtectionPlan(riskContext, failingClient);
    expect(errorFallback.source).toBe('deterministic');
    expect(JSON.stringify(errorFallback)).not.toContain('AIzaSecretLeak');
  });
});
