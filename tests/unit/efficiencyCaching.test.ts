import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { AiClient } from '../../server/services/aiClient.js';
import { createCachedAirQualityFetcher } from '../../server/services/airQualityService.js';
import { AirQualityCache } from '../../server/services/airQualityCache.js';
import type { NormalizedAirQualityData } from '../../server/services/openMeteo.js';
import {
  clearPlanCacheForTest,
  generateDailyProtectionPlan,
} from '../../server/services/planGenerator.js';
import { buildRiskContext } from '../../server/services/riskEngine.js';

const SAMPLE_AQ: NormalizedAirQualityData = {
  current: {
    timestamp: '2026-11-29T06:30:00+05:30',
    pm25: 182,
    pm10: 298,
    aqi: 285,
    aqiCategory: 'poor',
    dominantPollutant: 'pm25',
    grapStage: 'stage_1',
    source: 'open-meteo',
  },
  forecast: [],
};

describe('Efficiency & Caching Guards (request coalescing, stale fallback, LLM plan cache)', () => {
  beforeEach(() => {
    clearPlanCacheForTest();
  });

  it('coalesces concurrent cold in-flight AQ fetches into a single upstream request', async () => {
    let calls = 0;
    const upstream = vi.fn(async () => {
      calls += 1;
      await new Promise((r) => setTimeout(r, 25));
      return SAMPLE_AQ;
    });

    const cachedFetch = createCachedAirQualityFetcher(
      upstream,
      new AirQualityCache<NormalizedAirQualityData>(60_000),
    );

    const results = await Promise.all([
      cachedFetch(28.591, 77.051),
      cachedFetch(28.592, 77.052),
      cachedFetch(28.593, 77.049),
      cachedFetch(28.594, 77.054),
      cachedFetch(28.589, 77.048),
    ]);

    expect(calls).toBe(1);
    expect(upstream).toHaveBeenCalledTimes(1);
    for (const res of results) {
      expect(res.current.aqi).toBe(285);
    }
  });

  it('serves stale AQ cache with isStale=true when upstream fails after TTL expiration', async () => {
    const upstream = vi
      .fn()
      .mockResolvedValueOnce(SAMPLE_AQ)
      .mockRejectedValueOnce(new Error('Upstream offline'));

    const cachedFetch = createCachedAirQualityFetcher(
      upstream,
      new AirQualityCache<NormalizedAirQualityData>(1),
    );

    const first = await cachedFetch(28.59, 77.05);
    expect(first.isStale).toBeUndefined();

    await new Promise((r) => setTimeout(r, 5));
    const stale = await cachedFetch(28.59, 77.05);
    expect(stale.isStale).toBe(true);
    expect(stale.current.pm25).toBe(182);
  });

  it('caches AI protection plan across repeat calls for the same household, AQI band, and date', async () => {
    const riskContext = buildRiskContext(
      SAMPLE_AQ.current,
      [],
      {
        id: 'prof_cache_test',
        location: { label: 'Dwarka, Delhi', latitude: 28.59, longitude: 77.05 },
        members: [
          {
            id: 'm1',
            ageGroup: 'child',
            sensitivity: ['asthma'],
            outdoorExposure: 'medium',
          },
        ],
        availableResources: {
          hepaPurifier: true,
          n95Masks: true,
          car: false,
          publicTransportAccess: true,
        },
        preferredLanguage: 'en',
        consentGiven: true,
        createdAt: '2026-11-29T06:00:00Z',
      },
      '2026-11-29T06:30:00+05:30',
    );

    const aiClient: AiClient = {
      generateJson: vi.fn().mockResolvedValue({
        recommendations: [
          {
            actionId: 'run_purifier',
            timeWindow: 'All day',
            title: 'Keep HEPA purifier active',
            action: 'Seal windows and keep HEPA purifier running.',
            reason: 'AQI is 285 with PM2.5 at 182 µg/m³.',
            impact: 'Reduces indoor particle infiltration.',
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

    const plan1 = await generateDailyProtectionPlan(riskContext, aiClient);
    const plan2 = await generateDailyProtectionPlan(riskContext, aiClient);
    expect(plan1.source).toBe('ai');
    expect(plan2.source).toBe('ai');
    expect(aiClient.generateJson).toHaveBeenCalledTimes(1);
  });
});
