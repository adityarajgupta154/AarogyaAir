import { Router } from 'express';
import { z } from 'zod';
import type { HouseholdProfile } from '../../src/types/household.js';
import { getCallerUid } from '../middleware/auth.js';
import { sendApiError } from '../middleware/errorHandler.js';
import type { AiClient } from '../services/aiClient.js';
import { buildDailyExposureOverview } from '../services/exposureEngine.js';
import {
  fetchOpenMeteoAirQuality,
  type NormalizedAirQualityData,
} from '../services/openMeteo.js';
import { buildRiskContext } from '../services/riskEngine.js';
import { answerVoiceQuery } from '../services/voiceAssistant.js';
import { defaultExposureStore } from '../store/exposureStore.js';
import { defaultProfileStore } from '../store/profileStore.js';

const VoiceQuerySchema = z
  .object({
    query: z.string().trim().min(1).max(300),
    latitude: z.number().finite().min(-90).max(90),
    longitude: z.number().finite().min(-180).max(180),
    locationLabel: z.string().trim().min(1).max(160).optional(),
    profileId: z.string().trim().max(64).optional(),
    lang: z.enum(['en', 'hi']).optional(),
  })
  .strict();

export interface VoiceRouterDeps {
  fetchAirQuality?: (lat: number, lon: number) => Promise<NormalizedAirQualityData>;
  aiClient?: AiClient;
}

export function createVoiceRouter(deps: VoiceRouterDeps = {}): Router {
  const router = Router();
  const fetchAirQuality = deps.fetchAirQuality ?? fetchOpenMeteoAirQuality;

  router.post('/query', async (req, res) => {
    const parsed = VoiceQuerySchema.safeParse(req.body);
    if (!parsed.success) {
      sendApiError(
        res,
        400,
        'VALIDATION_ERROR',
        'Provide a voice question and valid location coordinates.',
      );
      return;
    }

    const data = parsed.data;
    const callerUid = getCallerUid(req);
    const lang = data.lang ?? 'en';

    const storedProfile = data.profileId
      ? defaultProfileStore.findById(data.profileId)
      : undefined;
    const authorizedProfile =
      storedProfile && (!storedProfile.ownerUid || storedProfile.ownerUid === callerUid)
        ? storedProfile
        : undefined;

    const household: HouseholdProfile = authorizedProfile ?? {
      id: 'prof_voice_fallback',
      location: {
        label: data.locationLabel ?? 'Selected city',
        latitude: data.latitude,
        longitude: data.longitude,
      },
      members: [
        {
          id: 'default_member',
          ageGroup: 'adult',
          sensitivity: ['none'],
          outdoorExposure: 'medium',
        },
      ],
      availableResources: {
        hepaPurifier: false,
        n95Masks: true,
        car: false,
        publicTransportAccess: true,
      },
      preferredLanguage: lang,
      consentGiven: true,
      createdAt: new Date().toISOString(),
    };

    try {
      const airData = await fetchAirQuality(data.latitude, data.longitude);
      const riskContext = buildRiskContext(
        airData.current,
        airData.forecast,
        household,
        new Date().toISOString(),
      );

      const today = new Date().toISOString().slice(0, 10);
      const activities = defaultExposureStore.listByOwner(callerUid, today);
      const exposureOverview =
        activities.length > 0
          ? buildDailyExposureOverview({
              date: today,
              activities,
              forecast: airData.forecast,
              lang,
            })
          : undefined;

      const response = await answerVoiceQuery(
        { query: data.query, riskContext, exposureOverview, lang },
        deps.aiClient,
      );
      res.json(response);
    } catch {
      sendApiError(
        res,
        502,
        'UPSTREAM_ERROR',
        'Unable to process voice question while air-quality data is unavailable.',
      );
    }
  });

  return router;
}
