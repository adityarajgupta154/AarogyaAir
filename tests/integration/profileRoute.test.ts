import { IncomingMessage, ServerResponse } from 'node:http';
import { Socket } from 'node:net';
import { describe, expect, it } from 'vitest';
import { createApp } from '../../server/index.js';

async function invoke(
  app: ReturnType<typeof createApp>,
  method: 'GET' | 'POST' | 'DELETE',
  url: string,
  body?: unknown,
): Promise<{ status: number; body: Record<string, unknown> }> {
  const req = new IncomingMessage(new Socket());
  req.method = method;
  req.url = url;
  req.headers = { host: 'localhost' };

  if (body !== undefined) {
    const raw = JSON.stringify(body);
    req.headers['content-type'] = 'application/json';
    req.headers['content-length'] = String(Buffer.byteLength(raw));
    req.push(raw);
  }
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
        resolve({
          status: res.statusCode,
          body: (raw ? JSON.parse(raw) : {}) as Record<string, unknown>,
        });
      } catch (err) {
        reject(err);
      }
      return result;
    }) as typeof res.end;

    app(req, res);
  });
}

const VALID_PAYLOAD = {
  location: { label: 'Dwarka, Delhi', latitude: 28.59, longitude: 77.05 },
  members: [
    {
      ageGroup: 'child',
      sensitivity: ['asthma'],
      outdoorExposure: 'medium',
    },
  ],
  schoolOrWorkTime: '08:00',
  availableResources: {
    hepaPurifier: true,
    n95Masks: true,
    car: false,
    publicTransportAccess: true,
  },
  preferredLanguage: 'en',
  consentGiven: true,
};

describe('/api/profile and /api/health integration', () => {
  it('supports create, retrieve, and delete lifecycle for a consenting household', async () => {
    const app = createApp();

    const created = await invoke(app, 'POST', '/api/profile', VALID_PAYLOAD);
    expect(created.status).toBe(201);
    const profile = created.body.profile as { id: string; location: { label: string } };
    expect(profile.id).toBeTruthy();
    expect(profile.location.label).toBe('Dwarka, Delhi');

    const fetched = await invoke(app, 'GET', `/api/profile/${profile.id}`);
    expect(fetched.status).toBe(200);
    expect((fetched.body.profile as { id: string }).id).toBe(profile.id);

    const deleted = await invoke(app, 'DELETE', `/api/profile/${profile.id}`);
    expect(deleted.status).toBe(200);
    expect(deleted.body.deleted).toBe(true);

    const afterDelete = await invoke(app, 'GET', `/api/profile/${profile.id}`);
    expect(afterDelete.status).toBe(404);
  });

  it('rejects missing consent and invalid member or schedule validation inputs', async () => {
    const app = createApp();

    const noConsent = await invoke(app, 'POST', '/api/profile', {
      ...VALID_PAYLOAD,
      consentGiven: false,
    });
    expect(noConsent.status).toBe(400);
    expect((noConsent.body.error as { code: string }).code).toBe('CONSENT_REQUIRED');

    const badSensitivityCombo = await invoke(app, 'POST', '/api/profile', {
      ...VALID_PAYLOAD,
      members: [
        {
          ageGroup: 'adult',
          sensitivity: ['none', 'asthma'],
          outdoorExposure: 'low',
        },
      ],
    });
    expect(badSensitivityCombo.status).toBe(400);
    expect((badSensitivityCombo.body.error as { code: string }).code).toBe(
      'VALIDATION_ERROR',
    );

    const badTime = await invoke(app, 'POST', '/api/profile', {
      ...VALID_PAYLOAD,
      schoolOrWorkTime: '25:99',
    });
    expect(badTime.status).toBe(400);
  });

  it('exposes /api/health without requiring rate-limited credentials', async () => {
    const app = createApp();
    const health = await invoke(app, 'GET', '/api/health');
    expect(health.status).toBe(200);
    expect(health.body.status).toBe('ok');
    expect((health.body.services as Record<string, string>).openMeteo).toBe('up');
  });
});
