import { describe, expect, it } from 'vitest';
import { createApp } from '../../server/index.js';
import { invokeApp } from '../helpers/invokeApp.js';

describe('POST /api/voice/query integration', () => {
  const app = createApp({
    airQualityFetcher: async () => ({
      current: {
        timestamp: '2026-11-29T08:00:00Z',
        pm25: 112,
        pm10: 205,
        aqi: 274,
        aqiCategory: 'poor',
        dominantPollutant: 'pm25',
        source: 'open-meteo',
      },
      forecast: [
        {
          time: '2026-11-29T14:00:00Z',
          pm25: 44,
          pm10: 82,
          aqi: 88,
          aqiCategory: 'satisfactory',
        },
      ],
    }),
  });

  it('validates input and returns grounded Hindi/English spoken answer', async () => {
    const bad = await invokeApp(app, 'POST', '/api/voice/query', {
      body: { query: '', latitude: 28.59, longitude: 77.05 },
    });
    expect(bad.status).toBe(400);

    const res = await invokeApp(app, 'POST', '/api/voice/query', {
      body: {
        query: 'What is today air quality?',
        latitude: 28.59,
        longitude: 77.05,
        locationLabel: 'Dwarka, New Delhi',
        lang: 'en',
      },
    });
    expect(res.status).toBe(200);
    expect(res.body.replyText as string).toContain('274');
    expect(res.body.source).toBe('deterministic');
    expect((res.body.dataSummary as { aqi: number }).aqi).toBe(274);
  });
});
