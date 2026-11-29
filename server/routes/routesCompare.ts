import { Router } from 'express';
import { z } from 'zod';
import { sendApiError } from '../middleware/errorHandler.js';
import {
  fetchOpenMeteoAirQuality,
  type NormalizedAirQualityData,
} from '../services/openMeteo.js';
import type { RoutingProvider } from '../services/routeAdapter.js';
import { compareSmartRoutes } from '../services/routePlanner.js';

const CoordinateSchema = z.object({
  label: z.string().trim().min(1).max(160),
  latitude: z.number().finite().min(-90).max(90),
  longitude: z.number().finite().min(-180).max(180),
});

const RouteCompareSchema = z
  .object({
    origin: CoordinateSchema,
    destination: CoordinateSchema,
    travelMode: z.enum(['walking', 'cycling', 'driving', 'public_transport']),
    lang: z.enum(['en', 'hi']).optional(),
  })
  .strict();

export interface RoutesCompareRouterDeps {
  routingProvider?: RoutingProvider;
  fetchAirQuality?: (lat: number, lon: number) => Promise<NormalizedAirQualityData>;
}

export function createRoutesCompareRouter(deps: RoutesCompareRouterDeps = {}): Router {
  const router = Router();
  const fetchAirQuality = deps.fetchAirQuality ?? fetchOpenMeteoAirQuality;

  router.post('/compare', async (req, res) => {
    const parsed = RouteCompareSchema.safeParse(req.body);
    if (!parsed.success) {
      sendApiError(
        res,
        400,
        'VALIDATION_ERROR',
        'Provide valid origin, destination, and travel mode.',
      );
      return;
    }

    const result = await compareSmartRoutes(parsed.data, {
      routingProvider: deps.routingProvider,
      fetchAirQuality,
    });
    res.json(result);
  });

  return router;
}
