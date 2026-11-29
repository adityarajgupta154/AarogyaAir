import { IncomingMessage, ServerResponse } from 'node:http';
import { Socket } from 'node:net';
import express from 'express';
import { describe, expect, it, vi } from 'vitest';
import { createAirQualityRouter } from '../../server/routes/airQuality.js';
import { AirQualityCache } from '../../server/services/airQualityCache.js';
import {
  UpstreamAirQualityError,
  type NormalizedAirQualityData,
} from '../../server/services/openMeteo.js';

const SAMPLE_DATA: NormalizedAirQualityData = {
  current: {
    timestamp: '2026-11-29T06:00',
    pm25: 110,
    pm10: 210,
    aqi: 263,
    aqiCategory: 'poor',
    dominantPollutant: 'pm25',
    grapStage: 'stage_1',
    source: 'open-meteo',
  },
  forecast: [],
};

async function requestRouter(
  router: express.Router,
  pathWithQuery: string,
): Promise<{ status: number; body: unknown }> {
  const app = express();
  app.use('/api/air-quality', router);

  const req = new IncomingMessage(new Socket());
  req.method = 'GET';
  req.url = pathWithQuery;
  req.headers = { host: 'localhost' };

  const res = new ServerResponse(req);
  const chunks: Buffer[] = [];
  const origWrite = res.write.bind(res);
  const origEnd = res.end.bind(res);

  return new Promise((resolve, reject) => {
    res.write = ((chunk: unknown, ...rest: unknown[]) => {
      if (chunk !== undefined && chunk !== null) {
        chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(String(chunk)));
      }
      return (origWrite as (...args: unknown[]) => boolean)(chunk, ...rest);
    }) as typeof res.write;

    res.end = ((chunk?: unknown, ...rest: unknown[]) => {
      if (chunk !== undefined && chunk !== null && typeof chunk !== 'function') {
        chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(String(chunk)));
      }
      const result = (origEnd as (...args: unknown[]) => ServerResponse)(
        chunk,
        ...rest,
      );
      const raw = Buffer.concat(chunks).toString('utf8');
      try {
        resolve({ status: res.statusCode, body: raw ? JSON.parse(raw) : null });
      } catch (err) {
        reject(err);
      }
      return result;
    }) as typeof res.end;

    app(req, res);
  });
}

describe('GET /api/air-quality', () => {
  it('validates coordinates and serves cached responses on repeat requests', async () => {
    const cache = new AirQualityCache<NormalizedAirQualityData>();
    const fetcher = vi.fn().mockResolvedValue(SAMPLE_DATA);
    const router = createAirQualityRouter({ cache, fetcher });

    const bad = await requestRouter(router, '/api/air-quality?lat=999&lon=77');
    expect(bad.status).toBe(400);

    const first = await requestRouter(router, '/api/air-quality?lat=28.59&lon=77.05');
    expect(first.status).toBe(200);
    expect((first.body as { current: { aqi: number } }).current.aqi).toBe(263);

    const second = await requestRouter(
      router,
      '/api/air-quality?lat=28.591&lon=77.049',
    );
    expect(second.status).toBe(200);
    expect(fetcher).toHaveBeenCalledTimes(1);
  });

  it('returns 502 with safe error when upstream fails without cache', async () => {
    const cache = new AirQualityCache<NormalizedAirQualityData>();
    const fetcher = vi
      .fn()
      .mockRejectedValue(new UpstreamAirQualityError('internal url leaked'));
    const router = createAirQualityRouter({ cache, fetcher });

    const res = await requestRouter(router, '/api/air-quality?lat=28.59&lon=77.05');
    expect(res.status).toBe(502);
    const body = res.body as { error: string; code: string };
    expect(body.code).toBe('UPSTREAM_ERROR');
    expect(body.error).not.toContain('internal url');
  });
});
