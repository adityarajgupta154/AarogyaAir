import { Router } from 'express';
import { z } from 'zod';
import { TransportContractEnum } from '../../src/contracts/api.js';
import { sendApiError } from '../middleware/errorHandler.js';
import { suggestLowEmissionAlternatives } from '../services/lowEmissionEngine.js';

const EmissionRequestSchema = z
  .object({
    currentMode: TransportContractEnum,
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
      sendApiError(
        res,
        400,
        'VALIDATION_ERROR',
        'Invalid trip mode, distance, or air-quality parameters.',
      );
      return;
    }

    const result = suggestLowEmissionAlternatives(parsed.data);
    res.json(result);
  });

  return router;
}
