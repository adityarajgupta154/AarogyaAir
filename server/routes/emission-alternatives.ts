import { Router } from 'express';
import { z } from 'zod';
import type { ApiError } from '../../src/types/recommendation.js';
import { suggestLowEmissionAlternatives } from '../services/lowEmissionEngine.js';

const EmissionRequestSchema = z
  .object({
    currentMode: z.enum([
      'walking',
      'cycling',
      'public_transport',
      'carpool',
      'ev',
      'petrol_car',
      'diesel_car',
      'two_wheeler',
    ]),
    distanceKm: z.number().finite().positive().max(500),
    tripPurpose: z.string().trim().min(1).max(200),
    currentAqi: z.number().finite().min(0).max(999),
    aqiCategory: z.enum([
      'good',
      'satisfactory',
      'moderate',
      'poor',
      'very_poor',
      'severe',
      'severe_plus',
    ]),
    idleMinutes: z.number().finite().min(0).max(180).optional(),
    lang: z.enum(['en', 'hi']).optional(),
  })
  .strict();

export function createEmissionAlternativesRouter(): Router {
  const router = Router();

  router.post('/', (req, res) => {
    const parsed = EmissionRequestSchema.safeParse(req.body);
    if (!parsed.success) {
      const errorBody: ApiError = {
        error: 'Invalid trip mode, distance, or air-quality parameters.',
        code: 'VALIDATION_ERROR',
      };
      res.status(400).json(errorBody);
      return;
    }

    const result = suggestLowEmissionAlternatives(parsed.data);
    res.json(result);
  });

  return router;
}
