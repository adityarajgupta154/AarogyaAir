import { describe, expect, it } from 'vitest';
import { createApp } from '../../server/index.js';
import { invokeApp } from '../helpers/invokeApp.js';

describe('/api/exposure CRUD, summary, and user isolation', () => {
  const app = createApp({
    verifyToken: async (token) => {
      if (token === 'token_alice')
        return { uid: 'uid_alice', email: 'alice@example.com' };
      if (token === 'token_bob') return { uid: 'uid_bob', email: 'bob@example.com' };
      throw new Error('bad token');
    },
    airQualityFetcher: async () => ({
      current: {
        timestamp: '2026-11-29T08:00:00+05:30',
        pm25: 90,
        pm10: 180,
        aqi: 220,
        aqiCategory: 'poor',
        dominantPollutant: 'pm25',
        source: 'open-meteo',
      },
      forecast: [
        {
          time: '2026-11-29T08:00',
          pm25: 90,
          pm10: 180,
          aqi: 220,
          aqiCategory: 'poor',
        },
        {
          time: '2026-11-29T14:00',
          pm25: 45,
          pm10: 90,
          aqi: 95,
          aqiCategory: 'satisfactory',
        },
      ],
    }),
  });

  it('creates, updates, summarizes, isolates, and deletes activity logs cleanly', async () => {
    const createRes = await invokeApp(app, 'POST', '/api/exposure/activity', {
      headers: { authorization: 'Bearer token_alice' },
      body: {
        category: 'walking',
        environment: 'outdoor',
        date: '2026-11-29',
        startTime: '08:15',
        durationMinutes: 45,
        locationArea: 'Sector 50, Noida',
        latitude: 28.57,
        longitude: 77.35,
        protectionActions: ['n95_mask'],
      },
    });
    expect(createRes.status).toBe(201);
    const created = createRes.body.activity as {
      id: string;
      ownerUid: string;
      aqiAtTime: number;
    };
    expect(created.ownerUid).toBe('uid_alice');
    expect(created.aqiAtTime).toBe(220);

    // Bob cannot view Alice's activities or edit them
    const bobSummary = await invokeApp(
      app,
      'GET',
      '/api/exposure/summary?date=2026-11-29',
      { headers: { authorization: 'Bearer token_bob' } },
    );
    expect(bobSummary.status).toBe(200);
    expect((bobSummary.body.overview as { timeline: unknown[] }).timeline).toHaveLength(
      0,
    );

    const bobPatch = await invokeApp(
      app,
      'PATCH',
      `/api/exposure/activity/${created.id}`,
      {
        headers: { authorization: 'Bearer token_bob' },
        body: { durationMinutes: 10 },
      },
    );
    expect(bobPatch.status).toBe(404);

    // Alice can update and verify summary
    const alicePatch = await invokeApp(
      app,
      'PATCH',
      `/api/exposure/activity/${created.id}`,
      {
        headers: { authorization: 'Bearer token_alice' },
        body: { durationMinutes: 60 },
      },
    );
    expect(alicePatch.status).toBe(200);

    const aliceSummary = await invokeApp(
      app,
      'GET',
      '/api/exposure/summary?date=2026-11-29&lat=28.57&lon=77.35&lang=en',
      { headers: { authorization: 'Bearer token_alice' } },
    );
    expect(aliceSummary.status).toBe(200);
    const overview = aliceSummary.body.overview as {
      outdoorMinutes: number;
      estimatedExposureIndex: number;
      suggestions: string[];
    };
    expect(overview.outdoorMinutes).toBe(60);
    expect(overview.estimatedExposureIndex).toBeGreaterThan(0);

    // Delete works for owner
    const delRes = await invokeApp(
      app,
      'DELETE',
      `/api/exposure/activity/${created.id}`,
      { headers: { authorization: 'Bearer token_alice' } },
    );
    expect(delRes.status).toBe(200);
  });
});
