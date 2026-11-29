import { Router } from 'express';
import { z } from 'zod';
import type { ApiError } from '../../src/types/recommendation.js';
import {
  fetchOpenMeteoAirQuality,
  type NormalizedAirQualityData,
} from '../services/openMeteo.js';
import { calculateIndoorAirAdvice } from '../services/purifierSizing.js';

const IndoorAdviceRequestSchema = z
  .object({
    roomLength: z.number().finite().positive().max(200),
    roomWidth: z.number().finite().positive().max(200),
    unit: z.enum(['feet', 'metres']),
    hasPurifier: z.boolean(),
    purifierCADR: z.number().finite().positive().max(5000).optional(),
    purifierRoomRatingSqFt: z.number().finite().positive().max(10000).optional(),
    latitude: z.number().finite().min(-90).max(90),
    longitude: z.number().finite().min(-180).max(180),
    lang: z.enum(['en', 'hi']).optional(),
  })
  .strict()
  .refine(
    (data) =>
      !data.hasPurifier ||
      data.purifierCADR !== undefined ||
      data.purifierRoomRatingSqFt !== undefined,
    {
      message:
        'Provide purifierCADR or purifierRoomRatingSqFt when hasPurifier is true.',
      path: ['purifierCADR'],
    },
  );

export interface IndoorAdviceRouterDeps {
  fetchAirQuality?: (lat: number, lon: number) => Promise<NormalizedAirQualityData>;
}

export function createIndoorAdviceRouter(
  deps: IndoorAdviceRouterDeps = {},
): Router {
  const router = Router();
  const fetchAirQuality = deps.fetchAirQuality ?? fetchOpenMeteoAirQuality;

  router.post('/', async (req, res) => {
    const parsed = IndoorAdviceRequestSchema.safeParse(req.body);
    if (!parsed.success) {
      const errorBody: ApiError = {
        error: 'Invalid indoor room or purifier parameters.',
        code: 'VALIDATION_ERROR',
      };
      res.status(400).json(errorBody);
      return;
    }

    let forecast: NormalizedAirQualityData['forecast'] = [];
    try {
      const airData = await fetchAirQuality(
        parsed.data.latitude,
        parsed.data.longitude,
      );
      forecast = airData.forecast;
    } catch {
      // Fall back gracefully without forecast rather than blocking CADR sizing.
      forecast = [];
    }

    const advice = calculateIndoorAirAdvice({
      roomLength: parsed.data.roomLength,
      roomWidth: parsed.data.roomWidth,
      unit: parsed.data.unit,
      hasPurifier: parsed.data.hasPurifier,
      purifierCADR: parsed.data.purifierCADR,
      purifierRoomRatingSqFt: parsed.data.purifierRoomRatingSqFt,
      forecast,
      lang: parsed.data.lang,
    });

    res.json({ advice });
  });

  return router;
}
