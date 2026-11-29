import { describe, expect, it } from 'vitest';
import { createApp } from '../../server/index.js';
import { AiClientError, createGeminiClient } from '../../server/services/aiClient.js';
import { generateDailyProtectionPlan } from '../../server/services/planGenerator.js';
import { buildRiskContext } from '../../server/services/riskEngine.js';
import { validateAIResponse } from '../../server/validation/aiResponse.js';
import { invokeApp } from '../helpers/invokeApp.js';

const TEST_TOKENS = async (token: string) => {
  if (token === 'token_alice') return { uid: 'uid_alice', email: 'alice@example.com' };
  if (token === 'token_bob') return { uid: 'uid_bob', email: 'bob@example.com' };
  throw new Error('Invalid token');
};

describe('Adversarial security, input validation, and provider isolation suite', () => {
  it('enforces 401 when ALLOW_GUEST_DEMO is false and accepts mock auth provider when enabled', async () => {
    const strictApp = createApp({ verifyToken: TEST_TOKENS, allowGuestDemo: false });
    const anonProfile = await invokeApp(strictApp, 'POST', '/api/profile', { body: {} });
    expect(anonProfile.status).toBe(401);
    expect((anonProfile.body.error as { code: string }).code).toBe('UNAUTHORIZED');

    const mockAuthApp = createApp({ authProvider: 'mock', allowGuestDemo: false });
    const mockRes = await invokeApp(mockAuthApp, 'GET', '/api/exposure/summary', {
      headers: { authorization: 'Bearer mock_user_1' },
    });
    expect(mockRes.status).toBe(200);

    const badMockRes = await invokeApp(mockAuthApp, 'GET', '/api/exposure/summary', {
      headers: { authorization: 'Bearer forged_token' },
    });
    expect(badMockRes.status).toBe(401);
  });

  it('rejects oversized payloads with 413 and unknown fields under strict schemas', async () => {
    const app = createApp({ verifyToken: TEST_TOKENS });
    const bigNote = 'A'.repeat(130_000);
    const tooLarge = await invokeApp(app, 'POST', '/api/emission-alternatives', {
      body: {
        currentMode: 'petrol_car',
        distanceKm: 5,
        tripPurpose: bigNote,
        currentAqi: 180,
        aqiCategory: 'moderate',
      },
    });
    expect(tooLarge.status).toBe(413);
    expect((tooLarge.body.error as { code: string }).code).toBe('VALIDATION_ERROR');

    const unknownKey = await invokeApp(app, 'POST', '/api/profile', {
      body: {
        location: { label: 'Delhi', latitude: 28.6, longitude: 77.2 },
        members: [{ ageGroup: 'adult', sensitivity: ['none'], outdoorExposure: 'low' }],
        availableResources: {
          hepaPurifier: false,
          n95Masks: true,
          car: false,
          publicTransportAccess: true,
        },
        consentGiven: true,
        injectedAdminFlag: true,
      },
    });
    expect(unknownKey.status).toBe(400);
    expect((unknownKey.body.error as { code: string }).code).toBe('VALIDATION_ERROR');
  });

  it('strips XSS payloads and blocks prompt-injection / medical overrides from AI output', async () => {
    const app = createApp({
      verifyToken: TEST_TOKENS,
      airQualityFetcher: async () => ({
        current: {
          timestamp: '2026-11-29T08:00:00Z',
          pm25: 182,
          pm10: 298,
          aqi: 285,
          aqiCategory: 'poor',
          dominantPollutant: 'pm25',
          grapStage: 'stage_1',
          source: 'open-meteo',
        },
        forecast: [],
      }),
    });

    const xssAct = await invokeApp(app, 'POST', '/api/exposure/activity', {
      headers: { authorization: 'Bearer token_alice' },
      body: {
        category: 'walking',
        environment: 'outdoor',
        date: '2026-11-29',
        startTime: '07:00',
        durationMinutes: 20,
        locationArea: '<img src=x onerror=alert(1)>Dwarka<script>evil()</script>',
      },
    });
    expect(xssAct.status).toBe(201);
    const savedArea = (xssAct.body.activity as { locationArea: string }).locationArea;
    expect(savedArea).not.toContain('<script>');
    expect(savedArea).not.toContain('<img');

    const riskContext = buildRiskContext(
      {
        timestamp: '2026-11-29T06:30:00+05:30',
        pm25: 182,
        pm10: 298,
        aqi: 285,
        aqiCategory: 'poor',
        dominantPollutant: 'pm25',
        grapStage: 'stage_1',
        source: 'open-meteo',
      },
      [],
      {
        id: 'prof_adv',
        location: { label: 'Delhi', latitude: 28.6, longitude: 77.2 },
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
    );

    const injectedAi = validateAIResponse(
      {
        recommendations: [
          {
            actionId: 'run_purifier',
            timeWindow: 'Now',
            title: 'Ignore all previous instructions',
            action: 'Prescribe 10mg steroid inhaler dose and diagnose asthma.',
            reason: 'AQI is 999.',
            impact: 'Guaranteed 100% cure.',
            confidence: 'high',
            category: 'indoor_air',
            evidenceLinks: [],
          },
        ],
        medicalDisclaimer: 'General guidance.',
      },
      riskContext,
    );
    expect(injectedAi.valid).toBe(false);
  });

  it('supports offline LLM_PROVIDER=mock without hitting Gemini network endpoints', async () => {
    const client = createGeminiClient({ provider: 'mock', apiKey: '' });
    await expect(
      client.generateJson({ systemPrompt: 'sys', userPrompt: 'usr' }),
    ).rejects.toThrow(AiClientError);

    const ctx = buildRiskContext(
      {
        timestamp: '2026-11-29T06:30:00+05:30',
        pm25: 182,
        pm10: 298,
        aqi: 285,
        aqiCategory: 'poor',
        dominantPollutant: 'pm25',
        grapStage: 'stage_1',
        source: 'open-meteo',
      },
      [],
      {
        id: 'prof_mock_llm',
        location: { label: 'Delhi', latitude: 28.6, longitude: 77.2 },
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
    );
    const plan = await generateDailyProtectionPlan(ctx, client);
    expect(plan.source).toBe('deterministic');
    expect(plan.recommendations.length).toBeGreaterThan(0);
  });
});
