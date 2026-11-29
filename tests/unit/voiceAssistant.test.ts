import { describe, expect, it } from 'vitest';
import { buildRiskContext } from '../../server/services/riskEngine.js';
import {
  answerVoiceQuery,
  detectVoiceIntent,
} from '../../server/services/voiceAssistant.js';
import type { AirQualitySnapshot, HourlyAirQuality } from '../../src/types/airQuality.js';
import type { HouseholdProfile } from '../../src/types/household.js';

const AIR: AirQualitySnapshot = {
  timestamp: '2026-11-29T08:00:00Z',
  pm25: 120,
  pm10: 215,
  aqi: 295,
  aqiCategory: 'poor',
  dominantPollutant: 'pm25',
  source: 'open-meteo',
};

const FORECAST: HourlyAirQuality[] = [
  {
    time: '2026-11-29T14:00:00Z',
    pm25: 40,
    pm10: 78,
    aqi: 82,
    aqiCategory: 'satisfactory',
  },
];

const HOUSEHOLD: HouseholdProfile = {
  id: 'prof_v1',
  location: { label: 'Dwarka, New Delhi', latitude: 28.59, longitude: 77.05 },
  members: [
    { id: 'm1', ageGroup: 'child', sensitivity: ['asthma'], outdoorExposure: 'medium' },
  ],
  availableResources: {
    hepaPurifier: true,
    n95Masks: true,
    car: false,
    publicTransportAccess: true,
  },
  preferredLanguage: 'en',
  consentGiven: true,
  createdAt: '2026-11-29T07:00:00Z',
};

describe('voiceAssistant safety guards & bilingual deterministic intents', () => {
  it('routes Hindi and English questions accurately using validated RiskContext', async () => {
    expect(detectVoiceIntent('When is the next cleaner window?')).toBe('clean_window');
    expect(detectVoiceIntent('क्या अभी बाहरी व्यायाम सुरक्षित है?')).toBe('outdoor_exercise');

    const ctx = buildRiskContext(AIR, FORECAST, HOUSEHOLD, '2026-11-29T08:00:00Z');
    const enRes = await answerVoiceQuery(
      { query: 'Is outdoor exercise advisable right now?', riskContext: ctx, lang: 'en' },
      {
        generateJson: async () => {
          throw new Error('No key');
        },
      },
    );
    expect(enRes.source).toBe('deterministic');
    expect(enRes.replyText).toContain('295');
    expect(enRes.replyText.toLowerCase()).toContain('not advisable');

    const hiCtx = buildRiskContext(
      AIR,
      FORECAST,
      { ...HOUSEHOLD, preferredLanguage: 'hi' },
      '2026-11-29T08:00:00Z',
    );
    const hiRes = await answerVoiceQuery(
      { query: 'अगला बेहतर समय कब है?', riskContext: hiCtx, lang: 'hi' },
      {
        generateJson: async () => {
          throw new Error('No key');
        },
      },
    );
    expect(hiRes.replyText).toContain('82');
    expect(hiRes.lang).toBe('hi');
  });

  it('rejects fabricated AQI numbers or medical diagnosis claims from GenAI and falls back cleanly', async () => {
    const ctx = buildRiskContext(AIR, FORECAST, HOUSEHOLD, '2026-11-29T08:00:00Z');
    const badAi = await answerVoiceQuery(
      { query: 'What is today air quality?', riskContext: ctx, lang: 'en' },
      {
        generateJson: async () => ({
          replyText:
            'Today AQI is 999 and you have bronchitis so take 500 mg antibiotics.',
        }),
      },
    );
    expect(badAi.source).toBe('deterministic');
    expect(badAi.replyText).not.toContain('999');
    expect(badAi.replyText).not.toContain('bronchitis');
  });

  it('covers all conversational intents in English and Hindi plus valid AI phrasing', async () => {
    const ctx = buildRiskContext(AIR, FORECAST, HOUSEHOLD, '2026-11-29T08:00:00Z');
    const mockFail = {
      generateJson: async () => {
        throw new Error('offline');
      },
    };
    const queries = [
      'What should I do now?',
      'Explain my protection plan',
      'Summarize my exposure timeline',
      'Compare two travel options',
      'What is today air quality?',
    ];
    for (const q of queries) {
      const en = await answerVoiceQuery(
        { query: q, riskContext: ctx, lang: 'en' },
        mockFail,
      );
      expect(en.replyText.length).toBeGreaterThan(10);
      const hi = await answerVoiceQuery(
        { query: q, riskContext: ctx, lang: 'hi' },
        mockFail,
      );
      expect(hi.lang).toBe('hi');
    }

    const aiValid = await answerVoiceQuery(
      { query: 'What is today air quality?', riskContext: ctx, lang: 'en' },
      {
        generateJson: async () => ({
          replyText: 'Current CPCB AQI is 295 with PM2.5 at 120 µg/m³.',
          speechText: 'Current CPCB AQI is 295.',
        }),
      },
    );
    expect(aiValid.source).toBe('ai');
  });
});
