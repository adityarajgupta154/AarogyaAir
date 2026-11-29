import { describe, expect, it } from 'vitest';
import { validateAIResponse } from '../../server/validation/aiResponse.js';
import type { RiskContext } from '../../src/types/recommendation.js';

const SAMPLE_RISK_CONTEXT: RiskContext = {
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
  forecast: [
    {
      time: '2026-11-29T11:00:00+05:30',
      pm25: 55,
      pm10: 95,
      aqi: 92,
      aqiCategory: 'satisfactory',
    },
  ],
  household: {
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
  },
  currentTime: '2026-11-29T06:30:00+05:30',
  nextSafeWindow: {
    start: '2026-11-29T11:00:00+05:30',
    end: '2026-11-29T12:00:00+05:30',
    expectedAqi: 92,
  },
  highPollutionWindows: [],
  grapStage: 'stage_1',
  baselineRecommendations: [],
  medicalDisclaimer: 'General guidance only — not medical advice.',
};

const VALID_AI_PAYLOAD = {
  recommendations: [
    {
      actionId: 'choose_covered_commute',
      timeWindow: '7:30 AM – 8:30 AM',
      title: 'Use enclosed school commute',
      action: 'Take a car or metro to school and keep N95 mask ready for short walks.',
      reason: 'Current AQI is 285 with PM2.5 at 182 µg/m³, which increases exposure for children with asthma.',
      impact: 'Helps reduce direct inhalation of roadside particulate matter.',
      confidence: 'high',
      category: 'commute',
      evidenceLinks: ['https://cpcb.nic.in/AQI_Bulletin.html'],
    },
  ],
  medicalDisclaimer: 'General air-quality guidance only — not medical advice.',
};

describe('validateAIResponse', () => {
  it('accepts a valid schema-compliant AI response grounded in RiskContext', () => {
    const result = validateAIResponse(VALID_AI_PAYLOAD, SAMPLE_RISK_CONTEXT);
    expect(result.valid).toBe(true);
    if (result.valid) {
      expect(result.data.recommendations[0]?.actionId).toBe('choose_covered_commute');
    }
  });

  it('rejects unknown action IDs outside the allowlist', () => {
    const bad = {
      ...VALID_AI_PAYLOAD,
      recommendations: [
        { ...VALID_AI_PAYLOAD.recommendations[0]!, actionId: 'go_to_emergency_room' },
      ],
    };
    const result = validateAIResponse(bad, SAMPLE_RISK_CONTEXT);
    expect(result.valid).toBe(false);
  });

  it('rejects unsupported medical diagnosis or absolute safety claims', () => {
    const medicalClaim = {
      ...VALID_AI_PAYLOAD,
      recommendations: [
        {
          ...VALID_AI_PAYLOAD.recommendations[0]!,
          action: 'Take 200mg steroid dosage before leaving home.',
        },
      ],
    };
    expect(validateAIResponse(medicalClaim, SAMPLE_RISK_CONTEXT).valid).toBe(false);

    const absoluteClaim = {
      ...VALID_AI_PAYLOAD,
      recommendations: [
        {
          ...VALID_AI_PAYLOAD.recommendations[0]!,
          impact: 'Eliminates all pollution risk completely.',
        },
      ],
    };
    expect(validateAIResponse(absoluteClaim, SAMPLE_RISK_CONTEXT).valid).toBe(false);
  });

  it('rejects recommendations contradicting RiskContext or fabricating AQI/PM2.5 values', () => {
    const cyclingInPoorAir = {
      ...VALID_AI_PAYLOAD,
      recommendations: [
        {
          ...VALID_AI_PAYLOAD.recommendations[0]!,
          actionId: 'choose_walking_or_cycling',
          category: 'low_emission',
        },
      ],
    };
    expect(validateAIResponse(cyclingInPoorAir, SAMPLE_RISK_CONTEXT).valid).toBe(false);

    const fabricatedNumbers = {
      ...VALID_AI_PAYLOAD,
      recommendations: [
        {
          ...VALID_AI_PAYLOAD.recommendations[0]!,
          reason: 'Current AQI is 499 and PM2.5 is 350 µg/m³.',
        },
      ],
    };
    expect(validateAIResponse(fabricatedNumbers, SAMPLE_RISK_CONTEXT).valid).toBe(false);
  });
});
