import { Router } from 'express';
import { z } from 'zod';
import type { HouseholdProfile } from '../../src/types/household.js';
import type { ApiError } from '../../src/types/recommendation.js';
import type { AiClient } from '../services/aiClient.js';
import { generateCommunityAdvisory } from '../services/communityAdvisory.js';
import {
  fetchOpenMeteoAirQuality,
  type NormalizedAirQualityData,
} from '../services/openMeteo.js';
import { buildRiskContext } from '../services/riskEngine.js';

const CommunityAdvisoryRequestSchema = z
  .object({
    communityName: z.string().trim().min(1).max(200),
    latitude: z.number().finite().min(-90).max(90),
    longitude: z.number().finite().min(-180).max(180),
    locationLabel: z.string().trim().min(1).max(200).optional(),
    audience: z.enum(['families', 'elderly', 'schools', 'outdoor_workers']),
    availableResources: z.array(z.string().trim().min(1).max(80)).max(8).optional(),
    customNote: z.string().trim().max(500).optional(),
    lang: z.enum(['en', 'hi']).optional(),
  })
  .strict();

export interface CommunityAdvisoryRouterDeps {
  fetchAirQuality?: (lat: number, lon: number) => Promise<NormalizedAirQualityData>;
  aiClient?: AiClient;
}

export function createCommunityAdvisoryRouter(
  deps: CommunityAdvisoryRouterDeps = {},
): Router {
  const router = Router();
  const fetchAirQuality = deps.fetchAirQuality ?? fetchOpenMeteoAirQuality;

  router.post('/', async (req, res) => {
    const parsed = CommunityAdvisoryRequestSchema.safeParse(req.body);
    if (!parsed.success) {
      const errorBody: ApiError = {
        error: 'Invalid community advisory parameters.',
        code: 'VALIDATION_ERROR',
      };
      res.status(400).json(errorBody);
      return;
    }

    const data = parsed.data;
    const locationLabel = data.locationLabel ?? data.communityName;
    const lang = data.lang ?? 'en';

    try {
      const airData = await fetchAirQuality(data.latitude, data.longitude);

      // Privacy-safe generic community profile — never includes private household data.
      const genericProfile: HouseholdProfile = {
        id: 'prof_community_generic',
        location: {
          label: locationLabel,
          latitude: data.latitude,
          longitude: data.longitude,
        },
        members: [
          {
            id: 'generic_sensitive',
            ageGroup: data.audience === 'elderly' ? 'older_adult' : 'child',
            sensitivity: ['asthma'],
            outdoorExposure:
              data.audience === 'outdoor_workers' ? 'high' : 'medium',
          },
        ],
        availableResources: {
          hepaPurifier: true,
          n95Masks: true,
          car: false,
          publicTransportAccess: true,
        },
        preferredLanguage: lang,
        consentGiven: true,
        createdAt: new Date().toISOString(),
      };

      const riskContext = buildRiskContext(
        airData.current,
        airData.forecast,
        genericProfile,
        new Date().toISOString(),
      );

      const advisory = await generateCommunityAdvisory(
        {
          communityName: data.communityName,
          locationLabel,
          audience: data.audience,
          riskContext,
          availableResources: data.availableResources,
          customNote: data.customNote,
          lang,
        },
        deps.aiClient,
      );

      res.json({ advisory });
    } catch {
      const errorBody: ApiError = {
        error: 'Unable to generate community advisory right now.',
        code: 'UPSTREAM_ERROR',
      };
      res.status(502).json(errorBody);
    }
  });

  return router;
}
