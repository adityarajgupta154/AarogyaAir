import { Router } from 'express';
import { z } from 'zod';
import type {
  AirQualityResponse,
  ApiError,
} from '../../src/types/index.js';
import {
  AirQualityCache,
  buildLocationCacheKey,
} from '../services/airQualityCache.js';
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

export function createAirQualityRouter(
  deps: AirQualityRouterDeps = {},
): Router {
  const router = Router();
  const cache = deps.cache ?? new AirQualityCache<NormalizedAirQualityData>();
  const fetcher = deps.fetcher ?? fetchOpenMeteoAirQuality;

  router.get('/', async (req, res) => {
    const parsed = AirQualityQuerySchema.safeParse(req.query);
    if (!parsed.success) {
      const errorBody: ApiError = {
        error: 'Invalid coordinates. lat must be -90..90 and lon must be -180..180.',
        code: 'INVALID_COORDS',
      };
      res.status(400).json(errorBody);
      return;
    }

    const { lat, lon } = parsed.data;
    const key = buildLocationCacheKey(lat, lon);
    const fresh = cache.get(key);

    if (fresh) {
      const body: AirQualityResponse = {
        current: fresh.data.current,
        forecast: fresh.data.forecast,
        cachedAt: fresh.cachedAt,
        expiresAt: fresh.expiresAt,
      };
      res.json(body);
      return;
    }

    try {
      const liveData = await fetcher(lat, lon);
      const stored = cache.set(key, liveData);
      const body: AirQualityResponse = {
        current: stored.data.current,
        forecast: stored.data.forecast,
        cachedAt: stored.cachedAt,
        expiresAt: stored.expiresAt,
      };
      res.json(body);
    } catch {
      const stale = cache.getStale(key);
      if (stale) {
        const body: AirQualityResponse = {
          current: stale.data.current,
          forecast: stale.data.forecast,
          cachedAt: stale.cachedAt,
          expiresAt: stale.expiresAt,
          isStale: true,
        };
        res.json(body);
        return;
      }

      const errorBody: ApiError = {
        error: 'Air quality data temporarily unavailable. Please try again shortly.',
        code: 'UPSTREAM_ERROR',
      };
      res.status(502).json(errorBody);
    }
  });

  return router;
}
