import { Router, type Request, type Response } from 'express';
import { z } from 'zod';
import type { HouseholdProfile } from '../../src/types/household.js';
import type { InstitutionDashboardData } from '../../src/types/institution.js';
import { getCallerUid } from '../middleware/auth.js';
import { sendApiError } from '../middleware/errorHandler.js';
import type { AiClient } from '../services/aiClient.js';
import { generateCommunityAdvisory } from '../services/communityAdvisory.js';
import {
  buildSchoolActivityGuidance,
  canAssignInstitutionRole,
  canManageInstitutionMembers,
  canPublishInstitutionAdvisory,
} from '../services/institutionService.js';
import {
  fetchOpenMeteoAirQuality,
  type NormalizedAirQualityData,
} from '../services/openMeteo.js';
import { buildRiskContext } from '../services/riskEngine.js';
import {
  defaultInstitutionStore,
  type InstitutionRepository,
} from '../store/institutionStore.js';

const CreateInstitutionSchema = z
  .object({
    name: z.string().trim().min(2).max(160),
    locationLabel: z.string().trim().min(2).max(160),
    latitude: z.number().finite().min(-90).max(90),
    longitude: z.number().finite().min(-180).max(180),
    type: z.enum(['primary_school', 'secondary_school', 'college', 'coaching_center']),
    operatingHours: z.string().trim().min(3).max(60),
    contactInfo: z.string().trim().max(120).optional(),
  })
  .strict();

const AddMemberSchema = z
  .object({
    memberUid: z.string().trim().min(2).max(128),
    displayLabel: z.string().trim().min(1).max(80),
    role: z.enum(['owner', 'admin', 'coordinator', 'member']),
  })
  .strict();

const CreateAdvisorySchema = z
  .object({
    customNote: z.string().trim().max(400).optional(),
    availableResources: z.array(z.string().trim().min(1).max(80)).max(6).optional(),
    lang: z.enum(['en', 'hi']).optional(),
  })
  .strict();

export interface InstitutionsRouterDeps {
  store?: InstitutionRepository;
  fetchAirQuality?: (lat: number, lon: number) => Promise<NormalizedAirQualityData>;
  aiClient?: AiClient;
}

async function handleGetDashboard(
  req: Request,
  res: Response,
  store: InstitutionRepository,
  fetchAirQuality: (lat: number, lon: number) => Promise<NormalizedAirQualityData>,
): Promise<void> {
  const id = String(req.params.id ?? '');
  const rec = store.findById(id);
  if (!rec) {
    sendApiError(res, 404, 'NOT_FOUND', 'Institution not found.');
    return;
  }

  const callerMembership = rec.members.get(getCallerUid(req));
  if (!callerMembership) {
    sendApiError(
      res,
      403,
      'FORBIDDEN',
      'Access denied: you are not an authorized member of this institution.',
    );
    return;
  }

  const lang = req.query.lang === 'hi' ? 'hi' : 'en';
  let airQuality: InstitutionDashboardData['airQuality'] = null;
  let activityGuidance: InstitutionDashboardData['activityGuidance'] = null;

  try {
    const airData = await fetchAirQuality(rec.profile.latitude, rec.profile.longitude);
    airQuality = {
      current: airData.current,
      forecast: airData.forecast,
      freshness: new Date().toISOString(),
    };
    activityGuidance = buildSchoolActivityGuidance(
      airData.current,
      airData.forecast,
      lang,
    );
  } catch {
    airQuality = null;
    activityGuidance = null;
  }

  const dashboard: InstitutionDashboardData = {
    institution: rec.profile,
    callerRole: callerMembership.role,
    members: Array.from(rec.members.values()),
    airQuality,
    activityGuidance,
    advisories: rec.advisories,
  };
  res.json(dashboard);
}

function handleAddMember(
  req: Request,
  res: Response,
  store: InstitutionRepository,
): void {
  const id = String(req.params.id ?? '');
  const rec = store.findById(id);
  if (!rec) {
    sendApiError(res, 404, 'NOT_FOUND', 'Institution not found.');
    return;
  }

  const callerMembership = rec.members.get(getCallerUid(req));
  if (!callerMembership || !canManageInstitutionMembers(callerMembership.role)) {
    sendApiError(
      res,
      403,
      'FORBIDDEN',
      'Only institution owners or admins may manage members.',
    );
    return;
  }

  const parsed = AddMemberSchema.safeParse(req.body);
  if (!parsed.success) {
    sendApiError(res, 400, 'VALIDATION_ERROR', 'Invalid member assignment payload.');
    return;
  }

  if (!canAssignInstitutionRole(callerMembership.role, parsed.data.role)) {
    sendApiError(res, 403, 'FORBIDDEN', 'Insufficient privileges to assign this role.');
    return;
  }

  const member = store.upsertMember(id, {
    uid: parsed.data.memberUid,
    displayLabel: parsed.data.displayLabel,
    role: parsed.data.role,
  });
  res.status(201).json({ member });
}

async function handleCreateAdvisory(
  req: Request,
  res: Response,
  store: InstitutionRepository,
  fetchAirQuality: (lat: number, lon: number) => Promise<NormalizedAirQualityData>,
  aiClient?: AiClient,
): Promise<void> {
  const id = String(req.params.id ?? '');
  const rec = store.findById(id);
  if (!rec) {
    sendApiError(res, 404, 'NOT_FOUND', 'Institution not found.');
    return;
  }

  const callerMembership = rec.members.get(getCallerUid(req));
  if (!callerMembership || !canPublishInstitutionAdvisory(callerMembership.role)) {
    sendApiError(
      res,
      403,
      'FORBIDDEN',
      'Only institution coordinators, admins, or owners may issue parent advisories.',
    );
    return;
  }

  const parsed = CreateAdvisorySchema.safeParse(req.body ?? {});
  if (!parsed.success) {
    sendApiError(res, 400, 'VALIDATION_ERROR', 'Invalid parent advisory parameters.');
    return;
  }

  const lang = parsed.data.lang ?? 'en';
  try {
    const airData = await fetchAirQuality(rec.profile.latitude, rec.profile.longitude);
    const genericSchoolContext: HouseholdProfile = {
      id: 'prof_school_generic',
      location: {
        label: rec.profile.locationLabel,
        latitude: rec.profile.latitude,
        longitude: rec.profile.longitude,
      },
      members: [
        {
          id: 'generic_student',
          ageGroup: 'child',
          sensitivity: ['asthma'],
          outdoorExposure: 'medium',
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
      genericSchoolContext,
      new Date().toISOString(),
    );

    const contactSuffix = rec.profile.contactInfo
      ? ` Contact: ${rec.profile.contactInfo}.`
      : '';
    const combinedNote = `${parsed.data.customNote ?? ''}${contactSuffix}`.trim();

    const advisory = await generateCommunityAdvisory(
      {
        communityName: rec.profile.name,
        locationLabel: rec.profile.locationLabel,
        audience: 'schools',
        riskContext,
        availableResources: parsed.data.availableResources,
        customNote: combinedNote || undefined,
        lang,
      },
      aiClient,
    );

    store.addAdvisory(id, advisory);
    res.status(201).json({ advisory });
  } catch {
    sendApiError(
      res,
      502,
      'UPSTREAM_ERROR',
      'Unable to generate school advisory while air-quality data is unavailable.',
    );
  }
}

export function createInstitutionsRouter(deps: InstitutionsRouterDeps = {}): Router {
  const router = Router();
  const store = deps.store ?? defaultInstitutionStore;
  const fetchAirQuality = deps.fetchAirQuality ?? fetchOpenMeteoAirQuality;

  router.get('/', (req, res) => {
    const callerUid = getCallerUid(req);
    const items = store.listForMember(callerUid).map((rec) => ({
      institution: rec.profile,
      callerRole: rec.members.get(callerUid)?.role ?? 'member',
      memberCount: rec.members.size,
      advisoryCount: rec.advisories.length,
    }));
    res.json({ institutions: items });
  });

  router.post('/', (req, res) => {
    const parsed = CreateInstitutionSchema.safeParse(req.body);
    if (!parsed.success) {
      sendApiError(res, 400, 'VALIDATION_ERROR', 'Invalid institution details.');
      return;
    }

    const record = store.create({
      ...parsed.data,
      ownerUid: getCallerUid(req),
    });
    res.status(201).json({ institution: record.profile });
  });

  router.get('/:id', (req, res) => handleGetDashboard(req, res, store, fetchAirQuality));
  router.post('/:id/members', (req, res) => handleAddMember(req, res, store));
  router.post('/:id/advisories', (req, res) =>
    handleCreateAdvisory(req, res, store, fetchAirQuality, deps.aiClient),
  );

  return router;
}
