import { describe, expect, it } from 'vitest';
import { createApp } from '../../server/index.js';
import { invokeApp } from '../helpers/invokeApp.js';

describe('/api/alerts preferences, evaluation, read-state & isolation', () => {
  const app = createApp({
    verifyToken: async (token) => {
      if (token === 'token_alice')
        return { uid: 'uid_alice', email: 'alice@example.com' };
      if (token === 'token_bob') return { uid: 'uid_bob', email: 'bob@example.com' };
      throw new Error('Invalid token');
    },
    airQualityFetcher: async () => ({
      current: {
        timestamp: '2026-11-29T08:00:00Z',
        pm25: 110,
        pm10: 210,
        aqi: 265,
        aqiCategory: 'poor',
        dominantPollutant: 'pm25',
        source: 'open-meteo',
      },
      forecast: [
        {
          time: '2026-11-29T10:00:00Z',
          pm25: 140,
          pm10: 260,
          aqi: 325,
          aqiCategory: 'very_poor',
        },
        {
          time: '2026-11-29T15:00:00Z',
          pm25: 45,
          pm10: 90,
          aqi: 85,
          aqiCategory: 'satisfactory',
        },
      ],
    }),
  });

  it('saves preferences, evaluates alerts without duplicates, and isolates users', async () => {
    const savePrefs = await invokeApp(app, 'POST', '/api/alerts/preferences', {
      headers: { authorization: 'Bearer token_alice' },
      body: {
        aqiThreshold: 150,
        morningDigest: true,
        eveningSummary: true,
        forecastAlerts: true,
        quietHoursEnabled: false,
        quietStart: '22:00',
        quietEnd: '06:30',
        language: 'en',
        channels: ['in_app'],
      },
    });
    expect(savePrefs.status).toBe(200);

    const eval1 = await invokeApp(app, 'POST', '/api/alerts/evaluate', {
      headers: { authorization: 'Bearer token_alice' },
      body: { latitude: 28.59, longitude: 77.05, hasSensitiveMembers: true },
    });
    expect(eval1.status).toBe(200);
    expect(eval1.body.newlyCreated as number).toBeGreaterThanOrEqual(3);

    // Consecutive evaluate suppresses duplicates
    const eval2 = await invokeApp(app, 'POST', '/api/alerts/evaluate', {
      headers: { authorization: 'Bearer token_alice' },
      body: { latitude: 28.59, longitude: 77.05, hasSensitiveMembers: true },
    });
    expect(eval2.status).toBe(200);
    expect(eval2.body.newlyCreated).toBe(0);

    const alerts = eval1.body.alerts as Array<{ id: string }>;
    const firstAlert = alerts[0];
    if (!firstAlert) throw new Error('Expected at least one generated alert');
    const firstId = firstAlert.id;

    // Bob cannot mark Alice's alert read (404 prevents resource probing)
    const bobPatch = await invokeApp(app, 'PATCH', `/api/alerts/${firstId}/read`, {
      headers: { authorization: 'Bearer token_bob' },
      body: { read: true },
    });
    expect(bobPatch.status).toBe(404);

    // Alice marks alert read
    const alicePatch = await invokeApp(app, 'PATCH', `/api/alerts/${firstId}/read`, {
      headers: { authorization: 'Bearer token_alice' },
      body: { read: true },
    });
    expect(alicePatch.status).toBe(200);
    expect((alicePatch.body.alert as { read: boolean }).read).toBe(true);
  });
});
