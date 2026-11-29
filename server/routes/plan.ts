import { Router } from 'express';
import { PlanRequestContractSchema } from '../../src/contracts/api.js';
import type { HouseholdProfile } from '../../src/types/household.js';
import { getCallerUid } from '../middleware/auth.js';
import { sendApiError } from '../middleware/errorHandler.js';
import type { AiClient } from '../services/aiClient.js';
import {
  fetchOpenMeteoAirQuality,
  type NormalizedAirQualityData,
} from '../services/openMeteo.js';
import { generateDailyProtectionPlan } from '../services/planGenerator.js';
import { buildRiskContext } from '../services/riskEngine.js';
import { defaultProfileStore } from '../store/profileStore.js';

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
    const parsed = PlanRequestContractSchema.safeParse(req.body);
    if (!parsed.success) {
      sendApiError(
        res,
        400,
        'VALIDATION_ERROR',
        'Invalid plan request. Provide a valid profileId and coordinates.',
      );
      return;
    }

    const profile = getProfile(parsed.data.profileId);
    const callerUid = getCallerUid(req);
    if (!profile || (profile.ownerUid && profile.ownerUid !== callerUid)) {
      sendApiError(res, 404, 'PROFILE_NOT_FOUND', 'Household profile not found.');
      return;
    }

    try {
      const airData = await fetchAirQuality(parsed.data.latitude, parsed.data.longitude);
      const riskContext = buildRiskContext(
        airData.current,
        airData.forecast,
        profile,
        new Date().toISOString(),
      );
      const plan = await generateDailyProtectionPlan(riskContext, deps.aiClient);
      res.json({ plan });
    } catch {
      sendApiError(
        res,
        502,
        'UPSTREAM_ERROR',
        'Unable to generate protection plan right now.',
      );
    }
  });

  return router;
}
