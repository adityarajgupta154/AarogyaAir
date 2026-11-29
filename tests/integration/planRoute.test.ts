import { IncomingMessage, ServerResponse } from 'node:http';
import { Socket } from 'node:net';
import express from 'express';
import { describe, expect, it, vi } from 'vitest';
import { createPlanRouter } from '../../server/routes/plan.js';
import type { NormalizedAirQualityData } from '../../server/services/openMeteo.js';
import type { HouseholdProfile } from '../../src/types/household.js';

const PROFILE: HouseholdProfile = {
  id: 'prof_123',
  location: { label: 'Dwarka, Delhi', latitude: 28.59, longitude: 77.05 },
  members: [
    { id: 'm1', ageGroup: 'child', sensitivity: ['asthma'], outdoorExposure: 'medium' },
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
};

const AIR_DATA: NormalizedAirQualityData = {
  current: {
    timestamp: '2026-11-29T06:30:00+05:30',
    pm25: 182,
    pm10: 298,
    aqi: 285,
    aqiCategory: 'poor',
    dominantPollutant: 'pm25',
    grapStage: 'stage_1',
    source: 'open-meteo',
  },
  forecast: [],
};

async function postPlan(
  router: express.Router,
  body: unknown,
): Promise<{ status: number; body: unknown }> {
  const app = express();
  app.use(express.json());
  app.use('/api/plan', router);

  const rawBody = JSON.stringify(body);
  const req = new IncomingMessage(new Socket());
  req.method = 'POST';
  req.url = '/api/plan';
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
      const text = Buffer.concat(chunks).toString('utf8');
      try {
        resolve({ status: res.statusCode, body: text ? JSON.parse(text) : null });
      } catch (err) {
        reject(err);
      }
      return result;
    }) as typeof res.end;

    app(req, res);
  });
}

describe('POST /api/plan', () => {
  it('rejects invalid payloads with 400 and unknown profiles with 404', async () => {
    const router = createPlanRouter({
      getProfile: () => undefined,
      fetchAirQuality: vi.fn().mockResolvedValue(AIR_DATA),
    });

    const invalid = await postPlan(router, {
      profileId: 'bad',
      latitude: 200,
      longitude: 77,
    });
    expect(invalid.status).toBe(400);

    const missing = await postPlan(router, {
      profileId: 'prof_unknown',
      latitude: 28.59,
      longitude: 77.05,
    });
    expect(missing.status).toBe(404);
  });

  it('returns deterministic fallback plan without leaking API keys when GenAI fails', async () => {
    process.env.GENAI_API_KEY = 'AIza_SUPER_SECRET_KEY';
    const router = createPlanRouter({
      getProfile: (id) => (id === PROFILE.id ? PROFILE : undefined),
      fetchAirQuality: vi.fn().mockResolvedValue(AIR_DATA),
      aiClient: {
        generateJson: vi
          .fn()
          .mockRejectedValue(new Error('AIza_SUPER_SECRET_KEY rejected')),
      },
    });

    const res = await postPlan(router, {
      profileId: PROFILE.id,
      latitude: 28.59,
      longitude: 77.05,
    });

    expect(res.status).toBe(200);
    const serialized = JSON.stringify(res.body);
    expect(serialized).not.toContain('AIza_SUPER_SECRET_KEY');
    const json = res.body as { plan: { source: string; recommendations: unknown[] } };
    expect(json.plan.source).toBe('deterministic');
    expect(json.plan.recommendations.length).toBeGreaterThan(0);
    delete process.env.GENAI_API_KEY;
  });
});
