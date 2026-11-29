import { describe, expect, it } from 'vitest';
import { compareSmartRoutes } from '../../server/services/routePlanner.js';
import type { RoutingProvider } from '../../server/services/routeAdapter.js';

const origin = { label: 'Dwarka', latitude: 28.58, longitude: 77.06 };
const destination = { label: 'Connaught Place', latitude: 28.63, longitude: 77.22 };

describe('routePlanner & adapter comparison', () => {
  it('ranks lower vs higher estimated route exposure and gates active modes at high AQI', async () => {
    const provider: RoutingProvider = {
      getRoutes: async () => [
        {
          id: 'r1',
          label: 'Route A',
          distanceKm: 16,
          durationMinutes: 45,
          coordinates: [
            [origin.longitude, origin.latitude],
            [destination.longitude, destination.latitude],
          ],
          providerSource: 'osrm',
        },
        {
          id: 'r2',
          label: 'Route B',
          distanceKm: 19,
          durationMinutes: 60,
          coordinates: [
            [origin.longitude, origin.latitude],
            [destination.longitude, destination.latitude],
          ],
          providerSource: 'osrm',
        },
      ],
    };

    const result = await compareSmartRoutes(
      { origin, destination, travelMode: 'cycling' },
      {
        routingProvider: provider,
        fetchAirQuality: async () => ({
          current: {
            timestamp: '2026-11-29T08:00:00Z',
            pm25: 120,
            pm10: 210,
            aqi: 285,
            aqiCategory: 'poor',
            dominantPollutant: 'pm25',
            source: 'open-meteo',
          },
          forecast: [],
        }),
      },
    );

    expect(result.routes[0]?.exposureComparisonLabel).toBe('Lower estimate');
    expect(result.routes[1]?.exposureComparisonLabel).toBe('Higher estimate');
    expect(result.safetyWarning).toContain('Poor+');
    expect(result.limitations[0]).toContain(
      'street-level traffic hotspots are not measured',
    );
  });

  it('handles missing AQ data cleanly without fabricating zero values', async () => {
    const provider: RoutingProvider = {
      getRoutes: async () => [
        {
          id: 'r1',
          label: 'Route A',
          distanceKm: 12,
          durationMinutes: 30,
          coordinates: [
            [origin.longitude, origin.latitude],
            [destination.longitude, destination.latitude],
          ],
          providerSource: 'geometric_fallback',
        },
      ],
    };

    const result = await compareSmartRoutes(
      { origin, destination, travelMode: 'driving' },
      {
        routingProvider: provider,
        fetchAirQuality: async () => {
          throw new Error('Upstream down');
        },
      },
    );

    expect(result.routes[0]?.pollutionCoverage).toBe('unavailable');
    expect(result.routes[0]?.regionalAqi).toBeNull();
    expect(result.routes[0]?.estimatedExposureScore).toBeNull();
    expect(result.routes[0]?.exposureComparisonLabel).toBe('Unavailable');
  });
});
