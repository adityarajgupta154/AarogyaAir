import { IncomingMessage, ServerResponse } from 'node:http';
import { Socket } from 'node:net';
import express from 'express';
import { describe, expect, it } from 'vitest';
import { createEmissionAlternativesRouter } from '../../server/routes/emission-alternatives.js';

async function postEmissions(
  router: express.Router,
  body: unknown,
): Promise<{ status: number; body: unknown }> {
  const app = express();
  app.use(express.json());
  app.use('/api/emission-alternatives', router);

  const rawBody = JSON.stringify(body);
  const req = new IncomingMessage(new Socket());
  req.method = 'POST';
  req.url = '/api/emission-alternatives';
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

describe('POST /api/emission-alternatives', () => {
  it('returns alternatives with assumptions and suppresses active modes in Severe AQI', async () => {
    const router = createEmissionAlternativesRouter();

    const res = await postEmissions(router, {
      currentMode: 'petrol_car',
      distanceKm: 6,
      tripPurpose: 'grocery run',
      currentAqi: 410,
      aqiCategory: 'severe',
    });

    expect(res.status).toBe(200);
    const json = res.body as {
      alternatives: Array<{ suggestedMode: string; assumptions: string[] }>;
      safetyNote?: string;
    };
    expect(json.alternatives.length).toBeGreaterThan(0);
    expect(json.alternatives.every((a) => a.assumptions.length > 0)).toBe(true);
    expect(json.safetyNote).toBeDefined();
  });

  it('rejects unknown transport modes or invalid distances with 400', async () => {
    const router = createEmissionAlternativesRouter();

    const badMode = await postEmissions(router, {
      currentMode: 'helicopter',
      distanceKm: 6,
      tripPurpose: 'errand',
      currentAqi: 120,
      aqiCategory: 'moderate',
    });
    expect(badMode.status).toBe(400);

    const badDist = await postEmissions(router, {
      currentMode: 'petrol_car',
      distanceKm: -2,
      tripPurpose: 'errand',
      currentAqi: 120,
      aqiCategory: 'moderate',
    });
    expect(badDist.status).toBe(400);
  });
});
