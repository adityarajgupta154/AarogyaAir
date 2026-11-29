import { describe, expect, it, vi } from 'vitest';
import {
  fetchOpenMeteoAirQuality,
  UpstreamAirQualityError,
} from '../../server/services/openMeteo.js';

const MOCK_OPENMETEO_PAYLOAD = {
  current: {
    time: '2026-11-29T06:00',
    pm2_5: 182.4,
    pm10: 298.1,
    nitrogen_dioxide: 45.2,
    ozone: null,
    carbon_monoxide: 1200,
    dust: 55.0,
    european_aqi: 95,
    us_aqi: 234,
  },
  hourly: {
    time: ['2026-11-29T06:00', '2026-11-29T07:00'],
    pm2_5: [182.4, 42.0],
    pm10: [298.1, null],
    nitrogen_dioxide: [45.2, 30.0],
    ozone: [12.0, 20.0],
    carbon_monoxide: [1200, 900],
    dust: [55.0, 20.0],
    european_aqi: [95, 45],
    us_aqi: [234, 117],
  },
};

describe('openMeteo adapter', () => {
  it('normalizes current + hourly pollutants, retains US/EU AQI, and handles null fields safely', async () => {
    const fetchMock = vi
      .fn<typeof fetch>()
      .mockResolvedValue(
        new Response(JSON.stringify(MOCK_OPENMETEO_PAYLOAD), { status: 200 }),
      );

    const result = await fetchOpenMeteoAirQuality(28.59, 77.05, {
      fetchImpl: fetchMock,
      retries: 0,
    });

    expect(result.current.source).toBe('open-meteo');
    expect(result.current.o3).toBeUndefined();
    expect(result.current.usAqi).toBe(234);
    expect(result.current.europeanAqi).toBe(95);
    expect(result.current.aqiCategory).toBe('very_poor');
    expect(result.forecast).toHaveLength(2);
    expect(result.forecast[1]?.pm10).toBe(0);
    expect(result.forecast[1]?.aqiCategory).toBe('satisfactory');
  });

  it('retries once on transient failure and succeeds', async () => {
    const fetchMock = vi
      .fn<typeof fetch>()
      .mockRejectedValueOnce(new Error('ETIMEDOUT'))
      .mockResolvedValueOnce(
        new Response(JSON.stringify(MOCK_OPENMETEO_PAYLOAD), { status: 200 }),
      );

    const result = await fetchOpenMeteoAirQuality(28.59, 77.05, {
      fetchImpl: fetchMock,
      retries: 1,
    });

    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(result.current.pm25).toBe(182.4);
  });

  it('throws safe UpstreamAirQualityError when upstream fails after retries', async () => {
    const fetchMock = vi
      .fn<typeof fetch>()
      .mockResolvedValue(new Response('secret internal stack', { status: 503 }));

    await expect(
      fetchOpenMeteoAirQuality(28.59, 77.05, {
        fetchImpl: fetchMock,
        retries: 1,
      }),
    ).rejects.toThrow(UpstreamAirQualityError);
  });
});
