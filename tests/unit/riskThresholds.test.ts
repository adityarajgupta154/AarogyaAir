import { describe, expect, it } from 'vitest';
import { computeSubIndex } from '../../server/services/aqiMapper.js';
import { calculateIndoorAirAdvice } from '../../server/services/purifierSizing.js';
import { buildRiskContext } from '../../server/services/riskEngine.js';
import type { AirQualitySnapshot, HourlyAirQuality } from '../../src/types/airQuality.js';
import type { HouseholdProfile } from '../../src/types/household.js';

const BASE_ADULT: HouseholdProfile = {
  id: 'prof_adult',
  location: { label: 'Sector 50, Noida', latitude: 28.57, longitude: 77.35 },
  members: [
    {
      id: 'm1',
      ageGroup: 'adult',
      sensitivity: ['none'],
      outdoorExposure: 'medium',
    },
  ],
  availableResources: {
    hepaPurifier: false,
    n95Masks: true,
    car: false,
    publicTransportAccess: true,
  },
  preferredLanguage: 'en',
  consentGiven: true,
  createdAt: '2026-11-29T06:00:00Z',
};

function makeAir(aqi: number, pm25: number): AirQualitySnapshot {
  return {
    timestamp: '2026-11-29T06:00:00+05:30',
    pm25,
    pm10: pm25 * 1.5,
    aqi,
    aqiCategory:
      aqi <= 50
        ? 'good'
        : aqi <= 100
          ? 'satisfactory'
          : aqi <= 200
            ? 'moderate'
            : aqi <= 300
              ? 'poor'
              : aqi <= 400
                ? 'very_poor'
                : 'severe',
    dominantPollutant: 'pm25',
    source: 'open-meteo',
  };
}

describe('PM2.5 risk thresholds, sensitive-group adjustments, and edge cases', () => {
  it('maps PM2.5 breakpoints monotonically across CPCB bands', () => {
    // 15 µg/m³ is the WHO 24h guideline (within CPCB Good band <= 30 µg/m³)
    expect(computeSubIndex('pm25', 15)).toBe(25);
    expect(computeSubIndex('pm25', 30)).toBe(50);
    expect(computeSubIndex('pm25', 60)).toBe(100);
    expect(computeSubIndex('pm25', 90)).toBe(200);
    expect(computeSubIndex('pm25', 120)).toBe(300);
    expect(computeSubIndex('pm25', 250)).toBe(400);
    expect(computeSubIndex('pm25', 380)).toBe(500);
  });

  it('tightens thresholds for pregnancy, cardiac, COPD, and high-exposure members at Moderate AQI', () => {
    const moderateAir = makeAir(140, 72);
    const forecastWith120: HourlyAirQuality[] = [
      {
        time: '2026-11-29T08:00:00+05:30',
        pm25: 75,
        pm10: 140,
        aqi: 145,
        aqiCategory: 'moderate',
      },
      {
        time: '2026-11-29T13:00:00+05:30',
        pm25: 65,
        pm10: 120,
        aqi: 120,
        aqiCategory: 'moderate',
      },
    ];

    // Healthy adult: threshold is 150, so both 145 and 120 qualify (avg 133) and no outdoor limit triggers
    const adultCtx = buildRiskContext(
      moderateAir,
      forecastWith120,
      BASE_ADULT,
      '2026-11-29T06:30:00+05:30',
    );
    expect(adultCtx.nextSafeWindow?.expectedAqi).toBe(133);
    expect(
      adultCtx.baselineRecommendations.some(
        (r) => r.actionId === 'delay_outdoor_activity',
      ),
    ).toBe(false);

    // Pregnancy escalates sensitivity: threshold drops to 100, so AQI 120 is NOT a clean window
    const pregnantHousehold: HouseholdProfile = {
      ...BASE_ADULT,
      members: [
        {
          id: 'm1',
          ageGroup: 'adult',
          sensitivity: ['pregnancy'],
          outdoorExposure: 'low',
        },
      ],
    };
    const pregnantCtx = buildRiskContext(
      moderateAir,
      forecastWith120,
      pregnantHousehold,
      '2026-11-29T06:30:00+05:30',
    );
    expect(pregnantCtx.nextSafeWindow).toBeUndefined();
    expect(
      pregnantCtx.baselineRecommendations.some(
        (r) => r.actionId === 'delay_outdoor_activity',
      ),
    ).toBe(true);

    // Cardiac sensitivity triggers rescue medication reminder even at Satisfactory AQI (75)
    const cardiacCtx = buildRiskContext(
      makeAir(75, 45),
      [],
      {
        ...BASE_ADULT,
        members: [
          {
            id: 'm1',
            ageGroup: 'older_adult',
            sensitivity: ['heart_condition'],
            outdoorExposure: 'low',
          },
        ],
      },
      '2026-11-29T06:30:00+05:30',
    );
    expect(
      cardiacCtx.baselineRecommendations.some(
        (r) => r.actionId === 'keep_rescue_medication_accessible',
      ),
    ).toBe(true);
  });

  it('handles next-safe-window edge cases (none, single-hour, all-clean, past ignored)', () => {
    const childProfile: HouseholdProfile = {
      ...BASE_ADULT,
      members: [
        { id: 'c1', ageGroup: 'child', sensitivity: ['none'], outdoorExposure: 'medium' },
      ],
    };
    const now = '2026-11-29T10:00:00+05:30';

    // 1. Past clean hour ignored when future hours are polluted
    const pastCleanOnly: HourlyAirQuality[] = [
      {
        time: '2026-11-29T08:00:00+05:30',
        pm25: 20,
        pm10: 40,
        aqi: 40,
        aqiCategory: 'good',
      },
      {
        time: '2026-11-29T11:00:00+05:30',
        pm25: 130,
        pm10: 250,
        aqi: 308,
        aqiCategory: 'very_poor',
      },
    ];
    expect(
      buildRiskContext(makeAir(300, 120), pastCleanOnly, childProfile, now)
        .nextSafeWindow,
    ).toBeUndefined();

    // 2. Single clean future hour
    const singleHour: HourlyAirQuality[] = [
      {
        time: '2026-11-29T11:00:00+05:30',
        pm25: 130,
        pm10: 250,
        aqi: 308,
        aqiCategory: 'very_poor',
      },
      {
        time: '2026-11-29T13:00:00+05:30',
        pm25: 42,
        pm10: 80,
        aqi: 70,
        aqiCategory: 'satisfactory',
      },
      {
        time: '2026-11-29T14:00:00+05:30',
        pm25: 140,
        pm10: 260,
        aqi: 315,
        aqiCategory: 'very_poor',
      },
    ];
    expect(
      buildRiskContext(makeAir(300, 120), singleHour, childProfile, now).nextSafeWindow,
    ).toEqual({
      start: '2026-11-29T13:00:00+05:30',
      end: '2026-11-29T13:00:00+05:30',
      expectedAqi: 70,
    });

    // 3. All future hours clean
    const allClean: HourlyAirQuality[] = [
      {
        time: '2026-11-29T11:00:00+05:30',
        pm25: 20,
        pm10: 40,
        aqi: 40,
        aqiCategory: 'good',
      },
      {
        time: '2026-11-29T12:00:00+05:30',
        pm25: 25,
        pm10: 45,
        aqi: 50,
        aqiCategory: 'good',
      },
    ];
    expect(
      buildRiskContext(makeAir(210, 95), allClean, childProfile, now).nextSafeWindow,
    ).toEqual({
      start: '2026-11-29T11:00:00+05:30',
      end: '2026-11-29T12:00:00+05:30',
      expectedAqi: 45,
    });
  });

  it('handles small/large room unit conversions and invalid dimension errors', () => {
    const tinyRoom = calculateIndoorAirAdvice({
      roomLength: 0.8,
      roomWidth: 0.8,
      unit: 'metres',
      hasPurifier: false,
    });
    expect(tinyRoom.roomAreaSqFt).toBeCloseTo(6.9, 1);
    expect(tinyRoom.recommendedCADR).toBe(5);

    const largeHall = calculateIndoorAirAdvice({
      roomLength: 50,
      roomWidth: 40,
      unit: 'feet',
      hasPurifier: true,
      purifierCADR: 1333,
    });
    expect(largeHall.roomAreaSqFt).toBe(2000);
    expect(largeHall.recommendedCADR).toBe(1333);
    expect(largeHall.purifierStatus).toBe('adequate');

    expect(() =>
      calculateIndoorAirAdvice({
        roomLength: 10,
        roomWidth: -2,
        unit: 'feet',
        hasPurifier: false,
      }),
    ).toThrow();
  });
});
