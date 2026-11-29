import { Router } from 'express';
import { z } from 'zod';
import type { HouseholdProfile } from '../../src/types/household.js';
import type { ApiError } from '../../src/types/recommendation.js';
import type { AiClient } from '../services/aiClient.js';
import {
  fetchOpenMeteoAirQuality,
  type NormalizedAirQualityData,
} from '../services/openMeteo.js';
import { generateDailyProtectionPlan } from '../services/planGenerator.js';
import { buildRiskContext } from '../services/riskEngine.js';
import { defaultProfileStore } from '../store/profileStore.js';

const PlanRequestSchema = z
  .object({
    profileId: z.string().trim().startsWith('prof_'),
    latitude: z.number().finite().min(-90).max(90),
    longitude: z.number().finite().min(-180).max(180),
  })
  .strict();

export interface PlanRouterDeps {
  getProfile?: (id: string) => HouseholdProfile | undefined;
  fetchAirQuality?: (lat: number, lon: number) => Promise<NormalizedAirQualityData>;
  aiClient?: AiClient;
}

export function createPlanRouter(deps: PlanRouterDeps = {}): Router {
  const router = Router();
  const getProfile = deps.getProfile ?? ((id) => defaultProfileStore.findById(id));
  const fetchAirQuality = deps.fetchAirQuality ?? fetchOpenMeteoAirQuality;

  router.post('/', async (req, res) => {
    const parsed = PlanRequestSchema.safeParse(req.body);
    if (!parsed.success) {
      const errorBody: ApiError = {
        error: 'Invalid plan request. Provide a valid profileId and coordinates.',
        code: 'VALIDATION_ERROR',
      };
      res.status(400).json(errorBody);
      return;
    }

    const profile = getProfile(parsed.data.profileId);
    if (!profile) {
      const errorBody: ApiError = {
        error: 'Household profile not found.',
        code: 'PROFILE_NOT_FOUND',
      };
      res.status(404).json(errorBody);
      return;
    }

    try {
      const airData = await fetchAirQuality(
        parsed.data.latitude,
        parsed.data.longitude,
      );
      const riskContext = buildRiskContext(
        airData.current,
        airData.forecast,
        profile,
        new Date().toISOString(),
      );
      const plan = await generateDailyProtectionPlan(riskContext, deps.aiClient);
      res.json({ plan });
    } catch {
      const errorBody: ApiError = {
        error: 'Unable to generate protection plan right now.',
        code: 'UPSTREAM_ERROR',
      };
      res.status(502).json(errorBody);
    }
  });

  return router;
}
