import { IncomingMessage, ServerResponse } from 'node:http';
import { Socket } from 'node:net';
import { describe, expect, it } from 'vitest';
import { createApp } from '../../server/index.js';

async function invoke(
  app: ReturnType<typeof createApp>,
  method: 'GET' | 'POST' | 'PATCH' | 'DELETE',
  url: string,
  options: { headers?: Record<string, string>; body?: unknown } = {},
): Promise<{ status: number; body: Record<string, unknown> }> {
  const req = new IncomingMessage(new Socket());
  req.method = method;
  req.url = url;
  req.headers = { host: 'localhost', ...(options.headers ?? {}) };

  if (options.body !== undefined) {
    const raw = JSON.stringify(options.body);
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

describe('Firebase auth token verification & per-user backend isolation', () => {
  const app = createApp({
    verifyToken: async (token) => {
      if (token === 'token_user_a')
        return { uid: 'uid_alice', email: 'alice@example.com' };
      if (token === 'token_user_b') return { uid: 'uid_bob', email: 'bob@example.com' };
      throw new Error('Invalid token');
    },
  });

  it('rejects malformed or invalid Bearer tokens with 401', async () => {
    const malformed = await invoke(app, 'POST', '/api/profile', {
      headers: { authorization: 'Basic abc123' },
      body: {},
    });
    expect(malformed.status).toBe(401);

    const badToken = await invoke(app, 'POST', '/api/profile', {
      headers: { authorization: 'Bearer forged_token' },
      body: {},
    });
    expect(badToken.status).toBe(401);
  });

  it('isolates household profiles strictly by ownerUid across users', async () => {
    const createRes = await invoke(app, 'POST', '/api/profile', {
      headers: { authorization: 'Bearer token_user_a' },
      body: {
        location: { label: 'Dwarka, New Delhi', latitude: 28.59, longitude: 77.05 },
        members: [
          { ageGroup: 'child', sensitivity: ['asthma'], outdoorExposure: 'medium' },
        ],
        availableResources: {
          hepaPurifier: true,
          n95Masks: true,
          car: false,
          publicTransportAccess: true,
        },
        preferredLanguage: 'en',
        consentGiven: true,
      },
    });

    expect(createRes.status).toBe(201);
    const created = createRes.body.profile as { id: string; ownerUid: string };
    expect(created.ownerUid).toBe('uid_alice');

    const bobGet = await invoke(app, 'GET', `/api/profile/${created.id}`, {
      headers: { authorization: 'Bearer token_user_b' },
    });
    expect(bobGet.status).toBe(404);

    const bobDel = await invoke(app, 'DELETE', `/api/profile/${created.id}`, {
      headers: { authorization: 'Bearer token_user_b' },
    });
    expect(bobDel.status).toBe(404);

    const aliceGet = await invoke(app, 'GET', `/api/profile/${created.id}`, {
      headers: { authorization: 'Bearer token_user_a' },
    });
    expect(aliceGet.status).toBe(200);
  });
});
