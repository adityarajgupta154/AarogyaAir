import express from 'express';
import { createAuthMiddleware, type TokenVerifier } from './middleware/auth.js';
import { errorHandler, requestLogger } from './middleware/errorHandler.js';
import { createRateLimiter } from './middleware/rateLimiter.js';
import { sanitizeRequest } from './middleware/sanitize.js';
import {
  createCorsMiddleware,
  createRequestTimeout,
  securityHeaders,
} from './middleware/security.js';
import { createAirQualityRouter } from './routes/airQuality.js';
import { createAlertsRouter } from './routes/alerts.js';
import { createCommunityAdvisoryRouter } from './routes/community-advisory.js';
import { createEmissionAlternativesRouter } from './routes/emission-alternatives.js';
import { createExposureRouter } from './routes/exposure.js';
import { createHealthRouter } from './routes/health.js';
import { createIndoorAdviceRouter } from './routes/indoor-advice.js';
import { createInstitutionsRouter } from './routes/institutions.js';
import { createPlanRouter } from './routes/plan.js';
import { createProfileRouter } from './routes/profile.js';
import { createRoutesCompareRouter } from './routes/routesCompare.js';
import { createScenariosRouter } from './routes/scenarios.js';
import { createVoiceRouter } from './routes/voice.js';
import { AirQualityCache, DEFAULT_AQI_TTL_MS } from './services/airQualityCache.js';
import { createCachedAirQualityFetcher } from './services/airQualityService.js';
import type { NormalizedAirQualityData } from './services/openMeteo.js';
import { validateEnv } from './validation/env.js';

export interface CreateAppOptions {
  allowedOrigins?: string[];
  dataLimiter?: express.RequestHandler;
  aiLimiter?: express.RequestHandler;
  airQualityFetcher?: (lat: number, lon: number) => Promise<NormalizedAirQualityData>;
  cacheTtlMs?: number;
  verifyToken?: TokenVerifier;
  authProvider?: 'firebase' | 'mock';
  allowGuestDemo?: boolean;
}

export function createApp(options: CreateAppOptions = {}): express.Express {
  const env = validateEnv();
  const app = express();

  app.disable('x-powered-by');
  app.set('trust proxy', 1);

  const vercelOrigins = [
    process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : '',
    process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
      : '',
  ].filter(Boolean);
  const allowedOrigins = options.allowedOrigins ?? [
    ...env.ALLOWED_ORIGIN.split(','),
    ...vercelOrigins,
  ];
  app.use(requestLogger);
  app.use(createRequestTimeout(15_000));
  app.use(createCorsMiddleware(allowedOrigins));
  app.use(securityHeaders);
  app.use(express.json({ limit: '16kb' }));
  app.use(sanitizeRequest);
  app.use(
    createAuthMiddleware({
      projectId: env.FIREBASE_PROJECT_ID,
      verifyToken: options.verifyToken,
      authProvider: options.authProvider ?? env.AUTH_PROVIDER,
      allowGuestDemo: options.allowGuestDemo ?? env.ALLOW_GUEST_DEMO,
    }),
  );

  const dataLimiter =
    options.dataLimiter ??
    createRateLimiter({
      windowMs: env.RATE_LIMIT_WINDOW_MS,
      max: env.RATE_LIMIT_MAX_REQUESTS,
    });

  const aiLimiter =
    options.aiLimiter ??
    createRateLimiter({
      windowMs: env.RATE_LIMIT_WINDOW_MS,
      max: Math.min(10, env.RATE_LIMIT_MAX_REQUESTS),
    });

  const sharedCache = new AirQualityCache<NormalizedAirQualityData>(
    options.cacheTtlMs ?? DEFAULT_AQI_TTL_MS,
  );
  const cachedAirFetcher = createCachedAirQualityFetcher(
    options.airQualityFetcher,
    sharedCache,
  );

  app.use('/api/health', createHealthRouter());
  app.use(
    '/api/air-quality',
    dataLimiter,
    createAirQualityRouter({
      cache: sharedCache,
      fetcher: options.airQualityFetcher,
    }),
  );
  app.use('/api/profile', dataLimiter, createProfileRouter());
  app.use(
    '/api/plan',
    aiLimiter,
    createPlanRouter({ fetchAirQuality: cachedAirFetcher }),
  );
  app.use(
    '/api/indoor-advice',
    dataLimiter,
    createIndoorAdviceRouter({ fetchAirQuality: cachedAirFetcher }),
  );
  app.use('/api/emission-alternatives', dataLimiter, createEmissionAlternativesRouter());
  app.use(
    '/api/community-advisory',
    aiLimiter,
    createCommunityAdvisoryRouter({ fetchAirQuality: cachedAirFetcher }),
  );
  app.use(
    '/api/exposure',
    dataLimiter,
    createExposureRouter({ fetchAirQuality: cachedAirFetcher }),
  );
  app.use(
    '/api/routes',
    aiLimiter,
    createRoutesCompareRouter({ fetchAirQuality: cachedAirFetcher }),
  );
  app.use(
    '/api/alerts',
    dataLimiter,
    createAlertsRouter({ fetchAirQuality: cachedAirFetcher }),
  );
  app.use('/api/scenarios', dataLimiter, createScenariosRouter());
  app.use(
    '/api/voice',
    aiLimiter,
    createVoiceRouter({ fetchAirQuality: cachedAirFetcher }),
  );
  app.use(
    '/api/institutions',
    dataLimiter,
    createInstitutionsRouter({
      fetchAirQuality: cachedAirQualityOrFallback(cachedAirFetcher),
    }),
  );

  app.use(errorHandler);
  return app;
}

function cachedAirQualityOrFallback(
  fn: (lat: number, lon: number) => Promise<NormalizedAirQualityData>,
) {
  return fn;
}

const isMainModule =
  typeof process !== 'undefined' &&
  process.argv[1] &&
  import.meta.url.endsWith(process.argv[1].replace(/\\/g, '/'));

if (isMainModule) {
  const env = validateEnv();
  if (!env.GENAI_API_KEY || env.LLM_PROVIDER === 'mock') {
    console.warn(
      '[startup] Running with deterministic safety engine (LLM deterministic/mock mode).',
    );
  }
  const app = createApp();
  app.listen(env.PORT, () => {
    console.log(`AarogyaAir API listening on http://localhost:${env.PORT}`);
  });
}
