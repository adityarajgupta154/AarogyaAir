import { describe, expect, it, vi } from 'vitest';
import type { AiClient } from '../../server/services/aiClient.js';
import { generateCommunityAdvisory } from '../../server/services/communityAdvisory.js';
import { buildRiskContext } from '../../server/services/riskEngine.js';
import type { AirQualitySnapshot } from '../../src/types/airQuality.js';
import type { HouseholdProfile } from '../../src/types/household.js';

const AIR: AirQualitySnapshot = {
  timestamp: '2026-11-29T07:00:00+05:30',
  pm25: 210,
  pm10: 340,
  aqi: 368,
  aqiCategory: 'very_poor',
  dominantPollutant: 'pm25',
  grapStage: 'stage_2',
  source: 'open-meteo',
};

const GENERIC_HOUSEHOLD: HouseholdProfile = {
  id: 'prof_comm',
  location: { label: 'Sector 50, Noida', latitude: 28.57, longitude: 77.35 },
  members: [
    { id: 'm1', ageGroup: 'child', sensitivity: ['asthma'], outdoorExposure: 'medium' },
    { id: 'm2', ageGroup: 'older_adult', sensitivity: ['copd'], outdoorExposure: 'low' },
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
};

describe('communityAdvisory', () => {
  it('generates audience-specific advisories with required safety, timing, indoor, and low-emission sections', async () => {
    const ctx = buildRiskContext(AIR, [], GENERIC_HOUSEHOLD, '2026-11-29T07:00:00+05:30');

    const schools = await generateCommunityAdvisory({
      communityName: 'Green Valley Public School',
      locationLabel: 'Sector 50, Noida',
      audience: 'schools',
      riskContext: ctx,
      availableResources: ['Clean-air medical room'],
      customNote: 'Outdoor assembly moved indoors.',
    });

    expect(schools.source).toBe('deterministic');
    expect(schools.advisoryText).toContain('Green Valley Public School');
    expect(schools.advisoryText).toMatch(/school|classroom|assembly|recess/i);
    expect(schools.advisoryText).toContain('Outdoor assembly moved indoors.');
    expect(schools.advisoryText).toMatch(/not medical advice/i);
    expect(schools.characterCount).toBe(schools.advisoryText.length);

    const workers = await generateCommunityAdvisory({
      communityName: 'Noida Delivery Hub',
      locationLabel: 'Sector 50, Noida',
      audience: 'outdoor_workers',
      riskContext: ctx,
    });
    expect(workers.advisoryText).toMatch(/break|mask|outdoor/i);
  });

  it('uses AI personalization when valid and falls back to deterministic template if AI leaks PII or invents data', async () => {
    const ctx = buildRiskContext(AIR, [], GENERIC_HOUSEHOLD, '2026-11-29T07:00:00+05:30');

    const validAi: AiClient = {
      generateJson: vi.fn().mockResolvedValue({
        advisoryText:
          'Green Valley Society — Air Quality Update\nAQI 368 (Very Poor, GRAP Stage II).\nKeep outdoor play brief for children and elderly residents. Keep windows closed and avoid burning leaves or idling vehicles.\nGeneral guidance only — not medical advice.',
        medicalDisclaimer: 'General guidance only — not medical advice.',
      }),
    };

    const aiAdvisory = await generateCommunityAdvisory(
      {
        communityName: 'Green Valley Society',
        locationLabel: 'Sector 50, Noida',
        audience: 'families',
        riskContext: ctx,
      },
      validAi,
    );
    expect(aiAdvisory.source).toBe('ai');

    const leakyAi: AiClient = {
      generateJson: vi.fn().mockResolvedValue({
        advisoryText:
          'Contact Flat 402 at 9876543210 because AQI is 499 and you must take 50mg medication.',
        medicalDisclaimer: 'General guidance only — not medical advice.',
      }),
    };

    const fallback = await generateCommunityAdvisory(
      {
        communityName: 'Green Valley Society',
        locationLabel: 'Sector 50, Noida',
        audience: 'families',
        riskContext: ctx,
        customNote: 'Call 9876543210 at Flat 402 for details.',
      },
      leakyAi,
    );
    expect(fallback.source).toBe('deterministic');
    expect(fallback.advisoryText).not.toContain('9876543210');
    expect(fallback.advisoryText).not.toContain('Flat 402');
  });
});
