import { describe, expect, it } from 'vitest';
import { createApp } from '../../server/index.js';
import { invokeApp } from '../helpers/invokeApp.js';

describe('POST /api/routes/compare integration', () => {
  const app = createApp({
    airQualityFetcher: async () => ({
      current: {
        timestamp: '2026-11-29T08:00:00Z',
        pm25: 90,
        pm10: 175,
        aqi: 215,
        aqiCategory: 'poor',
        dominantPollutant: 'pm25',
        source: 'open-meteo',
      },
      forecast: [],
    }),
  });

  it('rejects invalid route coordinates with 400 and compares valid routes safely', async () => {
    const bad = await invokeApp(app, 'POST', '/api/routes/compare', {
      body: { origin: { label: 'A', latitude: 200, longitude: 77 } },
    });
    expect(bad.status).toBe(400);

    const res = await invokeApp(app, 'POST', '/api/routes/compare', {
      body: {
        origin: { label: 'Dwarka', latitude: 28.58, longitude: 77.06 },
        destination: { label: 'Connaught Place', latitude: 28.63, longitude: 77.22 },
        travelMode: 'public_transport',
        lang: 'en',
      },
    });
    expect(res.status).toBe(200);
    const routes = res.body.routes as Array<{
      distanceKm: number;
      durationMinutes: number;
    }>;
    const firstRoute = routes[0];
    if (!firstRoute) throw new Error('Expected at least one route alternative');
    expect(firstRoute.distanceKm).toBeGreaterThan(0);
    expect(firstRoute.durationMinutes).toBeGreaterThan(0);
  });
});
