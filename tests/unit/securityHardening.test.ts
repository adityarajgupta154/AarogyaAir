import { IncomingMessage, ServerResponse } from 'node:http';
import { Socket } from 'node:net';
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { createApp } from '../../server/index.js';
import { createRateLimiter } from '../../server/middleware/rateLimiter.js';
import { redactSecrets, validateEnv } from '../../server/validation/env.js';

async function invokeApp(
  app: ReturnType<typeof createApp>,
  options: {
    method: 'GET' | 'POST' | 'OPTIONS';
    url: string;
    body?: string;
    headers?: Record<string, string>;
    ip?: string;
  },
): Promise<{
  status: number;
  headers: Record<string, string | string[] | undefined>;
  body: unknown;
}> {
  const socket = new Socket();
  if (options.ip) {
    Object.defineProperty(socket, 'remoteAddress', { value: options.ip });
  }
  const req = new IncomingMessage(socket);
  req.method = options.method;
  req.url = options.url;
  req.headers = {
    host: 'localhost',
    ...(options.headers ?? {}),
  };

  if (options.body !== undefined) {
    req.headers['content-type'] ??= 'application/json';
    req.headers['content-length'] = String(Buffer.byteLength(options.body));
    req.push(options.body);
  }
  req.push(null);

  const res = new ServerResponse(req);
  const chunks: Buffer[] = [];
  const origWrite = res.write.bind(res);
  const origEnd = res.end.bind(res);

  return new Promise((resolve) => {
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
      let parsed: unknown = raw;
      try {
        parsed = raw ? JSON.parse(raw) : null;
      } catch {
        parsed = raw;
      }
      resolve({
        status: res.statusCode,
        headers: res.getHeaders() as Record<string, string | string[] | undefined>,
        body: parsed,
      });
      return result;
    }) as typeof res.end;

    app(req, res);
  });
}

describe('Task 11 security, performance, and error hardening', () => {
  it('validates environment variables and redacts secrets from strings', () => {
    const env = validateEnv({
      PORT: '4000',
      GENAI_API_KEY: 'AIzaTestSecret999',
      RATE_LIMIT_WINDOW_MS: '60000',
      RATE_LIMIT_MAX_REQUESTS: '25',
    });
    expect(env.PORT).toBe(4000);
    expect(env.RATE_LIMIT_MAX_REQUESTS).toBe(25);
    expect(() => validateEnv({ PORT: '99999' })).toThrow();

    const scrubbed = redactSecrets('Failed with key AIzaTestSecret999', env);
    expect(scrubbed).not.toContain('AIzaTestSecret999');
    expect(scrubbed).toContain('[REDACTED]');
  });

  it('sets security headers, restricts CORS origins, and blocks malformed JSON safely', async () => {
    const app = createApp({ allowedOrigins: ['http://localhost:5173'] });

    const allowedRes = await invokeApp(app, {
      method: 'GET',
      url: '/api/health',
      headers: { origin: 'http://localhost:5173' },
    });
    expect(allowedRes.status).toBe(200);
    expect(allowedRes.headers['x-content-type-options']).toBe('nosniff');
    expect(allowedRes.headers['x-frame-options']).toBe('DENY');
    expect(allowedRes.headers['x-powered-by']).toBeUndefined();
    expect(allowedRes.headers['access-control-allow-origin']).toBe(
      'http://localhost:5173',
    );

    const untrustedRes = await invokeApp(app, {
      method: 'GET',
      url: '/api/health',
      headers: { origin: 'https://evil.example' },
    });
    expect(untrustedRes.headers['access-control-allow-origin']).toBeUndefined();

    const badJson = await invokeApp(app, {
      method: 'POST',
      url: '/api/emission-alternatives',
      body: '{not-valid-json',
    });
    expect(badJson.status).toBe(400);
    expect((badJson.body as { error: { code: string } }).error.code).toBe(
      'VALIDATION_ERROR',
    );
  });

  it('sanitizes HTML tags/control chars from request body and enforces rate limiting', async () => {
    const limiter = createRateLimiter({ windowMs: 60_000, max: 2 });
    const app = createApp({ dataLimiter: limiter });

    const first = await invokeApp(app, {
      method: 'POST',
      url: '/api/emission-alternatives',
      ip: '10.0.0.1',
      body: JSON.stringify({
        currentMode: 'petrol_car',
        distanceKm: 5,
        tripPurpose: '<script>alert(1)</script>groceries',
        currentAqi: 120,
        aqiCategory: 'moderate',
      }),
    });
    expect(first.status).toBe(200);

    const second = await invokeApp(app, {
      method: 'POST',
      url: '/api/emission-alternatives',
      ip: '10.0.0.1',
      body: JSON.stringify({
        currentMode: 'petrol_car',
        distanceKm: 5,
        tripPurpose: 'errand',
        currentAqi: 120,
        aqiCategory: 'moderate',
      }),
    });
    expect(second.status).toBe(200);

    const blocked = await invokeApp(app, {
      method: 'POST',
      url: '/api/emission-alternatives',
      ip: '10.0.0.1',
      body: JSON.stringify({
        currentMode: 'petrol_car',
        distanceKm: 5,
        tripPurpose: 'errand',
        currentAqi: 120,
        aqiCategory: 'moderate',
      }),
    });
    expect(blocked.status).toBe(429);
    expect((blocked.body as { error: { code: string } }).error.code).toBe('RATE_LIMITED');
    expect(blocked.headers['retry-after']).toBeDefined();
  });

  it('falls back to stale cache on upstream timeout/error and exposes zero secrets in src/', async () => {
    const fetcher = vi
      .fn()
      .mockResolvedValueOnce({
        current: {
          timestamp: '2026-11-29T06:00',
          pm25: 120,
          pm10: 210,
          aqi: 300,
          aqiCategory: 'poor' as const,
          dominantPollutant: 'pm25' as const,
          source: 'open-meteo' as const,
        },
        forecast: [],
      })
      .mockRejectedValueOnce(new Error('timeout'));

    const app = createApp({ airQualityFetcher: fetcher, cacheTtlMs: 1 });
    const first = await invokeApp(app, {
      method: 'GET',
      url: '/api/air-quality?lat=28.59&lon=77.05',
    });
    expect(first.status).toBe(200);

    await new Promise((r) => setTimeout(r, 5));
    const fallback = await invokeApp(app, {
      method: 'GET',
      url: '/api/air-quality?lat=28.59&lon=77.05',
    });
    expect(fallback.status).toBe(200);
    const json = fallback.body as { isStale?: boolean; cachedAt: string };
    expect(json.isStale).toBe(true);
    expect(json.cachedAt).toBeTruthy();

    // Ensure frontend source never references GENAI_API_KEY
    const srcFiles: string[] = [];
    const walk = (dir: string) => {
      for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        const full = path.join(dir, entry.name);
        if (entry.isDirectory()) walk(full);
        else if (entry.name.endsWith('.ts') || entry.name.endsWith('.tsx')) {
          srcFiles.push(full);
        }
      }
    };
    walk(path.resolve(process.cwd(), 'src'));
    for (const file of srcFiles) {
      const content = fs.readFileSync(file, 'utf8');
      expect(content).not.toContain('GENAI_API_KEY');
    }
  });
});
