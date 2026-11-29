import { describe, expect, it } from 'vitest';
import {
  buildDailyExposureOverview,
  buildWeeklyExposureInsights,
  computePollutionIndicator,
  evaluateActivityExposure,
} from '../../server/services/exposureEngine.js';
import type { ActivityRecord } from '../../src/types/exposure.js';

function sampleActivity(overrides: Partial<ActivityRecord> = {}): ActivityRecord {
  return {
    id: 'act_1',
    ownerUid: 'uid_alice',
    category: 'walking',
    environment: 'outdoor',
    date: '2026-11-29',
    startTime: '08:00',
    durationMinutes: 60,
    locationArea: 'Dwarka',
    aqiAtTime: 250,
    pm25AtTime: 90,
    protectionActions: [],
    createdAt: '2026-11-29T08:00:00Z',
    updatedAt: '2026-11-29T08:00:00Z',
    ...overrides,
  };
}

describe('exposureEngine deterministic calculations', () => {
  it('treats missing air-quality values as unknown rather than fabricating zero', () => {
    expect(computePollutionIndicator(null, null)).toBeNull();

    const unknownEntry = evaluateActivityExposure(
      sampleActivity({ aqiAtTime: null, pm25AtTime: null }),
    );
    expect(unknownEntry.dataStatus).toBe('unknown');
    expect(unknownEntry.estimatedContribution).toBeNull();

    const overview = buildDailyExposureOverview({
      date: '2026-11-29',
      activities: [sampleActivity({ aqiAtTime: null, pm25AtTime: null })],
    });
    expect(overview.estimatedExposureIndex).toBeNull();
    expect(overview.exposureBand).toBe('unknown');
    expect(overview.confidence).toBe('low');
    expect(overview.limitations.join(' ')).toContain('NOT actual inhaled dose');
  });

  it('computes reproducible exposure contributions and lowers estimate with protection actions', () => {
    const unprotected = evaluateActivityExposure(sampleActivity());
    const masked = evaluateActivityExposure(
      sampleActivity({ protectionActions: ['n95_mask'] }),
    );
    // indicator = 90/15 = 6.0; duration = 1h; walking weight = 1.2 -> 7.2
    expect(unprotected.estimatedContribution).toBe(7.2);
    expect(masked.estimatedContribution).toBeLessThan(7.2);

    const overview = buildDailyExposureOverview({
      date: '2026-11-29',
      activities: [
        sampleActivity({ id: 'a1', category: 'walking', durationMinutes: 60 }),
        sampleActivity({
          id: 'a2',
          category: 'indoor',
          environment: 'indoor',
          startTime: '10:00',
          durationMinutes: 120,
          protectionActions: ['hepa_purifier'],
        }),
      ],
    });

    expect(overview.outdoorMinutes).toBe(60);
    expect(overview.indoorMinutes).toBe(120);
    expect(overview.estimatedExposureIndex).toBeGreaterThan(7.2);
  });

  it('aggregates 7-day weekly insights and identifies peak exposed periods', () => {
    const weekly = buildWeeklyExposureInsights({
      referenceDate: '2026-11-29',
      activities: [
        sampleActivity({
          id: 'd1',
          date: '2026-11-26',
          startTime: '08:00',
          durationMinutes: 30,
        }),
        sampleActivity({
          id: 'd2',
          date: '2026-11-29',
          category: 'outdoor_exercise',
          startTime: '17:30',
          durationMinutes: 90,
        }),
      ],
    });

    expect(weekly.days).toHaveLength(7);
    expect(weekly.peakPeriodLabel).toContain('Evening');
    expect(weekly.outdoorDistribution.outdoor_exercise).toBe(90);
  });
});
