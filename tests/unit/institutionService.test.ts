import { describe, expect, it } from 'vitest';
import {
  buildSchoolActivityGuidance,
  canAssignInstitutionRole,
  canManageInstitutionMembers,
  canPublishInstitutionAdvisory,
} from '../../server/services/institutionService.js';
import type { AirQualitySnapshot, HourlyAirQuality } from '../../src/types/airQuality.js';

describe('institutionService RBAC and school activity guidance', () => {
  it('enforces role assignment hierarchy and advisory permissions', () => {
    expect(canManageInstitutionMembers('owner')).toBe(true);
    expect(canManageInstitutionMembers('admin')).toBe(true);
    expect(canManageInstitutionMembers('coordinator')).toBe(false);
    expect(canManageInstitutionMembers('member')).toBe(false);

    expect(canPublishInstitutionAdvisory('coordinator')).toBe(true);
    expect(canPublishInstitutionAdvisory('member')).toBe(false);

    expect(canAssignInstitutionRole('admin', 'coordinator')).toBe(true);
    expect(canAssignInstitutionRole('admin', 'owner')).toBe(false);
    expect(canAssignInstitutionRole('coordinator', 'admin')).toBe(false);
  });

  it('moves outdoor sports and morning assembly indoors during Poor/Severe AQI', () => {
    const poorAir: AirQualitySnapshot = {
      timestamp: '2026-11-29T07:30:00Z',
      pm25: 135,
      pm10: 250,
      aqi: 312,
      aqiCategory: 'very_poor',
      dominantPollutant: 'pm25',
      source: 'open-meteo',
    };
    const forecast: HourlyAirQuality[] = [
      {
        time: '2026-11-29T13:30:00Z',
        pm25: 45,
        pm10: 85,
        aqi: 92,
        aqiCategory: 'satisfactory',
      },
    ];

    const guidance = buildSchoolActivityGuidance(poorAir, forecast, 'en');
    expect(guidance.alertLevel).toBe('indoor_only');
    expect(guidance.outdoorSports.toLowerCase()).toContain('indoors');
    expect(guidance.assemblyGuidance.toLowerCase()).toContain('enclosed auditorium');

    const hiGuidance = buildSchoolActivityGuidance(poorAir, forecast, 'hi');
    expect(hiGuidance.alertLevel).toBe('indoor_only');
    expect(hiGuidance.indoorAlternatives.length).toBeGreaterThan(0);

    const goodAir: AirQualitySnapshot = {
      timestamp: '2026-11-29T13:30:00Z',
      pm25: 18,
      pm10: 36,
      aqi: 38,
      aqiCategory: 'good',
      dominantPollutant: 'pm25',
      source: 'open-meteo',
    };
    const safeGuidance = buildSchoolActivityGuidance(goodAir, [], 'en');
    expect(safeGuidance.alertLevel).toBe('normal');

    const moderateAir: AirQualitySnapshot = {
      ...goodAir,
      aqi: 160,
      pm25: 72,
      aqiCategory: 'moderate',
    };
    expect(buildSchoolActivityGuidance(moderateAir, forecast, 'hi').alertLevel).toBe(
      'caution',
    );
  });
});
