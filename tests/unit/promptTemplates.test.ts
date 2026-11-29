import { describe, expect, it } from 'vitest';
import {
  buildPlanUserPrompt,
  buildSystemPrompt,
} from '../../server/services/promptTemplates.js';
import type { RiskContext } from '../../src/types/recommendation.js';

const RISK_CONTEXT: RiskContext = {
  currentAir: {
    timestamp: '2026-11-29T06:30:00+05:30',
    pm25: 182,
    pm10: 298,
    aqi: 285,
    aqiCategory: 'poor',
    dominantPollutant: 'pm25',
    grapStage: 'stage_1',
    source: 'open-meteo',
  },
  forecast: Array.from({ length: 30 }, (_, i) => ({
    time: `2026-11-29T${String(i % 24).padStart(2, '0')}:00:00+05:30`,
    pm25: 150,
    pm10: 250,
    aqi: 260,
    aqiCategory: 'poor' as const,
  })),
  household: {
    id: 'prof_secret_id',
    location: { label: 'Dwarka, Delhi', latitude: 28.5921, longitude: 77.046 },
    members: [
      {
        id: 'member_secret_1',
        ageGroup: 'child',
        sensitivity: ['asthma'],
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
    preferredLanguage: 'hi',
    consentGiven: true,
    createdAt: '2026-11-29T06:00:00Z',
  },
  currentTime: '2026-11-29T06:30:00+05:30',
  highPollutionWindows: [],
  grapStage: 'stage_1',
  baselineRecommendations: [],
  medicalDisclaimer: 'केवल सामान्य मार्गदर्शन',
};

describe('promptTemplates', () => {
  it('enforces safety, non-diagnostic language, allowlist, and JSON output in system prompt', () => {
    const sys = buildSystemPrompt();
    expect(sys).toMatch(/JSON/i);
    expect(sys).toMatch(/do not diagnose/i);
    expect(sys).toContain('delay_outdoor_activity');
    expect(sys).toContain('create_community_advisory');
  });

  it('includes sanitized location label, 24h forecast, sensitivities, and excludes coordinates/IDs', () => {
    const userPrompt = buildPlanUserPrompt(RISK_CONTEXT);
    expect(userPrompt).toContain('Dwarka, Delhi');
    expect(userPrompt).toContain('asthma');
    expect(userPrompt).toContain('"preferredLanguage": "hi"');
    expect(userPrompt).not.toContain('28.5921');
    expect(userPrompt).not.toContain('77.046');
    expect(userPrompt).not.toContain('prof_secret_id');
    expect(userPrompt).not.toContain('member_secret_1');

    const parsed = JSON.parse(userPrompt) as { next24hForecast: unknown[] };
    expect(parsed.next24hForecast).toHaveLength(24);
  });
});
