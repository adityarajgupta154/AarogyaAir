import { Router } from 'express';
import { z } from 'zod';
import type { AirQualityResponse } from '../../src/types/index.js';
import { sendApiError } from '../middleware/errorHandler.js';
import { AirQualityCache } from '../services/airQualityCache.js';
import { createCachedAirQualityFetcher } from '../services/airQualityService.js';
import {
  fetchOpenMeteoAirQuality,
  type NormalizedAirQualityData,
} from '../services/openMeteo.js';

const AirQualityQuerySchema = z.object({
  lat: z.coerce.number().finite().min(-90).max(90),
  lon: z.coerce.number().finite().min(-180).max(180),
});

export interface AirQualityRouterDeps {
  cache?: AirQualityCache<NormalizedAirQualityData>;
  fetcher?: typeof fetchOpenMeteoAirQuality;
}

export function createAirQualityRouter(deps: AirQualityRouterDeps = {}): Router {
  const router = Router();
  const cache = deps.cache ?? new AirQualityCache<NormalizedAirQualityData>();
  const cachedFetcher = createCachedAirQualityFetcher(
    deps.fetcher ?? fetchOpenMeteoAirQuality,
    cache,
  );

  router.get('/', async (req, res) => {
    const parsed = AirQualityQuerySchema.safeParse(req.query);
    if (!parsed.success) {
      sendApiError(
        res,
        400,
        'VALIDATION_ERROR',
        'Invalid coordinates. lat must be -90..90 and lon must be -180..180.',
      );
      return;
    }

    const { lat, lon } = parsed.data;
    try {
      const data = await cachedFetcher(lat, lon);
      const body: AirQualityResponse = {
        current: data.current,
        forecast: data.forecast,
        cachedAt: data.cachedAt,
        expiresAt: data.expiresAt,
        ...(data.isStale ? { isStale: true } : {}),
      };
      res.json(body);
    } catch {
      sendApiError(
        res,
        502,
        'UPSTREAM_ERROR',
        'Air quality data temporarily unavailable. Please try again shortly.',
      );
    }
  });

  return router;
}
