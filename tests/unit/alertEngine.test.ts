import { describe, expect, it } from 'vitest';
import {
  evaluatePredictiveAlerts,
  isWithinQuietHours,
} from '../../server/services/alertEngine.js';
import { buildDefaultAlertPreferences } from '../../server/store/alertStore.js';
import type { AirQualitySnapshot, HourlyAirQuality } from '../../src/types/airQuality.js';

const CURRENT_AIR: AirQualitySnapshot = {
  timestamp: '2026-11-29T07:00:00Z',
  pm25: 95,
  pm10: 190,
  aqi: 220,
  aqiCategory: 'poor',
  dominantPollutant: 'pm25',
  source: 'open-meteo',
};

const FORECAST: HourlyAirQuality[] = [
  {
    time: '2026-11-29T09:00:00Z',
    pm25: 135,
    pm10: 250,
    aqi: 315,
    aqiCategory: 'very_poor',
  },
  {
    time: '2026-11-29T14:00:00Z',
    pm25: 42,
    pm10: 85,
    aqi: 80,
    aqiCategory: 'satisfactory',
  },
];

describe('alertEngine quiet hours, thresholds, and deduplication', () => {
  it('detects overnight quiet hours accurately', () => {
    expect(isWithinQuietHours('23:15', '22:00', '06:30')).toBe(true);
    expect(isWithinQuietHours('05:45', '22:00', '06:30')).toBe(true);
    expect(isWithinQuietHours('14:00', '22:00', '06:30')).toBe(false);
  });

  it('generates forecast alerts and suppresses duplicates within cooldown', () => {
    const prefs = {
      ...buildDefaultAlertPreferences('uid_alice'),
      quietHoursEnabled: false,
    };

    const first = evaluatePredictiveAlerts({
      ownerUid: 'uid_alice',
      current: CURRENT_AIR,
      forecast: FORECAST,
      preferences: prefs,
      hasSensitiveMembers: true,
      now: new Date('2026-11-29T07:30:00Z'),
    });

    expect(first.length).toBeGreaterThanOrEqual(4);
    expect(first.some((a) => a.type === 'poor_air_period')).toBe(true);
    expect(first.some((a) => a.type === 'deteriorating_trend')).toBe(true);
    expect(first.some((a) => a.type === 'cleaner_window')).toBe(true);
    expect(first.some((a) => a.type === 'household_precaution')).toBe(true);

    // Repeating 10 minutes later suppresses duplicates completely
    const second = evaluatePredictiveAlerts({
      ownerUid: 'uid_alice',
      current: CURRENT_AIR,
      forecast: FORECAST,
      preferences: prefs,
      hasSensitiveMembers: true,
      now: new Date('2026-11-29T07:40:00Z'),
      existingAlerts: first,
    });
    expect(second).toHaveLength(0);
  });

  it('marks alerts as deferred during quiet hours', () => {
    const prefs = {
      ...buildDefaultAlertPreferences('uid_alice'),
      quietHoursEnabled: true,
      quietStart: '22:00',
      quietEnd: '06:30',
    };

    const nightAlerts = evaluatePredictiveAlerts({
      ownerUid: 'uid_alice',
      current: CURRENT_AIR,
      forecast: FORECAST,
      preferences: prefs,
      now: new Date('2026-11-29T23:15:00Z'),
    });

    expect(nightAlerts.length).toBeGreaterThan(0);
    expect(nightAlerts[0]?.deliveryStatus).toBe('deferred_quiet_hours');
  });
});
