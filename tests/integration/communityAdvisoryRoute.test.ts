import { IncomingMessage, ServerResponse } from 'node:http';
import { Socket } from 'node:net';
import express from 'express';
import { describe, expect, it, vi } from 'vitest';
import { createCommunityAdvisoryRouter } from '../../server/routes/community-advisory.js';
import type { NormalizedAirQualityData } from '../../server/services/openMeteo.js';

const MOCK_AIR: NormalizedAirQualityData = {
  current: {
    timestamp: '2026-11-29T07:00:00+05:30',
    pm25: 255,
    pm10: 380,
    aqi: 405,
    aqiCategory: 'severe',
    dominantPollutant: 'pm25',
    grapStage: 'stage_3',
    source: 'open-meteo',
  },
  forecast: [],
};

async function postAdvisory(
  router: express.Router,
  body: unknown,
): Promise<{ status: number; body: unknown }> {
  const app = express();
  app.use(express.json());
  app.use('/api/community-advisory', router);

  const rawBody = JSON.stringify(body);
  const req = new IncomingMessage(new Socket());
  req.method = 'POST';
  req.url = '/api/community-advisory';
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

describe('POST /api/community-advisory', () => {
  it('returns privacy-safe community advisory with characterCount and disclaimer', async () => {
    const router = createCommunityAdvisoryRouter({
      fetchAirQuality: vi.fn().mockResolvedValue(MOCK_AIR),
    });

    const res = await postAdvisory(router, {
      communityName: 'Green Valley RWA',
      latitude: 28.57,
      longitude: 77.35,
      locationLabel: 'Sector 50, Noida',
      audience: 'elderly',
      customNote: 'Morning yoga moved to community hall.',
    });

    expect(res.status).toBe(200);
    const json = res.body as {
      advisory: {
        advisoryText: string;
        characterCount: number;
        medicalDisclaimer: string;
        aqiCategory: string;
      };
    };
    expect(json.advisory.aqiCategory).toBe('severe');
    expect(json.advisory.characterCount).toBe(json.advisory.advisoryText.length);
    expect(json.advisory.medicalDisclaimer).toMatch(/not medical advice/i);
  });

  it('rejects invalid payloads with 400', async () => {
    const router = createCommunityAdvisoryRouter();
    const res = await postAdvisory(router, {
      communityName: '',
      latitude: 28.57,
      longitude: 77.35,
      audience: 'aliens',
    });
    expect(res.status).toBe(400);
  });
});
