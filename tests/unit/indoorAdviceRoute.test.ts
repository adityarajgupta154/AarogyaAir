import { IncomingMessage, ServerResponse } from 'node:http';
import { Socket } from 'node:net';
import express from 'express';
import { describe, expect, it, vi } from 'vitest';
import { createIndoorAdviceRouter } from '../../server/routes/indoor-advice.js';
import type { NormalizedAirQualityData } from '../../server/services/openMeteo.js';

const MOCK_AIR: NormalizedAirQualityData = {
  current: {
    timestamp: '2026-11-29T06:30:00+05:30',
    pm25: 180,
    pm10: 290,
    aqi: 285,
    aqiCategory: 'poor',
    dominantPollutant: 'pm25',
    grapStage: 'stage_1',
    source: 'open-meteo',
  },
  forecast: [
    {
      time: '2099-11-29T11:00:00+05:30',
      pm25: 40,
      pm10: 70,
      aqi: 68,
      aqiCategory: 'satisfactory',
    },
  ],
};

async function postIndoor(
  router: express.Router,
  body: unknown,
): Promise<{ status: number; body: unknown }> {
  const app = express();
  app.use(express.json());
  app.use('/api/indoor-advice', router);

  const rawBody = JSON.stringify(body);
  const req = new IncomingMessage(new Socket());
  req.method = 'POST';
  req.url = '/api/indoor-advice';
  req.headers = {
    host: 'localhost',
    'content-type': 'application/json',
    'content-length': String(Buffer.byteLength(rawBody)),
  };
  req.push(rawBody);
  req.push(null);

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
      const result = (origEnd as (...args: unknown[]) => ServerResponse)(chunk, ...rest);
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

describe('POST /api/indoor-advice', () => {
  it('returns CADR advice and forecast ventilation window for valid input', async () => {
    const router = createIndoorAdviceRouter({
      fetchAirQuality: vi.fn().mockResolvedValue(MOCK_AIR),
    });

    const res = await postIndoor(router, {
      roomLength: 12,
      roomWidth: 10,
      unit: 'feet',
      hasPurifier: true,
      purifierCADR: 100,
      latitude: 28.59,
      longitude: 77.05,
    });

    expect(res.status).toBe(200);
    const json = res.body as {
      advice: {
        recommendedCADR: number;
        purifierStatus: string;
        ventilationWindow?: unknown;
      };
    };
    expect(json.advice.recommendedCADR).toBe(80);
    expect(json.advice.purifierStatus).toBe('adequate');
    expect(json.advice.ventilationWindow).toBeDefined();
  });

  it('rejects invalid room dimensions or missing purifier CADR with 400', async () => {
    const router = createIndoorAdviceRouter();

    const badDimensions = await postIndoor(router, {
      roomLength: 0,
      roomWidth: 10,
      unit: 'feet',
      hasPurifier: false,
      latitude: 28.59,
      longitude: 77.05,
    });
    expect(badDimensions.status).toBe(400);

    const missingCadr = await postIndoor(router, {
      roomLength: 12,
      roomWidth: 10,
      unit: 'feet',
      hasPurifier: true,
      latitude: 28.59,
      longitude: 77.05,
    });
    expect(missingCadr.status).toBe(400);
  });
});
